````markdown
Backend scaffold — AI Accounting System

This folder contains a minimal FastAPI backend scaffold for development.

Features:
- FastAPI server (`app/main.py`) with health and transaction ingest endpoints
- SQLAlchemy models for `accounts`, `transactions`, `journal_entries`, `vector_references`, `ai_agent_history`
- Simple idempotency handling for transaction ingest
- `create_tables.py` to initialize a local development SQLite database

Run locally (development):

1. Create a virtual environment and install deps:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Create the database (SQLite dev):

```bash
python create_tables.py
```

3. Start the server:

```bash
uvicorn app.main:app --reload --port 8003
```

Notes:
- Production should use PostgreSQL and a proper migration tool (Alembic). The models here are a starting point.

## Ledger Integrity Checks

Run the automated trial-balance, ledger-regression, and seed-data verification suite whenever ledger logic or seed fixtures change:

```bash
cd backend
python integrity_checks.py
```

The command exits with a non-zero status if any check fails, making it easy to wire into CI or a pre-deploy smoke test.

````
