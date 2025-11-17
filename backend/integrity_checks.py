"""Automated ledger integrity checks for the AI Accounting System.

Run with:

    python integrity_checks.py

This inspects the current database (defaults to dev SQLite) and verifies:
- Trial balance ties out across all posted journal entries
- General ledger aggregation matches manual totals for each entity context
- Seed data remains present and internally consistent
"""
from __future__ import annotations

from dataclasses import dataclass, asdict
from decimal import Decimal
from typing import Any, Iterable

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app import models, crud


@dataclass
class CheckResult:
    name: str
    passed: bool
    details: str
    metrics: dict[str, Any]


_DECIMAL_ZERO = Decimal("0.00")


def _to_decimal(value: Any) -> Decimal:
    if value in (None, ""):
        return _DECIMAL_ZERO
    return Decimal(str(value)).quantize(Decimal("0.01"))


def _iter_posted_entries(db: Session, fund: str | None = None, company: str | None = None) -> Iterable[models.JournalEntry]:
    query = db.query(models.JournalEntry).filter(models.JournalEntry.posted == True)  # noqa: E712
    if fund:
        query = query.filter(models.JournalEntry.fund == fund)
    if company:
        query = query.filter(models.JournalEntry.company == company)
    return query.all()


def check_trial_balance(db: Session) -> CheckResult:
    total_debits = _DECIMAL_ZERO
    total_credits = _DECIMAL_ZERO
    imbalanced_entries: list[int] = []

    for entry in _iter_posted_entries(db):
        entry_debits = _DECIMAL_ZERO
        entry_credits = _DECIMAL_ZERO
        for line in entry.lines or []:
            entry_debits += _to_decimal(line.get("debit"))
            entry_credits += _to_decimal(line.get("credit"))
        if entry_debits != entry_credits:
            imbalanced_entries.append(entry.id)
        total_debits += entry_debits
        total_credits += entry_credits

    diff = total_debits - total_credits
    passed = diff == _DECIMAL_ZERO and not imbalanced_entries
    if passed:
        details = "All posted journal entries are balanced and the trial balance ties out."
    else:
        details = "Trial balance mismatch detected"

    metrics = {
        "total_debits": f"{total_debits:.2f}",
        "total_credits": f"{total_credits:.2f}",
        "difference": f"{diff:.2f}",
        "imbalanced_entries": imbalanced_entries,
    }
    return CheckResult("trial_balance", passed, details, metrics)


def _manual_totals(db: Session, fund: str | None = None, company: str | None = None) -> tuple[Decimal, Decimal, int]:
    total_debits = _DECIMAL_ZERO
    total_credits = _DECIMAL_ZERO
    line_count = 0
    for entry in _iter_posted_entries(db, fund=fund, company=company):
        for line in entry.lines or []:
            total_debits += _to_decimal(line.get("debit"))
            total_credits += _to_decimal(line.get("credit"))
            line_count += 1
    return total_debits, total_credits, line_count


def check_general_ledger_regression(db: Session) -> CheckResult:
    contexts: list[dict[str, str | None]] = []
    options = crud.get_ledger_entity_options(db)
    contexts.extend({"fund": fund, "company": None} for fund in options.get("funds", []))
    contexts.extend({"fund": None, "company": company} for company in options.get("companies", []))

    mismatches: list[dict[str, Any]] = []
    for ctx in contexts:
        # Skip empty contexts (should not happen but defensive)
        if not ctx.get("fund") and not ctx.get("company"):
            continue
        ledger = crud.get_general_ledger(
            db,
            fund=ctx.get("fund"),
            company=ctx.get("company"),
            posting_state="posted",
            page_size=1000,
        )
        manual_debits, manual_credits, line_count = _manual_totals(db, ctx.get("fund"), ctx.get("company"))
        ledger_debits = _to_decimal(ledger.get("total_debits"))
        ledger_credits = _to_decimal(ledger.get("total_credits"))
        if ledger_debits != manual_debits or ledger_credits != manual_credits:
            mismatches.append(
                {
                    "context": ctx,
                    "expected": {
                        "debits": f"{manual_debits:.2f}",
                        "credits": f"{manual_credits:.2f}",
                    },
                    "actual": {
                        "debits": f"{ledger_debits:.2f}",
                        "credits": f"{ledger_credits:.2f}",
                    },
                    "lines_evaluated": line_count,
                }
            )

    if contexts and not mismatches:
        details = "General ledger API totals match manual posted-line aggregates for all entity contexts."
        passed = True
    elif not contexts:
        details = "No funds or companies available to validate. Add journal entries before running this check."
        passed = True
    else:
        details = "General ledger totals do not match manual calculations for one or more contexts."
        passed = False

    return CheckResult(
        "ledger_regression",
        passed,
        details,
        {
            "contexts_checked": len(contexts),
            "mismatches": mismatches,
        },
    )


def check_seed_data(db: Session) -> CheckResult:
    counts = {
        "accounts": db.query(models.Account).count(),
        "transactions": db.query(models.Transaction).count(),
        "journal_entries": db.query(models.JournalEntry).count(),
        "posted_entries": db.query(models.JournalEntry).filter(models.JournalEntry.posted == True).count(),  # noqa: E712
    }
    required_account_codes = {"1010", "1020", "2010", "3010", "5010"}
    present_codes = {code for (code,) in db.query(models.Account.code).filter(models.Account.code.in_(required_account_codes)).all()}
    missing_codes = sorted(required_account_codes - present_codes)

    thresholds_met = (
        counts["accounts"] >= 11
        and counts["transactions"] >= 4
        and counts["journal_entries"] >= 3
        and counts["posted_entries"] >= 1
        and not missing_codes
    )

    if thresholds_met:
        details = "Seed data looks healthy (core accounts, transactions, and posted entries present)."
    else:
        details = "Seed data is missing required baseline records."

    metrics = counts | {"missing_account_codes": missing_codes}
    return CheckResult("seed_data", thresholds_met, details, metrics)


def run_all_checks() -> list[CheckResult]:
    db = SessionLocal()
    try:
        return [
            check_trial_balance(db),
            check_general_ledger_regression(db),
            check_seed_data(db),
        ]
    finally:
        db.close()


def print_report(results: list[CheckResult]) -> None:
    for result in results:
        status = "PASS" if result.passed else "FAIL"
        print(f"[{status}] {result.name} - {result.details}")
        for key, value in result.metrics.items():
            print(f"  • {key}: {value}")
        print()


if __name__ == "__main__":
    check_results = run_all_checks()
    print_report(check_results)
    if not all(res.passed for res in check_results):
        raise SystemExit(1)