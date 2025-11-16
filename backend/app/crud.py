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

