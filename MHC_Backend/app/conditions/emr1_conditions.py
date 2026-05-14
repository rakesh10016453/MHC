# =============================================================================
# EMR1 Conditions – Arrival & Form Submission derived fields
# =============================================================================
from __future__ import annotations

from datetime import datetime
from typing import Any


def _to_datetime(val: Any) -> datetime | None:
    if val is None:
        return None
    if isinstance(val, datetime):
        return val
    return datetime.fromisoformat(str(val))


# ── Arrival Status ────────────────────────────────────────────────────────────

def arrival_status(arrival_marking: Any) -> str:
    """Has the patient arrived (has Arrival_marking timestamp)?"""
    return "Arrived" if arrival_marking is not None else "Not Arrived"


# ── Form Submitted ───────────────────────────────────────────────────────────

def form_submitted(form_submission_date: Any) -> str:
    return "Submitted" if form_submission_date is not None else "Pending"


# ── Consultation Status ──────────────────────────────────────────────────────

def consultation_status(arrival_marking: Any, form_submission_date: Any) -> str:
    if arrival_marking is not None and form_submission_date is not None:
        return "Completed"
    if arrival_marking is not None:
        return "Arrived - Pending Form"
    return "Not Started"


# ── EMR Patient Match Key ────────────────────────────────────────────────────

def emr_patient_key(patient_id: str | int, visit_id: str | int | None) -> str:
    return f"{patient_id}_{visit_id or ''}"
