from fastapi import FastAPI, Depends, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
import os
from sqlalchemy.orm import Session
from . import models, schemas, crud
from .database import engine, get_db
from .vector_client import get_vector_client, generate_synthetic_vector
import hashlib

models.Base.metadata.create_all(bind=engine)

# Initialize vector client for embeddings
vector_client = get_vector_client()

app = FastAPI(title="AI Accounting Backend")

# Configure CORS for frontend integration
# In development, allow all origins. In production, restrict via ALLOWED_ORIGINS env var.
if os.environ.get("ENVIRONMENT") == "production":
    allowed = os.environ.get("ALLOWED_ORIGINS", "https://yourdomain.com")
    ALLOWED_ORIGINS = [o.strip() for o in allowed.split(",") if o.strip()]
    allow_credentials = True
else:
    # Development: allow all origins (localhost, Codespaces, etc.)
    ALLOWED_ORIGINS = ["*"]
    allow_credentials = False

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=allow_credentials,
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

    # Generate synthetic embedding and upsert to vector DB
    # In production, this would be enqueued to a background worker (Celery/RQ/Kafka)
    # For development, we do it inline here.
    try:
        # Create a text representation for embedding
        text_repr = f"{created.description} {created.provider} {created.amount}"
        embedding = generate_synthetic_vector(text_repr)

        # Upsert to vector DB
        vector_id = f"txn_{created.id}"
        vector_client.upsert_vector(
            collection_name="transactions",
            vector_id=vector_id,
            vector=embedding,
            metadata={
                "transaction_id": created.id,
                "provider": created.provider,
                "amount": float(created.amount),
                "description": created.description,
            }
        )

        # Link the vector reference in the database
        # record_type='transaction', record_id=created.id
        crud.link_vector(db, "transaction", created.id, vector_id, "local", {"collection": "transactions"})
    except Exception as e:
        # Log error but don't fail the ingest (vector indexing is async)
        print(f"Warning: vector indexing failed for transaction {created.id}: {e}")

    return created



@app.get("/transactions/{transaction_id}")
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx


@app.post("/search/transactions")
def search_transactions_semantic(query: dict, db: Session = Depends(get_db)):
    """
    Semantic search for transactions.
    
    Request body: {"query": "text to search for", "limit": 10}
    Returns: list of transactions ordered by semantic similarity.
    """
    query_text = query.get("query", "")
    limit = query.get("limit", 10)

    if not query_text:
        raise HTTPException(status_code=400, detail="query field is required")

    # Generate embedding for query
    query_embedding = generate_synthetic_vector(query_text)

    # Search vector DB
    results = vector_client.search("transactions", query_embedding, limit=limit)

    # Fetch transaction details from relational DB
    response = []
    for result in results:
        vector_id = result["id"]
        # Parse transaction_id from vector_id (format: txn_{id})
        if vector_id.startswith("txn_"):
            txn_id = int(vector_id.split("_")[1])
            tx = db.query(models.Transaction).filter(models.Transaction.id == txn_id).first()
            if tx:
                response.append({
                    "transaction": {
                        "id": tx.id,
                        "provider": tx.provider,
                        "amount": float(tx.amount),
                        "description": tx.description,
                    },
                    "similarity": result["similarity"],
                })

    return {"query": query_text, "results": response}
