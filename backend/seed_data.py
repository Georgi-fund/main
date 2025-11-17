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


def seed_journal_entries(db: Session, transactions: list[models.Transaction]):
    """Create sample journal entries"""
    tx_ids = [txn.id for txn in transactions]
    entries = [
        {
            "description": "Capital contribution from LP",
            "entry_date": datetime.now() - timedelta(days=30),
            "fund": "Venture Fund III",
            "company": None,
            "lines": [
                {"account_id": 1, "debit": 1000000, "credit": None, "source_transaction_ids": tx_ids[:1]},
                {"account_id": 6, "debit": None, "credit": 1000000, "source_transaction_ids": tx_ids[:1]},
            ],
            "posted": True,
        },
        {
            "description": "Investment in TechFlow AI",
            "entry_date": datetime.now() - timedelta(days=20),
            "fund": "Venture Fund III",
            "company": "TechFlow AI",
            "lines": [
                {"account_id": 2, "debit": 500000, "credit": None, "source_transaction_ids": tx_ids[1:2]},
                {"account_id": 1, "debit": None, "credit": 500000, "source_transaction_ids": tx_ids[1:2]},
            ],
            "posted": True,
        },
        {
            "description": "Management fees expense accrual",
            "entry_date": datetime.now() - timedelta(days=10),
            "fund": "Venture Fund III",
            "company": None,
            "lines": [
                {"account_id": 11, "debit": 25000, "credit": None, "source_transaction_ids": tx_ids[2:3]},
                {"account_id": 4, "debit": None, "credit": 25000, "source_transaction_ids": tx_ids[2:3]},
            ],
            "posted": True,
        },
    ]
    
    created_entries = []
    for entry_data in entries:
        db_entry = models.JournalEntry(
            description=entry_data["description"],
            entry_date=entry_data["entry_date"],
            fund=entry_data.get("fund"),
            company=entry_data.get("company"),
            lines=entry_data["lines"],
            posted=entry_data["posted"],
            posted_at=datetime.now() if entry_data["posted"] else None,
            status="posted" if entry_data["posted"] else "draft",
        )
        db.add(db_entry)
        created_entries.append(db_entry)
    
    db.commit()
    print(f"✓ Created {len(created_entries)} journal entries")
    return created_entries


def seed_templates(db: Session):
    """Create default account templates for common business structures"""
    templates = [
        {
            "name": "Basic",
            "description": "Simple chart of accounts for small business",
            "category": "small_business",
            "accounts": [
                {"code": "1000", "name": "Cash", "account_type": "Asset", "description": "Operating bank account", "parent_code": None},
                {"code": "1200", "name": "Accounts Receivable", "account_type": "Asset", "description": "Customer invoices", "parent_code": None},
                {"code": "1500", "name": "Equipment", "account_type": "Asset", "description": "Office and operational equipment", "parent_code": None},
                {"code": "2000", "name": "Accounts Payable", "account_type": "Liability", "description": "Vendor payables", "parent_code": None},
                {"code": "3000", "name": "Owner's Capital", "account_type": "Equity", "description": "Owner investment", "parent_code": None},
                {"code": "4000", "name": "Revenue", "account_type": "Revenue", "description": "Service or product revenue", "parent_code": None},
                {"code": "5000", "name": "Expenses", "account_type": "Expense", "description": "Operating expenses", "parent_code": None},
            ],
        },
        {
            "name": "LLC",
            "description": "Chart of accounts for Limited Liability Company",
            "category": "llc",
            "accounts": [
                {"code": "1010", "name": "Cash - Operating", "account_type": "Asset", "description": "Main business bank account", "parent_code": None},
                {"code": "1020", "name": "Cash - Reserve", "account_type": "Asset", "description": "Reserve/savings account", "parent_code": None},
                {"code": "1200", "name": "Accounts Receivable", "account_type": "Asset", "description": "Customer invoices", "parent_code": None},
                {"code": "1500", "name": "Fixed Assets", "account_type": "Asset", "description": "Equipment and property", "parent_code": None},
                {"code": "1510", "name": "Accumulated Depreciation", "account_type": "Asset", "description": "Depreciation contra-asset", "parent_code": "1500"},
                {"code": "2000", "name": "Accounts Payable", "account_type": "Liability", "description": "Vendor payables", "parent_code": None},
                {"code": "2500", "name": "Member Loans", "account_type": "Liability", "description": "Member loans to LLC", "parent_code": None},
                {"code": "3000", "name": "Member Capital", "account_type": "Equity", "description": "Member capital contributions", "parent_code": None},
                {"code": "3100", "name": "Member Distributions", "account_type": "Equity", "description": "Distribution to members", "parent_code": None},
                {"code": "3200", "name": "Retained Earnings", "account_type": "Equity", "description": "Accumulated profits", "parent_code": None},
                {"code": "4000", "name": "Sales Revenue", "account_type": "Revenue", "description": "Primary business revenue", "parent_code": None},
                {"code": "5000", "name": "Cost of Goods Sold", "account_type": "Expense", "description": "Direct production costs", "parent_code": None},
                {"code": "6000", "name": "Operating Expenses", "account_type": "Expense", "description": "General operating expenses", "parent_code": None},
                {"code": "6100", "name": "Salaries and Wages", "account_type": "Expense", "description": "Employee compensation", "parent_code": "6000"},
                {"code": "6200", "name": "Rent and Utilities", "account_type": "Expense", "description": "Office rent and utilities", "parent_code": "6000"},
                {"code": "6300", "name": "Professional Services", "account_type": "Expense", "description": "Legal, accounting, consulting", "parent_code": "6000"},
            ],
        },
        {
            "name": "Fund",
            "description": "Chart of accounts for Private Equity/Venture Fund",
            "category": "fund",
            "accounts": [
                {"code": "1010", "name": "Cash", "account_type": "Asset", "description": "Fund operating cash", "parent_code": None},
                {"code": "1020", "name": "Investments", "account_type": "Asset", "description": "Portfolio company investments", "parent_code": None},
                {"code": "1030", "name": "Due from Fund", "account_type": "Asset", "description": "Receivables from fund operations", "parent_code": None},
                {"code": "2010", "name": "Accounts Payable", "account_type": "Liability", "description": "Operating expenses payable", "parent_code": None},
                {"code": "2020", "name": "Capital Calls Payable", "account_type": "Liability", "description": "LP capital commitments", "parent_code": None},
                {"code": "3010", "name": "Capital", "account_type": "Equity", "description": "LP contributed capital", "parent_code": None},
                {"code": "3020", "name": "Retained Earnings", "account_type": "Equity", "description": "Cumulative fund earnings", "parent_code": None},
                {"code": "4010", "name": "Investment Income", "account_type": "Revenue", "description": "Gains from investments", "parent_code": None},
                {"code": "4020", "name": "Management Fees", "account_type": "Revenue", "description": "GP management fees from LPs", "parent_code": None},
                {"code": "5010", "name": "Operating Expenses", "account_type": "Expense", "description": "Fund operations costs", "parent_code": None},
                {"code": "5020", "name": "Professional Fees", "account_type": "Expense", "description": "Legal, audit, tax fees", "parent_code": None},
            ],
        },
        {
            "name": "Service",
            "description": "Chart of accounts for service-based business",
            "category": "service",
            "accounts": [
                {"code": "1010", "name": "Cash", "account_type": "Asset", "description": "Business bank account", "parent_code": None},
                {"code": "1200", "name": "Accounts Receivable", "account_type": "Asset", "description": "Client invoices due", "parent_code": None},
                {"code": "1500", "name": "Office Equipment", "account_type": "Asset", "description": "Computers, furniture, tools", "parent_code": None},
                {"code": "2000", "name": "Accounts Payable", "account_type": "Liability", "description": "Vendor bills payable", "parent_code": None},
                {"code": "2100", "name": "Credit Cards Payable", "account_type": "Liability", "description": "Business credit card balance", "parent_code": None},
                {"code": "3000", "name": "Owner Capital", "account_type": "Equity", "description": "Owner's investment", "parent_code": None},
                {"code": "3100", "name": "Owner Draws", "account_type": "Equity", "description": "Owner withdrawals", "parent_code": None},
                {"code": "4000", "name": "Service Revenue", "account_type": "Revenue", "description": "Primary service revenue", "parent_code": None},
                {"code": "5000", "name": "Subcontractor Costs", "account_type": "Expense", "description": "Freelance/subcontractor costs", "parent_code": None},
                {"code": "6000", "name": "Operating Expenses", "account_type": "Expense", "description": "General operating costs", "parent_code": None},
                {"code": "6100", "name": "Salaries", "account_type": "Expense", "description": "Employee salaries", "parent_code": "6000"},
                {"code": "6200", "name": "Office Rent", "account_type": "Expense", "description": "Office space rent", "parent_code": "6000"},
                {"code": "6300", "name": "Utilities", "account_type": "Expense", "description": "Electric, water, internet", "parent_code": "6000"},
                {"code": "6400", "name": "Professional Development", "account_type": "Expense", "description": "Training and certifications", "parent_code": "6000"},
            ],
        },
        {
            "name": "Retail",
            "description": "Chart of accounts for retail business",
            "category": "retail",
            "accounts": [
                {"code": "1010", "name": "Cash", "account_type": "Asset", "description": "Cash and bank accounts", "parent_code": None},
                {"code": "1100", "name": "Inventory", "account_type": "Asset", "description": "Merchandise inventory", "parent_code": None},
                {"code": "1200", "name": "Accounts Receivable", "account_type": "Asset", "description": "Customer credit sales", "parent_code": None},
                {"code": "1500", "name": "Store Equipment", "account_type": "Asset", "description": "Cash registers, shelving, fixtures", "parent_code": None},
                {"code": "2000", "name": "Accounts Payable", "account_type": "Liability", "description": "Supplier invoices payable", "parent_code": None},
                {"code": "2100", "name": "Sales Tax Payable", "account_type": "Liability", "description": "Sales tax collected", "parent_code": None},
                {"code": "3000", "name": "Owner Capital", "account_type": "Equity", "description": "Owner investment", "parent_code": None},
                {"code": "4000", "name": "Sales Revenue", "account_type": "Revenue", "description": "Retail sales", "parent_code": None},
                {"code": "4100", "name": "Returns and Allowances", "account_type": "Revenue", "description": "Customer returns", "parent_code": None},
                {"code": "5000", "name": "Cost of Goods Sold", "account_type": "Expense", "description": "Inventory cost", "parent_code": None},
                {"code": "6000", "name": "Store Rent", "account_type": "Expense", "description": "Physical store rent", "parent_code": None},
                {"code": "6100", "name": "Salaries", "account_type": "Expense", "description": "Store staff salaries", "parent_code": None},
                {"code": "6200", "name": "Utilities", "account_type": "Expense", "description": "Electricity, water, heating", "parent_code": None},
                {"code": "6300", "name": "Marketing", "account_type": "Expense", "description": "Advertising and promotions", "parent_code": None},
            ],
        },
    ]
    
    created_templates = []
    for template_data in templates:
        # Check if template already exists
        existing = db.query(models.AccountTemplate).filter(models.AccountTemplate.name == template_data["name"]).first()
        if existing:
            continue
        
        db_template = models.AccountTemplate(**template_data)
        db.add(db_template)
        created_templates.append(template_data["name"])
    
    db.commit()
    if created_templates:
        print(f"✓ Created {len(created_templates)} account templates: {', '.join(created_templates)}")
    return created_templates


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
            templates = db.query(models.AccountTemplate).count()
            
            print(f"Current database state:")
            print(f"  - {accounts} accounts")
            print(f"  - {transactions} transactions")
            print(f"  - {entries} journal entries")
            print(f"  - {vectors} vector references")
            print(f"  - {templates} account templates\n")
            return
        
        seed_accounts(db)
        transactions = seed_transactions(db)
        seed_vector_references(db)
        seed_journal_entries(db, transactions)
        seed_templates(db)
        
        print("\n✅ Database seeding complete!\n")
        
        # Print summary
        accounts = db.query(models.Account).count()
        transactions = db.query(models.Transaction).count()
        entries = db.query(models.JournalEntry).count()
        vectors = db.query(models.VectorReference).count()
        templates = db.query(models.AccountTemplate).count()
        
        print(f"Database summary:")
        print(f"  - {accounts} accounts")
        print(f"  - {transactions} transactions")
        print(f"  - {entries} journal entries")
        print(f"  - {vectors} vector references")
        print(f"  - {templates} account templates\n")
        
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
