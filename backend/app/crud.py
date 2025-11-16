import hashlib
from sqlalchemy.orm import Session
from . import models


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
