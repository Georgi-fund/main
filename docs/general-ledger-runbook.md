# General Ledger Workflow & Go-Live Runbook

## Purpose
This document captures the end-to-end workflow for the General Ledger (GL) module, including the backend API contracts, frontend experience, export options, and automated integrity checks required before go-live.

---

## 1. Backend Overview
- **Primary endpoint:** `GET /general-ledger`
  - Required filter: either `fund` or `company` to scope the ledger context.
  - Supports account filters (`account_code`), date ranges, posting state (`posted|unposted`), and search.
  - Returns line-level drillthrough metadata:
    - `drilldown.journal_entry` (reference, status, posting info)
    - `drilldown.transactions` (linked source transactions for downstream audit).
- **Entity metadata:** `GET /general-ledger/entities` returns selectable funds and portfolio companies used for filter dropdowns.
- **Posting-state enforcement:** backend blocks queries without an entity context and limits `page_size` to 1000 to prevent runaway responses.

### Server-Side Validation
1. **Balanced entries:** Journal-entry writes validate each line set before persisting.
2. **Entity requirement:** Ledger calls must specify a single fund or company; helps keep data partitions isolated for multi-tenant deployments.
3. **Drillthrough hydration:** CRUD layer collects related transaction IDs to feed detail dialogs without additional roundtrips.

---

## 2. Frontend Workflow (`src/components/GeneralLedger.tsx`)
- **Filters panel:**
  - Fund & Company selects (Radix UI) with fallback options if the metadata endpoint is unavailable.
  - Posting state toggle (`all | posted | unposted`).
  - Optional account picker grouped by account type, plus search and date range inputs.
  - "Reset" button clears all filters back to defaults.
- **Virtualized ledger table:**
  - Uses `@tanstack/react-virtual` to render windowed rows inside a `max-h-[600px]` scroll container.
  - Sticky metrics (padding rows) preserve layout while loading drilldown dialogs.
- **Drilldown dialog:**
  - `View` action per line opens a modal highlighting account, status badge, and linked transactions.
- **Exports & print:**
  - CSV download using native blob API; fields cover ledger columns + status.
  - PDF export via `jspdf` + `jspdf-autotable` for landscape audit packets.
  - Print-friendly window with typography, alternating row colors, and totals summary.
- **Loading skeleton:** column-aligned skeleton rows keep layout stable during fetches.

---

## 3. Automated Integrity Checks (`backend/integrity_checks.py`)
Run after any ledger/seed change or before deployment:

```bash
cd backend
python integrity_checks.py
```

The script fails (non-zero exit) if any check below fails:
1. **Trial Balance:** Confirms every posted journal entry balances and aggregates debit/credit totals tie out.
2. **Ledger Regression:** For every available fund/company context, compares manual posted-line sums to `/general-ledger` API totals (posted-only).
3. **Seed Health:** Ensures baseline accounts, transactions, and posted entries remain present and flags missing core account codes.

Integrate this command into CI or pre-release smoke tests to block regressions automatically.

---

## 4. Go-Live Verification Checklist
1. **Backend**
   - API server running with latest migrations.
   - `/general-ledger` responds within acceptable latency for scoped contexts.
   - `python backend/integrity_checks.py` passes.
2. **Frontend**
   - Ledger view loads and virtualization scrolls smoothly for large datasets.
   - Filters (fund/company, account, posting state, dates, search) update results as expected.
   - Drilldown dialog shows journal + linked transactions.
   - CSV, PDF, and Print exports produce accurate totals.
3. **Data**
   - Seed or production dataset includes at least one posted entry per entity context targeted for launch.
   - Trial balance ties out with no manual adjustments pending.
4. **Monitoring**
   - Log errors for `/general-ledger` are monitored (e.g., via FastAPI middleware or APM).
   - Frontend build warnings reviewed (current Vite build warns about chunk sizes; plan code-splitting if needed).

---

## 5. Troubleshooting Tips
- **Entity endpoint missing (404):** Frontend falls back to a static list; ensure backend is restarted so `/general-ledger/entities` becomes available.
- **Radix Select errors about empty values:** Use sentinel values (`__all__`) instead of empty strings when a "select all" option is required.
- **Large export memory usage:** For extremely large datasets, consider server-side streaming exports to avoid browser memory constraints.
- **Page size errors in regression check:** Keep `page_size <= 1000` or implement paging loops if line counts grow beyond 1k.

Keeping this runbook updated ensures future go-lives (e.g., new funds or geos) follow the same validated process.
