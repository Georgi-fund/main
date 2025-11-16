"""
Seed script to populate the database with sample data for testing.
Run with: python seed_data.py
"""
from datetime import datetime, timedelta
from decimal import Decimal
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app import models
from app.crud import (
    create_account, create_transaction, link_vector,
    make_idempotency_key
)
from app.vector_client import generate_synthetic_vector


def seed_accounts(db: Session):
    """Create a chart of accounts with typical fund accounting structure"""
    accounts = [
        # Assets
        {"name": "Cash", "code": "1010", "account_type": "Asset", "description": "Operating cash account", "parent_id": None},
        {"name": "Investments", "code": "1020", "account_type": "Asset", "description": "Investment portfolio", "parent_id": None},
        {"name": "Due from Fund", "code": "1030", "account_type": "Asset", "description": "Receivables from fund", "parent_id": None},
        
        # Liabilities
        {"name": "Accounts Payable", "code": "2010", "account_type": "Liability", "description": "Operating expenses payable", "parent_id": None},
        {"name": "Capital Calls Payable", "code": "2020", "account_type": "Liability", "description": "LP capital commitments", "parent_id": None},
        
        # Equity
        {"name": "Capital", "code": "3010", "account_type": "Equity", "description": "LP contributed capital", "parent_id": None},
        {"name": "Retained Earnings", "code": "3020", "account_type": "Equity", "description": "Cumulative earnings", "parent_id": None},
        
        # Revenue
        {"name": "Investment Income", "code": "4010", "account_type": "Revenue", "description": "Gains from investments", "parent_id": None},
        {"name": "Management Fees", "code": "4020", "account_type": "Revenue", "description": "GP management fees", "parent_id": None},
        
        # Expenses
        {"name": "Operating Expenses", "code": "5010", "account_type": "Expense", "description": "Day-to-day fund operations", "parent_id": None},
        {"name": "Professional Fees", "code": "5020", "account_type": "Expense", "description": "Legal, audit, tax", "parent_id": None},
    ]
    
    created_accounts = []
    for acc_data in accounts:
        acc_in = models.Account(**acc_data)
        db.add(acc_in)
        created_accounts.append(acc_data)
    
    db.commit()
    print(f"✓ Created {len(created_accounts)} accounts")
    return created_accounts


def seed_transactions(db: Session):
    """Create sample transactions"""
    transactions = [
        {
            "provider": "wire_transfer",
            "provider_txn_id": "WIRE_20251115_001",
            "amount": Decimal("1000000.00"),
            "currency": "USD",
            "txn_date": datetime.now() - timedelta(days=10),
            "description": "LP capital contribution - Acme LP",
            "raw_payload": {"wire_ref": "ACH_20251115", "bank": "Chase"},
        },
        {
            "provider": "investment",
            "provider_txn_id": "INV_20251114_001",
            "amount": Decimal("500000.00"),
            "currency": "USD",
            "txn_date": datetime.now() - timedelta(days=5),
            "description": "Investment in TechFlow AI - Series B",
            "raw_payload": {"ticket": "SB_2025_001", "allocation": "50%"},
        },
        {
            "provider": "operating",
            "provider_txn_id": "OP_20251115_001",
            "amount": Decimal("-25000.00"),
            "currency": "USD",
            "txn_date": datetime.now() - timedelta(days=2),
            "description": "Q4 management fees accrual",
            "raw_payload": {"period": "Q4_2025", "rate": "2.0%"},
        },
        {
            "provider": "distribution",
            "provider_txn_id": "DIST_20251115_001",
            "amount": Decimal("75000.00"),
            "currency": "USD",
            "txn_date": datetime.now() - timedelta(days=1),
            "description": "Dividend distribution from investment",
            "raw_payload": {"source": "TechFlow AI", "type": "dividend"},
        },
    ]
    
    created_txns = []
    for txn_data in transactions:
        idempotency_key = make_idempotency_key(
            txn_data["provider"],
            txn_data["provider_txn_id"],
            str(txn_data["amount"]),
            txn_data["txn_date"].isoformat(),
        )
        
        db_txn = models.Transaction(
            provider=txn_data["provider"],
            provider_txn_id=txn_data["provider_txn_id"],
            amount=txn_data["amount"],
            currency=txn_data["currency"],
            txn_date=txn_data["txn_date"],
            description=txn_data["description"],
            raw_payload=txn_data["raw_payload"],
            idempotency_key=idempotency_key,
        )
        db.add(db_txn)
        created_txns.append(db_txn)
    
    db.commit()
    
    # Refresh to get IDs
    for txn in created_txns:
        db.refresh(txn)
    
    print(f"✓ Created {len(created_txns)} transactions")
    return created_txns


def seed_vector_references(db: Session):
    """Create vector references for transactions to enable semantic search"""
    transactions = db.query(models.Transaction).all()
    
    vector_refs = []
    for txn in transactions:
        vector_id = f"txn_{txn.id}"
        vector = generate_synthetic_vector(txn.description or "")
        
        ref = models.VectorReference(
            record_type="transaction",
            record_id=txn.id,
            vector_id=vector_id,
            vector_db="local",
            meta={"provider": txn.provider, "amount": str(txn.amount)},
        )
        db.add(ref)
        vector_refs.append(ref)
    
    db.commit()
    print(f"✓ Created {len(vector_refs)} vector references")
    return vector_refs


def seed_journal_entries(db: Session):
    """Create sample journal entries"""
    entries = [
        {
            "description": "Capital contribution from LP",
            "lines": [
                {"account_id": 1, "debit": 1000000, "credit": None},
                {"account_id": 6, "debit": None, "credit": 1000000},
            ],
            "posted": True,
        },
        {
            "description": "Investment in TechFlow AI",
            "lines": [
                {"account_id": 2, "debit": 500000, "credit": None},
                {"account_id": 1, "debit": None, "credit": 500000},
            ],
            "posted": True,
        },
        {
            "description": "Management fees expense accrual",
            "lines": [
                {"account_id": 11, "debit": 25000, "credit": None},
                {"account_id": 4, "debit": None, "credit": 25000},
            ],
            "posted": True,
        },
    ]
    
    created_entries = []
    for entry_data in entries:
        db_entry = models.JournalEntry(
            description=entry_data["description"],
            lines=entry_data["lines"],
            posted=entry_data["posted"],
            posted_at=datetime.now() if entry_data["posted"] else None,
        )
        db.add(db_entry)
        created_entries.append(db_entry)
    
    db.commit()
    print(f"✓ Created {len(created_entries)} journal entries")
    return created_entries


def main():
    """Run all seed operations"""
    db = SessionLocal()
    
    try:
        print("\n🌱 Starting database seeding...\n")
        
        # Check if data already exists
        existing_accounts = db.query(models.Account).count()
        if existing_accounts > 0:
            print(f"⚠️  Database already contains {existing_accounts} accounts.")
            print("Use the --reset flag to clear and reseed: python seed_data.py --reset\n")
            
            # Print existing data summary
            accounts = db.query(models.Account).count()
            transactions = db.query(models.Transaction).count()
            entries = db.query(models.JournalEntry).count()
            vectors = db.query(models.VectorReference).count()
            
            print(f"Current database state:")
            print(f"  - {accounts} accounts")
            print(f"  - {transactions} transactions")
            print(f"  - {entries} journal entries")
            print(f"  - {vectors} vector references\n")
            return
        
        seed_accounts(db)
        seed_transactions(db)
        seed_vector_references(db)
        seed_journal_entries(db)
        
        print("\n✅ Database seeding complete!\n")
        
        # Print summary
        accounts = db.query(models.Account).count()
        transactions = db.query(models.Transaction).count()
        entries = db.query(models.JournalEntry).count()
        vectors = db.query(models.VectorReference).count()
        
        print(f"Database summary:")
        print(f"  - {accounts} accounts")
        print(f"  - {transactions} transactions")
        print(f"  - {entries} journal entries")
        print(f"  - {vectors} vector references\n")
        
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
