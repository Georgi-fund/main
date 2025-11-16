from typing import Optional, Any
from pydantic import BaseModel
from datetime import datetime


class TransactionIn(BaseModel):
    provider: str
    provider_txn_id: str
    amount: Optional[float]
    currency: Optional[str]
    txn_date: Optional[datetime]
    raw_payload: Optional[Any]
    provenance: Optional[Any]


class TransactionOut(BaseModel):
    id: int
    provider: str
    provider_txn_id: str
    amount: Optional[float]
    currency: Optional[str]
    txn_date: Optional[datetime]
    idempotency_key: Optional[str]

    class Config:
        orm_mode = True
