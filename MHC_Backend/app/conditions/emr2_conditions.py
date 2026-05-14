# =============================================================================
# EMR2 Conditions – Uploaded document classification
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


# ── Document Type ─────────────────────────────────────────────────────────────

def document_type(upload_document: str | None) -> str:
    if upload_document is None:
        return "Other"
    doc = upload_document.upper()
    if "BMD" in doc:
        return "BMD"
    if "ECG" in doc:
        return "ECG"
    if "PFT" in doc:
        return "PFT"
    if "TMT" in doc:
        return "TMT"
    return "Other"


# ── Document uploaded flag (for rad-conducted merge) ──────────────────────────

def document_uploaded(modified_dttm: Any) -> bool:
    return modified_dttm is not None
