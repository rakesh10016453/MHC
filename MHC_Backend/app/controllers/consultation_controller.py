# =============================================================================
# Consultation Controller
# =============================================================================
from __future__ import annotations

from app.config.database import query_his, query_emr
from app.queries.his_queries import MHC_HIS_QUERY
from app.queries.consultation_queries import CONSULTATION_BILLING_QUERY
from app.queries.emr1_queries import EMR1_QUERY
from app.conditions import his_conditions as hc


async def get_consultations(
    uhid: str | None, start_date: str | None, end_date: str | None,
):
    from datetime import date as dt_date
    days = 30
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    # Primary data from main HIS query (has patient/billing/package info)
    his_rows = await query_his(MHC_HIS_QUERY, (start_date, end_date, start_date, end_date))
    emr_rows = await query_emr(EMR1_QUERY, days)
    # Doctor/speciality info from consultation billing query
    consult_rows = await query_his(CONSULTATION_BILLING_QUERY, (days,))

    # Build doctor lookup by UHID + visit date
    doctor_lookup: dict[str, dict] = {}
    for c in consult_rows:
        c_uhid = c.get("uhid", "")
        doctor_lookup[c_uhid] = {
            "doctorName": c.get("Doctor Name", ""),
            "speciality": c.get("SPECIALITY", ""),
        }

    # Date already filtered at SQL level; apply Python-side safety filter
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    his_rows = [r for r in his_rows if hc.date_filter(r.get("BillDateTime"), sd, ed)]

    if uhid:
        his_rows = [r for r in his_rows if r.get("UHID") == uhid]

    # Build EMR lookup by Visit_id (used in EMR) → maps to patient
    emr_lookup: dict[str, dict] = {}
    for e in emr_rows:
        vid = str(e.get("Visit_id", ""))
        if vid:
            emr_lookup[vid] = e
        pid = str(e.get("Patient_id", ""))
        if pid:
            emr_lookup[pid] = e

    # Deduplicate by UHID+PackageName (one row per patient per package)
    seen: set[str] = set()
    result = []
    for r in his_rows:
        r_uhid = r.get("UHID", "")
        pkg = r.get("PackageName", "")
        key = f"{r_uhid}_{pkg}"
        if key in seen:
            continue
        seen.add(key)

        # Look up EMR data
        emr = emr_lookup.get(r_uhid, {})

        # Look up doctor info
        doc = doctor_lookup.get(r_uhid, {})

        result.append({
            "uhid": r_uhid,
            "name": r.get("PatientName", ""),
            "packageName": pkg,
            "billingDate": hc.billing_date_display(r.get("BillDateTime")),
            "doctorName": doc.get("doctorName", ""),
            "speciality": doc.get("speciality", ""),
            "arrivalMarking": emr.get("Arrival_marking"),
            "formSubmission": emr.get("Form_submission_date"),
            "status": "Completed" if emr.get("Form_submission_date") else "Pending",
        })
    return result
