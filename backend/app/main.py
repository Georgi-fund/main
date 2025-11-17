from fastapi import FastAPI, Depends, HTTPException, Request, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import os
import io
import csv
import json
from datetime import datetime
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



@app.get("/transactions", response_model=list[schemas.TransactionOut])
def list_transactions(limit: int = 100, skip: int = 0, db: Session = Depends(get_db)):
    query = db.query(models.Transaction).order_by(models.Transaction.txn_date.desc(), models.Transaction.id.desc())
    return query.offset(skip).limit(limit).all()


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


# Account Management Endpoints
@app.post("/accounts", response_model=schemas.AccountOut)
def create_account(account: schemas.AccountIn, db: Session = Depends(get_db)):
    """Create a new account"""
    # Validate account type
    valid_types = ["Asset", "Liability", "Equity", "Revenue", "Expense"]
    if account.account_type not in valid_types:
        raise HTTPException(status_code=400, detail=f"Invalid account type. Must be one of: {', '.join(valid_types)}")
    
    # Check if account name already exists
    existing = db.query(models.Account).filter(models.Account.name == account.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account name already exists")
    
    # If parent_id provided, verify parent exists
    if account.parent_id:
        parent = crud.get_account(db, account.parent_id)
        if not parent:
            raise HTTPException(status_code=404, detail="Parent account not found")
    
    return crud.create_account(db, account)


@app.get("/accounts", response_model=list[schemas.AccountOut])
def list_accounts(skip: int = 0, limit: int = 100, account_type: str = None, db: Session = Depends(get_db)):
    """List all accounts, optionally filtered by type"""
    if account_type:
        return crud.get_accounts_by_type(db, account_type)
    return crud.get_accounts(db, skip, limit)


@app.get("/accounts/{account_id}", response_model=schemas.AccountOut)
def get_account(account_id: int, db: Session = Depends(get_db)):
    """Get account by ID"""
    account = crud.get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


@app.put("/accounts/{account_id}", response_model=schemas.AccountOut)
def update_account(account_id: int, account_update: schemas.AccountIn, db: Session = Depends(get_db)):
    """Update account"""
    account = crud.get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Validate account type if provided
    valid_types = ["Asset", "Liability", "Equity", "Revenue", "Expense"]
    if account_update.account_type not in valid_types:
        raise HTTPException(status_code=400, detail=f"Invalid account type. Must be one of: {', '.join(valid_types)}")
    
    return crud.update_account(db, account_id, account_update)


@app.delete("/accounts/{account_id}")
def delete_account(account_id: int, db: Session = Depends(get_db)):
    """Delete account"""
    account = crud.get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Check if account has sub-accounts
    children = crud.get_account_hierarchy(db, account_id)
    if children:
        raise HTTPException(status_code=400, detail="Cannot delete account with sub-accounts")
    
    crud.delete_account(db, account_id)
    return {"detail": "Account deleted successfully"}


@app.get("/accounts/{account_id}/hierarchy")
def get_account_hierarchy(account_id: int, db: Session = Depends(get_db)):
    """Get account with its sub-accounts (tree structure)"""
    account = crud.get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    children = crud.get_account_hierarchy(db, account_id)
    return {
        "account": account,
        "children": children,
    }


# ============ Account Import/Export Endpoints ============

@app.get("/accounts/export/csv")
def export_accounts_csv(account_type: str = None, db: Session = Depends(get_db)):
    """Export accounts as CSV file"""
    query = db.query(models.Account)
    if account_type:
        query = query.filter(models.Account.account_type == account_type)
    
    accounts = query.all()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Code", "Name", "Type", "Description", "Parent ID", "Active", "Balance"])
    
    for account in accounts:
        writer.writerow([
            account.id,
            account.code or "",
            account.name,
            account.account_type,
            account.description or "",
            account.parent_id or "",
            "Yes" if account.is_active else "No",
            str(account.balance) if account.balance else "0.00"
        ])
    
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=accounts_export.csv"}
    )


@app.get("/accounts/export/json")
def export_accounts_json(account_type: str = None, db: Session = Depends(get_db)):
    """Export accounts as JSON file"""
    query = db.query(models.Account)
    if account_type:
        query = query.filter(models.Account.account_type == account_type)
    
    accounts = query.all()
    accounts_data = []
    
    for account in accounts:
        accounts_data.append({
            "id": account.id,
            "code": account.code,
            "name": account.name,
            "account_type": account.account_type,
            "description": account.description,
            "parent_id": account.parent_id,
            "is_active": account.is_active,
            "balance": str(account.balance) if account.balance else "0.00",
            "created_at": account.created_at.isoformat() if account.created_at else None,
            "updated_at": account.updated_at.isoformat() if account.updated_at else None,
        })
    
    json_output = json.dumps(accounts_data, indent=2)
    
    return StreamingResponse(
        iter([json_output]),
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=accounts_export.json"}
    )


@app.get("/general-ledger", response_model=schemas.GeneralLedgerResponse)
def get_general_ledger(
    account_id: int | None = None,
    account_code: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    fund: str | None = None,
    company: str | None = None,
    status: str | None = None,
    posting_state: str | None = None,
    posted_only: bool | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 100,
    db: Session = Depends(get_db),
):
    """Return ledger lines for a specific fund or entity (company).

    Either `fund` or `company` must be provided to keep ledgers scoped to a
    single entity context.
    """
    try:
        return crud.get_general_ledger(
            db,
            account_id=account_id,
            account_code=account_code,
            start_date=start_date,
            end_date=end_date,
            fund=fund,
            company=company,
            status=status,
            posting_state=posting_state,
            posted_only=posted_only,
            search=search,
            page=page,
            page_size=page_size,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/general-ledger/entities", response_model=schemas.LedgerEntityOptions)
def get_ledger_entities(db: Session = Depends(get_db)):
    return crud.get_ledger_entity_options(db)


# ============ Journal Entry Endpoints ============


@app.get("/journal-entries", response_model=list[schemas.JournalEntryOut])
def list_journal_entries(
    skip: int = 0,
    limit: int = 100,
    status: str | None = None,
    fund: str | None = None,
    company: str | None = None,
    db: Session = Depends(get_db),
):
    try:
        return crud.get_journal_entries(
            db,
            skip=skip,
            limit=limit,
            status=status,
            fund=fund,
            company=company,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/journal-entries/{entry_id}", response_model=schemas.JournalEntryOut)
def get_journal_entry(entry_id: int, db: Session = Depends(get_db)):
    entry = crud.get_journal_entry(db, entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return entry


@app.post("/journal-entries", response_model=schemas.JournalEntryOut)
def create_journal_entry(entry: schemas.JournalEntryCreate, db: Session = Depends(get_db)):
    try:
        return crud.create_journal_entry(db, entry)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.put("/journal-entries/{entry_id}", response_model=schemas.JournalEntryOut)
def update_journal_entry(entry_id: int, entry_update: schemas.JournalEntryUpdate, db: Session = Depends(get_db)):
    try:
        updated = crud.update_journal_entry(db, entry_id, entry_update)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if not updated:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return updated


@app.delete("/journal-entries/{entry_id}")
def delete_journal_entry(entry_id: int, db: Session = Depends(get_db)):
    try:
        deleted = crud.delete_journal_entry(db, entry_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if not deleted:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return {"detail": "Journal entry deleted"}


@app.post("/journal-entries/{entry_id}/post", response_model=schemas.JournalEntryOut)
def post_journal_entry(entry_id: int, db: Session = Depends(get_db)):
    entry = crud.post_journal_entry(db, entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return entry


@app.post("/accounts/import/csv")
async def import_accounts_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Import accounts from CSV file
    
    Expected CSV format: Code,Name,Type,Description,ParentID,Active
    - Code: Account code (optional)
    - Name: Account name (required)
    - Type: Asset/Liability/Equity/Revenue/Expense (required)
    - Description: Account description (optional)
    - ParentID: Parent account ID (optional)
    - Active: Yes/No (optional, defaults to Yes)
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be CSV format")
    
    try:
        contents = await file.read()
        text = contents.decode('utf-8')
        reader = csv.DictReader(io.StringIO(text))
        
        imported_accounts = []
        errors = []
        
        for row_num, row in enumerate(reader, start=2):  # start=2 because row 1 is header
            try:
                account_type = row.get('Type', '').strip()
                if account_type not in ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']:
                    errors.append(f"Row {row_num}: Invalid account type '{account_type}'")
                    continue
                
                name = row.get('Name', '').strip()
                if not name:
                    errors.append(f"Row {row_num}: Name is required")
                    continue
                
                # Check for duplicate name
                existing = db.query(models.Account).filter(models.Account.name == name).first()
                if existing:
                    errors.append(f"Row {row_num}: Account '{name}' already exists")
                    continue
                
                parent_id = None
                parent_id_str = row.get('ParentID', '').strip()
                if parent_id_str:
                    try:
                        parent_id = int(parent_id_str)
                        parent = db.query(models.Account).filter(models.Account.id == parent_id).first()
                        if not parent:
                            errors.append(f"Row {row_num}: Parent account ID {parent_id} not found")
                            continue
                    except ValueError:
                        errors.append(f"Row {row_num}: Invalid parent ID '{parent_id_str}'")
                        continue
                
                is_active = row.get('Active', 'Yes').strip().lower() in ['yes', 'true', '1']
                
                new_account = models.Account(
                    code=row.get('Code', '').strip() or None,
                    name=name,
                    account_type=account_type,
                    description=row.get('Description', '').strip() or None,
                    parent_id=parent_id,
                    is_active=is_active,
                    balance=0.00
                )
                
                db.add(new_account)
                db.flush()  # Get the ID without committing
                imported_accounts.append({
                    "id": new_account.id,
                    "name": new_account.name,
                    "code": new_account.code,
                    "account_type": new_account.account_type
                })
                
            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")
        
        db.commit()
        
        return {
            "status": "success" if not errors else "partial",
            "imported_count": len(imported_accounts),
            "error_count": len(errors),
            "imported_accounts": imported_accounts,
            "errors": errors
        }
        
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be valid UTF-8 CSV")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Import failed: {str(e)}")


@app.post("/accounts/import/json")
async def import_accounts_json(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Import accounts from JSON file
    
    Expected JSON format: Array of objects with fields:
    - code: Account code (optional)
    - name: Account name (required)
    - account_type: Asset/Liability/Equity/Revenue/Expense (required)
    - description: Account description (optional)
    - parent_id: Parent account ID (optional)
    - is_active: Boolean (optional, defaults to true)
    """
    if not file.filename.endswith('.json'):
        raise HTTPException(status_code=400, detail="File must be JSON format")
    
    try:
        contents = await file.read()
        data = json.loads(contents.decode('utf-8'))
        
        if not isinstance(data, list):
            raise HTTPException(status_code=400, detail="JSON must be an array of account objects")
        
        imported_accounts = []
        errors = []
        
        for idx, item in enumerate(data):
            try:
                account_type = item.get('account_type', '').strip()
                if account_type not in ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']:
                    errors.append(f"Item {idx}: Invalid account type '{account_type}'")
                    continue
                
                name = item.get('name', '').strip()
                if not name:
                    errors.append(f"Item {idx}: Name is required")
                    continue
                
                # Check for duplicate name
                existing = db.query(models.Account).filter(models.Account.name == name).first()
                if existing:
                    errors.append(f"Item {idx}: Account '{name}' already exists")
                    continue
                
                parent_id = item.get('parent_id')
                if parent_id:
                    parent = db.query(models.Account).filter(models.Account.id == parent_id).first()
                    if not parent:
                        errors.append(f"Item {idx}: Parent account ID {parent_id} not found")
                        continue
                
                is_active = item.get('is_active', True)
                
                new_account = models.Account(
                    code=item.get('code') or None,
                    name=name,
                    account_type=account_type,
                    description=item.get('description') or None,
                    parent_id=parent_id,
                    is_active=is_active,
                    balance=0.00
                )
                
                db.add(new_account)
                db.flush()
                imported_accounts.append({
                    "id": new_account.id,
                    "name": new_account.name,
                    "code": new_account.code,
                    "account_type": new_account.account_type
                })
                
            except Exception as e:
                errors.append(f"Item {idx}: {str(e)}")
        
        db.commit()
        
        return {
            "status": "success" if not errors else "partial",
            "imported_count": len(imported_accounts),
            "error_count": len(errors),
            "imported_accounts": imported_accounts,
            "errors": errors
        }
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON format")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Import failed: {str(e)}")


# ============================================================================
# ACCOUNT TEMPLATES ENDPOINTS
# ============================================================================

@app.post("/templates", response_model=schemas.AccountTemplateOut)
def create_template(template: schemas.AccountTemplateIn, db: Session = Depends(get_db)):
    """Create a new account template"""
    # Check for duplicate template name
    existing = crud.get_template_by_name(db, template.name)
    if existing:
        raise HTTPException(status_code=400, detail=f"Template '{template.name}' already exists")
    
    try:
        db_template = crud.create_template(db, template)
        return db_template
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/templates", response_model=list[schemas.AccountTemplateOut])
def list_templates(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all active account templates"""
    templates = crud.get_templates(db, skip=skip, limit=limit, active_only=True)
    return templates


@app.get("/templates/{template_id}", response_model=schemas.AccountTemplateOut)
def get_template(template_id: int, db: Session = Depends(get_db)):
    """Get a specific account template"""
    template = crud.get_template(db, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@app.put("/templates/{template_id}", response_model=schemas.AccountTemplateOut)
def update_template(template_id: int, template_update: schemas.AccountTemplateIn, db: Session = Depends(get_db)):
    """Update an account template"""
    template = crud.update_template(db, template_id, template_update)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@app.delete("/templates/{template_id}")
def delete_template(template_id: int, db: Session = Depends(get_db)):
    """Delete an account template"""
    template = crud.delete_template(db, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return {"message": "Template deleted successfully", "id": template_id}


@app.post("/templates/{template_id}/apply")
def apply_template(template_id: int, db: Session = Depends(get_db)):
    """Apply a template to create accounts in the chart of accounts"""
    try:
        created_count, created_accounts, errors = crud.apply_template(db, template_id)
        return {
            "status": "success" if not errors else "partial",
            "created_count": created_count,
            "error_count": len(errors),
            "created_accounts": [schemas.AccountOut.from_orm(acc) for acc in created_accounts],
            "errors": errors
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to apply template: {str(e)}")


