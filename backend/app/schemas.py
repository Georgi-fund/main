from typing import Optional, Any, List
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


class JournalEntryLine(BaseModel):
    line_number: Optional[int] = None
    account_id: int
    debit: Optional[float] = None
    credit: Optional[float] = None
    memo: Optional[str] = None
    source_transaction_ids: Optional[List[int]] = None
    source_reference: Optional[str] = None


class JournalEntryCreate(BaseModel):
    description: Optional[str] = None
    entry_date: datetime
    fund: Optional[str] = None
    company: Optional[str] = None
    reference: Optional[str] = None
    lines: List[JournalEntryLine]
    status: Optional[str] = "draft"


class JournalEntryUpdate(BaseModel):
    description: Optional[str] = None
    entry_date: Optional[datetime] = None
    fund: Optional[str] = None
    company: Optional[str] = None
    reference: Optional[str] = None
    lines: Optional[List[JournalEntryLine]] = None
    status: Optional[str] = None


class JournalEntryOut(BaseModel):
    id: int
    entry_date: datetime
    description: Optional[str] = None
    fund: Optional[str] = None
    company: Optional[str] = None
    reference: Optional[str] = None
    lines: List[JournalEntryLine]
    status: str
    posted: bool
    posted_at: Optional[datetime] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class LedgerPagination(BaseModel):
    page: int
    page_size: int
    total_items: int
    total_pages: int


class LedgerFilters(BaseModel):
    account_id: Optional[int] = None
    account_code: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    fund: Optional[str] = None
    company: Optional[str] = None
    status: Optional[str] = None
    posted_only: Optional[bool] = None
    search: Optional[str] = None
    posting_state: Optional[str] = None


class LedgerDrillTransaction(BaseModel):
    id: int
    provider: Optional[str] = None
    provider_txn_id: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
    txn_date: Optional[datetime] = None
    description: Optional[str] = None


class LedgerDrillJournalEntry(BaseModel):
    id: int
    entry_date: datetime
    status: str
    posted: bool
    posted_at: Optional[datetime] = None
    reference: Optional[str] = None
    fund: Optional[str] = None
    company: Optional[str] = None


class LedgerDrillthrough(BaseModel):
    journal_entry: LedgerDrillJournalEntry
    transactions: List[LedgerDrillTransaction]


class GeneralLedgerEntry(BaseModel):
    line_id: str
    line_number: int
    date: datetime
    journal_entry_id: int
    account_id: int
    account_code: Optional[str] = None
    account_name: Optional[str] = None
    description: Optional[str] = None
    memo: Optional[str] = None
    fund: Optional[str] = None
    company: Optional[str] = None
    reference: Optional[str] = None
    status: str
    posted: bool
    debit: float
    credit: float
    balance: float
    drilldown: LedgerDrillthrough


class GeneralLedgerResponse(BaseModel):
    entries: List[GeneralLedgerEntry]
    total_debits: float
    total_credits: float
    pagination: LedgerPagination
    filters: LedgerFilters


class LedgerEntityOptions(BaseModel):
    funds: List[str]
    companies: List[str]
