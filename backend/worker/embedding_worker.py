"""Simple embedding worker for development.

Scans transactions without vector references, generates synthetic embeddings,
upserts them into the vector DB (local stub) and creates vector_reference rows.

Usage:
    python backend/worker/embedding_worker.py --once
    python backend/worker/embedding_worker.py --poll 5  # poll every 5 seconds
"""
import time
import argparse
from sqlalchemy.orm import Session
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.database import SessionLocal
from app import crud
from app.vector_client import get_vector_client, generate_synthetic_vector


def process_batch(limit: int = 50):
    client = get_vector_client()
    db: Session = SessionLocal()
    try:
        txns = crud.get_unlinked_transactions(db, limit=limit)
        if not txns:
            print("No unlinked transactions found.")
            return 0

        for tx in txns:
            try:
                text = f"{tx.description or ''} {tx.provider or ''} {tx.amount or ''}"
                embedding = generate_synthetic_vector(text)
                vector_id = f"txn_{tx.id}"
                client.upsert_vector(
                    collection_name="transactions",
                    vector_id=vector_id,
                    vector=embedding,
                    metadata={
                        "transaction_id": tx.id,
                        "provider": tx.provider,
                        "amount": float(tx.amount) if tx.amount is not None else None,
                        "description": tx.description,
                    },
                )
                crud.link_vector(db, "transaction", tx.id, vector_id, "local", {"collection": "transactions"})
                print(f"Indexed transaction {tx.id} -> {vector_id}")
            except Exception as e:
                print(f"Failed to index tx {tx.id}: {e}")
        return len(txns)
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--once', action='store_true', help='Run one batch and exit')
    parser.add_argument('--poll', type=int, default=0, help='Poll interval in seconds (0 = run once)')
    parser.add_argument('--limit', type=int, default=50, help='Max transactions to process per batch')
    args = parser.parse_args()

    if args.once or args.poll == 0:
        count = process_batch(limit=args.limit)
        print(f"Processed {count} transactions.")
        return

    print(f"Starting embedding worker (poll {args.poll}s)")
    try:
        while True:
            count = process_batch(limit=args.limit)
            if count == 0:
                time.sleep(args.poll)
    except KeyboardInterrupt:
        print("Stopping worker")


if __name__ == '__main__':
    main()
