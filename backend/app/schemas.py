from typing import Optional, Any
from pydantic import BaseModel
from datetime import datetime
from decimal import Decimal


class AccountIn(BaseModel):
    name: str
    code: Optional[str] = None
    account_type: str  # Asset, Liability, Equity, Revenue, Expense
    description: Optional[str] = None
    parent_id: Optional[int] = None
    is_active: bool = True
    meta: Optional[dict] = None


class AccountOut(BaseModel):
    id: int
    name: str
    code: Optional[str] = None
    account_type: str
    description: Optional[str] = None
    parent_id: Optional[int] = None
    is_active: bool
    balance: Decimal
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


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


class TemplateAccount(BaseModel):
    code: str
    name: str
    account_type: str  # Asset, Liability, Equity, Revenue, Expense
    description: Optional[str] = None
    parent_code: Optional[str] = None  # Reference to parent by code within template


class AccountTemplateIn(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    accounts: list[TemplateAccount]
    is_active: bool = True


class AccountTemplateOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    accounts: list[TemplateAccount]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
