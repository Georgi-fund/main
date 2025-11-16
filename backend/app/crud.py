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
