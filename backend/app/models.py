from sqlalchemy import Column, Integer, String, DateTime, Numeric, ForeignKey, Boolean, JSON, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base


class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    code = Column(String, nullable=True, index=True)
    account_type = Column(String, nullable=False)  # Asset, Liability, Equity, Revenue, Expense
    description = Column(String, nullable=True)
    parent_id = Column(Integer, ForeignKey("accounts.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    balance = Column(Numeric(15, 2), default=0, nullable=False)  # Current balance
    meta = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String, index=True)
    provider_txn_id = Column(String, index=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=True)
    amount = Column(Numeric, nullable=True)
    currency = Column(String, nullable=True)
    txn_date = Column(DateTime(timezone=True), server_default=func.now())
    description = Column(String, nullable=True)
    raw_payload = Column(JSON, nullable=True)
    provenance = Column(JSON, nullable=True)
    idempotency_key = Column(String, unique=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class VectorReference(Base):
    __tablename__ = "vector_references"
    id = Column(Integer, primary_key=True, index=True)
    record_type = Column(String, index=True)  # e.g., transaction, journal_entry
    record_id = Column(Integer, index=True)
    vector_id = Column(String, index=True)
    vector_db = Column(String, default="local")
    meta = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class JournalEntry(Base):
    __tablename__ = "journal_entries"
    id = Column(Integer, primary_key=True, index=True)
    entry_date = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    description = Column(String, nullable=True)
    fund = Column(String, nullable=True)
    company = Column(String, nullable=True)
    reference = Column(String, nullable=True)
    lines = Column(JSON, nullable=True)  # debit/credit lines
    status = Column(String, default="draft", nullable=False)  # draft, pending_approval, approved, posted, rejected
    posted = Column(Boolean, default=False)
    posted_at = Column(DateTime(timezone=True), nullable=True)
    approved_by = Column(String, nullable=True)  # user_id
    approved_at = Column(DateTime(timezone=True), nullable=True)
    rejection_reason = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AIAgentHistory(Base):
    __tablename__ = "ai_agent_history"
    id = Column(Integer, primary_key=True, index=True)
    agent_name = Column(String, nullable=True, index=True)
    action = Column(String, nullable=True)
    status = Column(String, default="completed", nullable=False)  # pending, in_progress, completed, failed
    reasoning = Column(JSON, nullable=True)  # Why the agent took this action
    references = Column(JSON, nullable=True)  # Links to related records (account_ids, txn_ids, etc)
    result = Column(JSON, nullable=True)  # Result/output of the action
    error_message = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String, nullable=False, index=True)  # account, transaction, journal_entry, etc
    entity_id = Column(Integer, nullable=False, index=True)
    action = Column(String, nullable=False)  # CREATE, UPDATE, DELETE, POST, APPROVE
    user_id = Column(String, nullable=True, index=True)
    old_values = Column(JSON, nullable=True)  # Previous values (for UPDATE)
    new_values = Column(JSON, nullable=True)  # New values (for UPDATE)
    change_summary = Column(String, nullable=True)  # Human-readable summary
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)


class AccountTemplate(Base):
    __tablename__ = "account_templates"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)  # e.g., "Basic", "LLC", "Corporation"
    description = Column(String, nullable=True)
    category = Column(String, nullable=True)  # e.g., "small_business", "fund", "service"
    accounts = Column(JSON, nullable=False)  # List of {code, name, account_type, description, parent_code}
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
