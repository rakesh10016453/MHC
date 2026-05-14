# =============================================================================
# Patients Controller
# =============================================================================
from __future__ import annotations

from app.config.database import query_his, query_emr
from app.queries.his_queries import MHC_HIS_QUERY, MHC_HIS_QUERY_BY_LOCATION, mhc_his_params
from app.queries.emr1_queries import EMR1_QUERY_BY_FACILITY, emr_facility_id_for_mhc_location
from app.conditions import his_conditions as hc


def _tat_sort_key(row: dict) -> int:
    tat_seconds = row.get("_tatSeconds")
    return tat_seconds if isinstance(tat_seconds, int) else -1


async def get_patient_drilldown(
    start_date: str | None, end_date: str | None,
    uhid: str | None, pkg_type: str | None,
    location_id: int | str | None = None,
):
    from datetime import date as dt_date
    days = 30
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY_BY_LOCATION, mhc_his_params(start_date, end_date, location_id))
    emr_rows = await query_emr(EMR1_QUERY_BY_FACILITY, days, emr_facility_id_for_mhc_location(location_id))
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    his_rows = [r for r in his_rows if hc.date_filter(r.get("BillDateTime"), sd, ed)]

    if uhid:
        his_rows = [r for r in his_rows if r.get("UHID") == uhid]

    # Build EMR lookup
    emr_lookup: dict[str, dict] = {}
    for e in emr_rows:
        pid = str(e.get("Patient_id", ""))
        emr_lookup[pid] = e

    # Group by BillNo
    bill_groups: dict[str, list[dict]] = {}
    for r in his_rows:
        bill_groups.setdefault(r.get("BillNo", ""), []).append(r)

    lab_counts = hc.lab_count(his_rows)
    lab_conducted = hc.lab_test_conducted(his_rows)
    rad_counts = hc.rad_count(his_rows)
    rad_conducted = hc.rad_test_conducted(his_rows)
    op_consulted = hc.op_consulted(his_rows)
    op_cnt = hc.op_count(his_rows)

    result = []
    seen_bills: set[str] = set()
    for bn, rows in bill_groups.items():
        if bn in seen_bills:
            continue
        seen_bills.add(bn)
        first = rows[0]
        u = first.get("UHID", "")
        lc = lab_counts.get(bn, 0)
        lt = lab_conducted.get(bn, 0)
        rc = rad_counts.get(bn, 0)
        rt = rad_conducted.get(bn, 0)
        oc = op_consulted.get(bn, 0)
        ocnt = op_cnt.get(bn, 0)

        # TAT
        bf = hc.billing_form_submission(first.get("BillDateTime"))

        result.append({
            "billNo": bn,
            "uhid": u,
            "name": first.get("PatientName", ""),
            "gender": first.get("Gender", ""),
            "age": first.get("Age", 0),
            "packageName": first.get("PackageName", ""),
            "billingDate": hc.billing_date_display(first.get("BillDateTime")),
            "tat": hc.format_time(bf),
            "_tatSeconds": bf,
            "lab": f"{lt}/{lc}",
            "radiology": f"{rt}/{rc}",
            "consultation": f"{oc}/{ocnt}",
        })
    result.sort(key=_tat_sort_key, reverse=True)
    for row in result:
        row.pop("_tatSeconds", None)
    return result


async def get_vip_patients(start_date: str | None = None, end_date: str | None = None):
    from datetime import date as dt_date
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY, (start_date, end_date, start_date, end_date))
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    vip_rows = [r for r in his_rows if r.get("VIP") and hc.date_filter(r.get("BillDateTime"), sd, ed)]
    # Reuse drilldown logic for VIP
    bill_groups: dict[str, list[dict]] = {}
    for r in vip_rows:
        bill_groups.setdefault(r.get("BillNo", ""), []).append(r)

    result = []
    for bn, rows in bill_groups.items():
        first = rows[0]
        result.append({
            "billNo": bn,
            "uhid": first.get("UHID", ""),
            "name": first.get("PatientName", ""),
            "gender": first.get("Gender", ""),
            "age": first.get("Age", 0),
            "packageName": first.get("PackageName", ""),
            "billingDate": hc.billing_date_display(first.get("BillDateTime")),
        })
    return result
