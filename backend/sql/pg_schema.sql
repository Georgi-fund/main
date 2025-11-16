-- PostgreSQL schema for AI Accounting System (hybrid relational-vector design)
-- Intended for production Postgres (use pgvector if you store vectors in Postgres)

-- Optional: enable pgvector extension if you plan to store vectors inline in Postgres
-- CREATE EXTENSION IF NOT EXISTS vector;

-- Accounts
CREATE TABLE IF NOT EXISTS accounts (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT,
  parent_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_accounts_name ON accounts (LOWER(name));

-- Transactions (raw ingest stored as JSONB for provenance)
CREATE TABLE IF NOT EXISTS transactions (
  id BIGSERIAL PRIMARY KEY,
  provider TEXT,
  provider_txn_id TEXT,
  account_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
  amount NUMERIC,
  currency TEXT,
  txn_date TIMESTAMPTZ,
  raw_payload JSONB,
  provenance JSONB,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_transactions_provider_txn_id ON transactions (provider, provider_txn_id);
CREATE INDEX IF NOT EXISTS idx_transactions_txn_date ON transactions (txn_date);
CREATE INDEX IF NOT EXISTS idx_transactions_idempotency_key ON transactions (idempotency_key);

-- Journal entries (posted ledger entries)
CREATE TABLE IF NOT EXISTS journal_entries (
  id BIGSERIAL PRIMARY KEY,
  description TEXT,
  lines JSONB, -- array of debit/credit lines: {account_id, amount, side}
  posted BOOLEAN DEFAULT FALSE,
  posted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_journal_entries_posted ON journal_entries (posted);

-- Vector references: links from relational records to external vector DB ids
CREATE TABLE IF NOT EXISTS vector_references (
  id BIGSERIAL PRIMARY KEY,
  record_type TEXT NOT NULL, -- e.g. 'transaction','journal_entry'
  record_id BIGINT NOT NULL,
  vector_id TEXT NOT NULL,   -- id in the vector DB
  vector_db TEXT NOT NULL DEFAULT 'qdrant', -- which vector DB
  metadata JSONB, -- optional filters (account_type, amount_range, provider)
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_vector_refs_record ON vector_references (record_type, record_id);
CREATE INDEX IF NOT EXISTS idx_vector_refs_vector_id ON vector_references (vector_id);

-- AI agent history (explainability + provenance of automated actions)
CREATE TABLE IF NOT EXISTS ai_agent_history (
  id BIGSERIAL PRIMARY KEY,
  agent_name TEXT,
  action TEXT,
  reasoning JSONB, -- structured rationale or LLM output
  references JSONB, -- list of record references used
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Audit log (user actions and system actions)
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT,
  action TEXT,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Example: composite query patterns
-- Use SQL (relational) for precise date/account filters, then use vector DB for semantic similarity
-- Example (pseudo):
--  SELECT id FROM transactions WHERE txn_date BETWEEN '2025-01-01' AND '2025-01-31' AND account_id = 42;
--  Then pass these ids as metadata filters to the vector DB similarity search to find semantically similar transactions.
