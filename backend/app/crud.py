import hashlib
import math
from collections import defaultdict
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from . import models
from .schemas import JournalEntryLine


def make_idempotency_key(provider: str, provider_txn_id: str, amount: float, date: str) -> str:
    raw = f"{provider}|{provider_txn_id}|{amount}|{date}"
    return hashlib.sha256(raw.encode()).hexdigest()


def get_transaction_by_idempotency(db: Session, idempotency_key: str):
    return db.query(models.Transaction).filter(models.Transaction.idempotency_key == idempotency_key).first()


def create_transaction(db: Session, txn_in: dict, idempotency_key: str):
    db_tx = models.Transaction(
        provider=txn_in.get("provider"),
        provider_txn_id=txn_in.get("provider_txn_id"),
        amount=txn_in.get("amount"),
        currency=txn_in.get("currency"),
        txn_date=txn_in.get("txn_date"),
        raw_payload=txn_in.get("raw_payload"),
        provenance=txn_in.get("provenance"),
        idempotency_key=idempotency_key,
    )
    db.add(db_tx)
    db.commit()
    db.refresh(db_tx)
    return db_tx


def link_vector(db: Session, record_type: str, record_id: int, vector_id: str, vector_db: str = "local", metadata: dict = None):
    ref = models.VectorReference(
        record_type=record_type,
        record_id=record_id,
        vector_id=vector_id,
        vector_db=vector_db,
        metadata=metadata,
    )
    db.add(ref)
    db.commit()
    db.refresh(ref)
    return ref


def get_unlinked_transactions(db: Session, limit: int = 100):
    """Return transactions that do not have a vector_reference yet.

    This uses a left outer join to find transactions without matching vector_references.
    """
    subq = db.query(models.VectorReference.record_id).filter(models.VectorReference.record_type == 'transaction').subquery()
    return db.query(models.Transaction).filter(~models.Transaction.id.in_(subq)).limit(limit).all()


# Account CRUD operations
def get_account(db: Session, account_id: int):
    return db.query(models.Account).filter(models.Account.id == account_id).first()


def get_account_by_code(db: Session, code: str):
    return db.query(models.Account).filter(models.Account.code == code).first()


def get_account_by_name(db: Session, name: str):
    return db.query(models.Account).filter(models.Account.name == name).first()




def get_accounts(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Account).offset(skip).limit(limit).all()


def get_accounts_by_type(db: Session, account_type: str):
    """Get all accounts of a specific type (Asset, Liability, etc.)"""
    return db.query(models.Account).filter(models.Account.account_type == account_type).all()


def create_account(db: Session, account_in):
    db_account = models.Account(
        name=account_in.name,
        code=account_in.code,
        account_type=account_in.account_type,
        description=account_in.description,
        parent_id=account_in.parent_id,
        is_active=account_in.is_active,
        meta=account_in.meta,
    )
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    return db_account


def update_account(db: Session, account_id: int, account_in):
    db_account = get_account(db, account_id)
    if db_account:
        for field, value in account_in.dict(exclude_unset=True).items():
            if field != 'balance':  # Don't allow direct balance updates via API
                setattr(db_account, field, value)
        db.commit()
        db.refresh(db_account)
    return db_account


def delete_account(db: Session, account_id: int):
    db_account = get_account(db, account_id)
    if db_account:
        db.delete(db_account)
        db.commit()
    return db_account


def get_account_hierarchy(db: Session, parent_id: int = None):
    """Get accounts organized by hierarchy"""
    return db.query(models.Account).filter(models.Account.parent_id == parent_id).all()


# Account Template CRUD operations
def get_template(db: Session, template_id: int):
    return db.query(models.AccountTemplate).filter(models.AccountTemplate.id == template_id).first()


def get_template_by_name(db: Session, name: str):
    return db.query(models.AccountTemplate).filter(models.AccountTemplate.name == name).first()


def get_templates(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True):
    query = db.query(models.AccountTemplate)
    if active_only:
        query = query.filter(models.AccountTemplate.is_active == True)
    return query.offset(skip).limit(limit).all()


def create_template(db: Session, template_in):
    # Convert Pydantic models to dicts for JSON storage
    accounts_list = [acc.dict() if hasattr(acc, 'dict') else acc for acc in template_in.accounts]
    
    db_template = models.AccountTemplate(
        name=template_in.name,
        description=template_in.description,
        category=template_in.category,
        accounts=accounts_list,
        is_active=template_in.is_active,
    )
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    return db_template


def update_template(db: Session, template_id: int, template_in):
    db_template = get_template(db, template_id)
    if db_template:
        for field, value in template_in.dict(exclude_unset=True).items():
            setattr(db_template, field, value)
        db.commit()
        db.refresh(db_template)
    return db_template


def delete_template(db: Session, template_id: int):
    db_template = get_template(db, template_id)
    if db_template:
        db.delete(db_template)
        db.commit()
    return db_template


def apply_template(db: Session, template_id: int) -> tuple[int, list]:
    """
    Apply a template by creating accounts from the template definition.
    Returns (created_count, list of created accounts, errors)
    """
    db_template = get_template(db, template_id)
    if not db_template:
        raise ValueError("Template not found")
    
    created_count = 0
    created_accounts = []
    errors = []
    parent_map = {}  # Maps template parent_code to created account_id
    
    try:
        for template_account in db_template.accounts:
            # Handle both dict (from JSON) and object formats
            if isinstance(template_account, dict):
                code = template_account.get('code')
                name = template_account.get('name')
                account_type = template_account.get('account_type')
                description = template_account.get('description')
                parent_code = template_account.get('parent_code')
            else:
                code = template_account.code
                name = template_account.name
                account_type = template_account.account_type
                description = template_account.description
                parent_code = template_account.parent_code
            
            # Determine parent_id from parent_code
            parent_id = None
            if parent_code:
                if parent_code not in parent_map:
                    errors.append(f"Parent account '{parent_code}' not found for '{name}'")
                    continue
                parent_id = parent_map[parent_code]
            
            # Check for duplicate by code or name
            existing_by_code = get_account_by_code(db, code) if code else None
            existing_by_name = get_account_by_name(db, name)
            
            if existing_by_code:
                errors.append(f"Account with code '{code}' already exists")
                continue
            if existing_by_name:
                errors.append(f"Account '{name}' already exists")
                continue
            
            # Create account
            from . import schemas
            account_in = schemas.AccountIn(
                name=name,
                code=code,
                account_type=account_type,
                description=description,
                parent_id=parent_id,
                is_active=True,
            )
            created_account = create_account(db, account_in)
            created_count += 1
            created_accounts.append(created_account)
            parent_map[code] = created_account.id
    except Exception as e:
        db.rollback()
        raise Exception(f"Error applying template: {str(e)}")
    
    return created_count, created_accounts, errors


# ================== Journal Entry Helpers ==================

def _validate_journal_entry_lines(db: Session, lines: list[JournalEntryLine]) -> list[dict]:
    if not lines or len(lines) < 2:
        raise ValueError("Journal entry must have at least two lines")

    total_debits = Decimal("0")
    total_credits = Decimal("0")
    serialized_lines: list[dict] = []

    for idx, line in enumerate(lines, start=1):
        account = get_account(db, line.account_id)
        if not account:
            raise ValueError(f"Line {idx}: Account {line.account_id} not found")

        debit = Decimal(str(line.debit)) if line.debit is not None else Decimal("0")
        credit = Decimal(str(line.credit)) if line.credit is not None else Decimal("0")

        if debit and credit:
            raise ValueError(f"Line {idx}: Debit and credit cannot both be set")
        if debit == 0 and credit == 0:
            raise ValueError(f"Line {idx}: Either debit or credit must be provided")
        if debit < 0 or credit < 0:
            raise ValueError(f"Line {idx}: Amounts must be positive")

        total_debits += debit
        total_credits += credit

        line_payload = {
            "line_number": idx,
            "account_id": line.account_id,
            "debit": float(debit) if debit else None,
            "credit": float(credit) if credit else None,
            "memo": line.memo,
        }

        if line.source_transaction_ids:
            cleaned_ids: list[int] = []
            for tx_id in line.source_transaction_ids:
                try:
                    cleaned_ids.append(int(tx_id))
                except (TypeError, ValueError):
                    continue
            if cleaned_ids:
                line_payload["source_transaction_ids"] = cleaned_ids

        if line.source_reference:
            line_payload["source_reference"] = line.source_reference

        serialized_lines.append(line_payload)

    if total_debits != total_credits:
        raise ValueError("Journal entry is not balanced")

    return serialized_lines


def _require_entity_context(fund: str | None, company: str | None):
    fund_val = (fund or "").strip()
    company_val = (company or "").strip()
    if not fund_val and not company_val:
        raise ValueError("Journal entries must be tied to a fund or company")


def get_journal_entries(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    status: str | None = None,
    fund: str | None = None,
    company: str | None = None,
):
    if not fund and not company:
        raise ValueError("Fund or company filter is required")

    query = db.query(models.JournalEntry)
    if status:
        query = query.filter(models.JournalEntry.status == status)
    if fund:
        query = query.filter(models.JournalEntry.fund == fund)
    if company:
        query = query.filter(models.JournalEntry.company == company)
    return query.order_by(models.JournalEntry.created_at.desc()).offset(skip).limit(limit).all()


def get_journal_entry(db: Session, entry_id: int):
    return db.query(models.JournalEntry).filter(models.JournalEntry.id == entry_id).first()


def create_journal_entry(db: Session, entry_in):
    lines = _validate_journal_entry_lines(db, entry_in.lines)
    status = entry_in.status or "draft"
    _require_entity_context(entry_in.fund, entry_in.company)
    db_entry = models.JournalEntry(
        description=entry_in.description,
        entry_date=entry_in.entry_date,
        fund=entry_in.fund,
        company=entry_in.company,
        reference=entry_in.reference,
        lines=lines,
        status=status,
        posted=status == "posted",
        posted_at=datetime.utcnow() if status == "posted" else None,
    )
    # SQLite did not apply the server_default for updated_at; set it explicitly to avoid nulls
    db_entry.updated_at = datetime.utcnow()
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


def update_journal_entry(db: Session, entry_id: int, entry_in):
    db_entry = get_journal_entry(db, entry_id)
    if not db_entry:
        return None
    if db_entry.posted:
        raise ValueError("Cannot modify a posted journal entry")

    if entry_in.description is not None:
        db_entry.description = entry_in.description
    if entry_in.entry_date is not None:
        db_entry.entry_date = entry_in.entry_date
    if entry_in.fund is not None:
        db_entry.fund = entry_in.fund
    if entry_in.company is not None:
        db_entry.company = entry_in.company
    if entry_in.reference is not None:
        db_entry.reference = entry_in.reference
    if entry_in.lines is not None:
        db_entry.lines = _validate_journal_entry_lines(db, entry_in.lines)
    if entry_in.status:
        db_entry.status = entry_in.status
    _require_entity_context(db_entry.fund, db_entry.company)
    db_entry.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_entry)
    return db_entry


def delete_journal_entry(db: Session, entry_id: int):
    db_entry = get_journal_entry(db, entry_id)
    if not db_entry:
        return None
    if db_entry.posted:
        raise ValueError("Cannot delete a posted journal entry")
    db.delete(db_entry)
    db.commit()
    return db_entry


def get_general_ledger(
    db: Session,
    account_id: int | None = None,
    account_code: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    fund: str | None = None,
    company: str | None = None,
    status: str | None = None,
    posting_state: str | None = None,
    posted_only: bool | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 100,
):
    if page < 1:
        raise ValueError("page must be greater than or equal to 1")
    if page_size < 1 or page_size > 1000:
        raise ValueError("page_size must be between 1 and 1000")
    if not fund and not company:
        raise ValueError("Fund or company filter is required for ledger queries")

    account_filter_ids: set[int] | None = None
    if account_id:
        account = get_account(db, account_id)
        if not account:
            raise ValueError("Account not found")
        account_code = account.code
        account_filter_ids = {account.id}
    elif account_code:
        account = get_account_by_code(db, account_code)
        if not account:
            raise ValueError("Account not found for provided code")
        account_id = account.id
        account_code = account.code
        account_filter_ids = {account.id}

    normalized_posting_state: str | None = None
    if posting_state:
        normalized_posting_state = posting_state.strip().lower()
        if normalized_posting_state not in {"posted", "unposted"}:
            raise ValueError("posting_state must be 'posted' or 'unposted'")

    query = db.query(models.JournalEntry)
    if normalized_posting_state == "posted":
        query = query.filter(models.JournalEntry.posted == True)
    elif normalized_posting_state == "unposted":
        query = query.filter(models.JournalEntry.posted == False)
    elif posted_only:
        query = query.filter(models.JournalEntry.posted == True)
    if status:
        query = query.filter(models.JournalEntry.status == status)
    if start_date:
        query = query.filter(models.JournalEntry.entry_date >= start_date)
    if end_date:
        query = query.filter(models.JournalEntry.entry_date <= end_date)
    if fund:
        query = query.filter(models.JournalEntry.fund == fund)
    if company:
        query = query.filter(models.JournalEntry.company == company)

    journal_entries = query.order_by(models.JournalEntry.entry_date.asc(), models.JournalEntry.id.asc()).all()

    accounts_by_id = {acc.id: acc for acc in db.query(models.Account).all()}
    running_balances: dict[int, Decimal] = defaultdict(lambda: Decimal("0"))
    total_debits = Decimal("0")
    total_credits = Decimal("0")
    prepared_lines: list[dict] = []
    related_txn_ids: set[int] = set()
    term = search.lower() if search else None

    def _to_decimal(value) -> Decimal:
        if value is None or value == "":
            return Decimal("0")
        return Decimal(str(value))

    def _extract_transaction_ids(raw_line: dict) -> list[int]:
        raw_ids = raw_line.get("source_transaction_ids")
        if raw_ids is None:
            candidate = raw_line.get("transaction_ids")
            raw_ids = candidate if candidate is not None else []
        if isinstance(raw_ids, int):
            raw_ids = [raw_ids]
        cleaned: list[int] = []
        for raw_id in raw_ids:
            try:
                cleaned.append(int(raw_id))
            except (TypeError, ValueError):
                continue
        return cleaned

    for entry in journal_entries:
        entry_lines = entry.lines or []
        for idx, line in enumerate(entry_lines, start=1):
            line_account_id = line.get("account_id")
            if line_account_id is None:
                continue
            try:
                line_account_id = int(line_account_id)
            except (TypeError, ValueError):
                continue

            if account_filter_ids and line_account_id not in account_filter_ids:
                continue

            account = accounts_by_id.get(line_account_id)

            if term:
                haystack_parts = [
                    entry.description or "",
                    entry.reference or "",
                    entry.fund or "",
                    entry.company or "",
                    line.get("memo") or "",
                    account.code if account and account.code else "",
                    account.name if account and account.name else "",
                ]
                haystack = " ".join(haystack_parts).lower()
                if term not in haystack:
                    continue

            debit = _to_decimal(line.get("debit"))
            credit = _to_decimal(line.get("credit"))

            running_balances[line_account_id] = running_balances[line_account_id] + debit - credit
            total_debits += debit
            total_credits += credit

            linked_tx_ids = _extract_transaction_ids(line)
            related_txn_ids.update(linked_tx_ids)

            je_summary = {
                "id": entry.id,
                "entry_date": entry.entry_date,
                "status": entry.status,
                "posted": entry.posted,
                "posted_at": entry.posted_at,
                "reference": entry.reference,
                "fund": entry.fund,
                "company": entry.company,
            }

            prepared_lines.append(
                {
                    "line_id": f"{entry.id}-{idx}",
                    "line_number": idx,
                    "date": entry.entry_date,
                    "journal_entry_id": entry.id,
                    "account_id": line_account_id,
                    "account_code": account.code if account else None,
                    "account_name": account.name if account else None,
                    "description": entry.description,
                    "memo": line.get("memo"),
                    "fund": entry.fund,
                    "company": entry.company,
                    "reference": entry.reference,
                    "status": entry.status,
                    "posted": entry.posted,
                    "debit": float(debit),
                    "credit": float(credit),
                    "balance": float(running_balances[line_account_id]),
                    "journal_entry_summary": je_summary,
                    "related_transaction_ids": linked_tx_ids,
                }
            )

    transactions_by_id: dict[int, models.Transaction] = {}
    if related_txn_ids:
        transactions = (
            db.query(models.Transaction)
            .filter(models.Transaction.id.in_(related_txn_ids))
            .all()
        )
        transactions_by_id = {txn.id: txn for txn in transactions}

    for line in prepared_lines:
        je_summary = line.pop("journal_entry_summary")
        line_tx_ids = line.pop("related_transaction_ids", [])
        drill_transactions: list[dict] = []
        for tx_id in line_tx_ids:
            txn = transactions_by_id.get(tx_id)
            if not txn:
                continue
            drill_transactions.append(
                {
                    "id": txn.id,
                    "provider": txn.provider,
                    "provider_txn_id": txn.provider_txn_id,
                    "amount": float(txn.amount) if txn.amount is not None else None,
                    "currency": txn.currency,
                    "txn_date": txn.txn_date,
                    "description": txn.description,
                }
            )

        line["drilldown"] = {
            "journal_entry": je_summary,
            "transactions": drill_transactions,
        }

    total_items = len(prepared_lines)
    total_pages = math.ceil(total_items / page_size) if total_items else 0
    start_index = (page - 1) * page_size
    end_index = start_index + page_size
    paginated_lines = prepared_lines[start_index:end_index]

    return {
        "entries": paginated_lines,
        "total_debits": float(total_debits),
        "total_credits": float(total_credits),
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total_items": total_items,
            "total_pages": total_pages,
        },
        "filters": {
            "account_id": account_id,
            "account_code": account_code,
            "start_date": start_date,
            "end_date": end_date,
            "fund": fund,
            "company": company,
            "status": status,
            "posted_only": posted_only,
            "search": search,
            "posting_state": normalized_posting_state,
        },
    }


def post_journal_entry(db: Session, entry_id: int):
    db_entry = get_journal_entry(db, entry_id)
    if not db_entry:
        return None
    if db_entry.posted:
        return db_entry

    # Ensure current lines are balanced before posting
    from .schemas import JournalEntryLine

    lines = [JournalEntryLine(**line) for line in db_entry.lines]
    _validate_journal_entry_lines(db, lines)

    db_entry.posted = True
    db_entry.status = "posted"
    db_entry.posted_at = datetime.utcnow()
    db_entry.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_entry)
    return db_entry


def get_ledger_entity_options(db: Session):
    funds = (
        db.query(models.JournalEntry.fund)
        .filter(models.JournalEntry.fund.isnot(None))
        .distinct()
        .order_by(models.JournalEntry.fund.asc())
        .all()
    )
    companies = (
        db.query(models.JournalEntry.company)
        .filter(models.JournalEntry.company.isnot(None))
        .distinct()
        .order_by(models.JournalEntry.company.asc())
        .all()
    )

    normalize = lambda rows: [row[0] for row in rows if row[0]]

    return {
        "funds": normalize(funds),
        "companies": normalize(companies),
    }
