from fastapi import FastAPI, Depends, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
import os
from sqlalchemy.orm import Session
from . import models, schemas, crud
from .database import engine, get_db
import hashlib
import os

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Accounting Backend")

# Configure CORS for frontend integration. Set `ALLOWED_ORIGINS` as a comma-separated
# environment variable (e.g. "http://localhost:3000,http://localhost:5173").
allowed = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000")
ALLOWED_ORIGINS = [o.strip() for o in allowed.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def compute_idempotency_key(payload: dict) -> str:
    # Use provider + provider_txn_id + amount + date if available
    provider = payload.get("provider", "")
    provider_txn_id = payload.get("provider_txn_id", "")
    amount = payload.get("amount", "")
    txn_date = payload.get("txn_date", "")
    raw = f"{provider}|{provider_txn_id}|{amount}|{txn_date}"
    return hashlib.sha256(raw.encode()).hexdigest()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ingest/transaction", response_model=schemas.TransactionOut)
def ingest_transaction(txn: schemas.TransactionIn, db: Session = Depends(get_db), x_signature: str = Header(None)):
    # Basic idempotency
    idempotency_key = compute_idempotency_key(txn.dict())
    existing = crud.get_transaction_by_idempotency(db, idempotency_key)
    if existing:
        return existing

    # Create transaction
    created = crud.create_transaction(db, txn.dict(), idempotency_key)

    # Enqueue vectorization job (placeholder)
    # In a real implementation we'd push to Celery/Kafka/RQ here.
    # For now just return the created object.
    return created


@app.get("/transactions/{transaction_id}")
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx
