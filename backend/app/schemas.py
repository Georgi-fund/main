from typing import Optional, Any
from pydantic import BaseModel
from datetime import datetime


class TransactionIn(BaseModel):
    provider: str
    provider_txn_id: str
    amount: Optional[float] = None
    currency: Optional[str] = None
    txn_date: Optional[datetime] = None
    description: Optional[str] = None
    raw_payload: Optional[Any] = None
    provenance: Optional[Any] = None


class TransactionOut(BaseModel):
    id: int
    provider: str
    provider_txn_id: str
    amount: Optional[float] = None
    currency: Optional[str] = None
    txn_date: Optional[datetime] = None
    idempotency_key: Optional[str] = None

    class Config:
        from_attributes = True
