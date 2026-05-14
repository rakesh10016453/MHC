# =============================================================================
# Executive Controller
# =============================================================================
from __future__ import annotations
import asyncio
from datetime import date as dt_date

from app.config.database import query_his, query_emr
from app.queries.his_queries import (
    MHC_DAYWISE_PACKAGE_QUERY_BY_LOCATION,
    MHC_HIS_QUERY_BY_LOCATION,
    mhc_daywise_params,
    mhc_his_params,
)
from app.queries.emr1_queries import EMR1_QUERY_BY_FACILITY, EMR1_QUERY_DATE_RANGE_BY_FACILITY, emr_facility_id_for_mhc_location
from app.conditions import his_conditions as hc
from app.controllers.daywise_utils import chart_date_range, daywise_counts

# Executive package IDs
EXEC_PKG_IDS = {34891, 35126, 34893, 34896}


def _filter_executive(rows: list[dict]) -> list[dict]:
    return [r for r in rows if r.get("pkg_id") in EXEC_PKG_IDS]


def _get_date_range(start_date: str | None, end_date: str | None) -> tuple[str, str]:
    if not start_date or not end_date:
        today = dt_date.today().isoformat()
        return today, today
    return start_date, end_date


async def get_executive_summary(start_date: str | None = None, end_date: str | None = None, location_id: int | str | None = None):
    sd, ed = _get_date_range(start_date, end_date)
    his_rows_all, emr_rows = await asyncio.gather(
        query_his(MHC_HIS_QUERY_BY_LOCATION, mhc_his_params(sd, ed, location_id)),
        query_emr(EMR1_QUERY_DATE_RANGE_BY_FACILITY, sd, ed, emr_facility_id_for_mhc_location(location_id)),
    )
    his_rows = _filter_executive(his_rows_all)

    vip = hc.vip_count(his_rows)
    lab_counts = hc.lab_count(his_rows)
    lab_conducted = hc.lab_test_conducted(his_rows)
    rad_counts = hc.rad_count(his_rows)
    rad_conducted = hc.rad_test_conducted(his_rows)

    # All counts by distinct BillNo so ALL = EXE + NEX for every field
    bill_reg: dict[str, str] = {}
    for r in his_rows:
        bn = r.get("BillNo")
        if bn and bn not in bill_reg:
            bill_reg[bn] = hc.reg_type_mhc(r.get("RegistrationDate"), r.get("BillDateTime"))
    total_packages = len(bill_reg)
    reg_old = sum(1 for v in bill_reg.values() if v == "Old Reg")
    reg_new = sum(1 for v in bill_reg.values() if v == "New Reg")
    total_patients = total_packages  # registration = packages (bill = one package visit)

    comp_pkg = hc.mhc_comp_pkg(his_rows)
    completed = sum(1 for v in comp_pkg.values() if v == "Completed")
    pending = sum(1 for v in comp_pkg.values() if v == "Pending")

    arrived = sum(1 for r in emr_rows if r.get("Arrival_marking") is not None)
    form_sub = sum(1 for r in emr_rows if r.get("Form_submission_date") is not None)

    return {
        "totalPackage": total_packages,
        "vip": vip,
        "totalRegistration": total_patients,
        "oldRegistration": reg_old,
        "newRegistration": reg_new,
        "lab": {
            "totalTest": sum(lab_counts.values()),
            "samplesCollected": sum(1 for r in his_rows if r.get("Arrival_Time") is not None and r.get("ServiceName") == "Laboratory Services"),
            "samplesACK": sum(1 for r in his_rows if r.get("AckwDatetime") is not None and r.get("ServiceName") == "Laboratory Services"),
            "resultVerified": sum(1 for r in his_rows if r.get("VerifiedDatetime") is not None and r.get("ServiceName") == "Laboratory Services"),
        },
        "rad": {
            "totalTest": sum(rad_counts.values()),
            "samplesCollected": sum(1 for r in his_rows if r.get("Arrival_Time") is not None and r.get("ServiceName") in ("Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic")),
            "samplesACK": sum(1 for r in his_rows if r.get("AckwDatetime") is not None and r.get("ServiceName") in ("Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic")),
            "resultVerified": sum(1 for r in his_rows if r.get("VerifiedDatetime") is not None and r.get("ServiceName") in ("Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic")),
        },
        "consultation": {
            "arrivalMarking": arrived,
            "formSubmission": form_sub,
        },
        "packageStatus": {
            "completed": completed,
            "pending": pending,
        },
        "oldVsNew": {
            "old": reg_old,
            "new": reg_new,
        },
    }


async def get_executive_package_count(start_date: str | None = None, end_date: str | None = None, location_id: int | str | None = None):
    sd, ed = _get_date_range(start_date, end_date)
    his_rows = _filter_executive(await query_his(MHC_HIS_QUERY_BY_LOCATION, mhc_his_params(sd, ed, location_id)))

    pkg_groups: dict[str, list[dict]] = {}
    for r in his_rows:
        pn = r.get("PackageName") or "Unknown"
        pkg_groups.setdefault(pn, []).append(r)

    result = []
    for name, rows in pkg_groups.items():
        avg_val = hc.billing_date_current_date_new_avg(rows)
        result.append({
            "name": name,
            "count": len({r.get("BillNo") for r in rows if r.get("BillNo")}),
            "avgTime": hc.format_time(avg_val),
        })
    return sorted(result, key=lambda x: x["count"], reverse=True)


async def get_executive_test_count(start_date: str | None = None, end_date: str | None = None, service: str | None = None, location_id: int | str | None = None):
    sd, ed = _get_date_range(start_date, end_date)
    his_rows = _filter_executive(await query_his(MHC_HIS_QUERY_BY_LOCATION, mhc_his_params(sd, ed, location_id)))
    if service:
        his_rows = [r for r in his_rows if r.get("ServiceName") == service]

    test_groups: dict[str, list[dict]] = {}
    for r in his_rows:
        tn = r.get("TestName") or "Unknown"
        test_groups.setdefault(tn, []).append(r)

    result = []
    for name, rows in test_groups.items():
        avg_secs = []
        for r in rows:
            s = hc.lab_tat_seconds(
                r.get("VerifiedDatetime"), r.get("OrderDateTime"),
                r.get("ServiceName"), r.get("AckwDatetime"), r.get("Arrival_Time"),
            )
            if s is not None:
                avg_secs.append(s)
        avg_val = int(sum(avg_secs) / len(avg_secs)) if avg_secs else None
        result.append({
            "name": name,
            "count": len(rows),
            "avgTime": hc.format_time(avg_val),
        })
    return sorted(result, key=lambda x: x["count"], reverse=True)


async def get_executive_daywise_count(
    start_date: str | None = None,
    end_date: str | None = None,
    period: str | None = None,
    package_name: str | list[str] | None = None,
    location_id: int | str | None = None,
):
    sd, ed = chart_date_range(start_date, end_date, period)
    his_rows = _filter_executive(await query_his(MHC_DAYWISE_PACKAGE_QUERY_BY_LOCATION, mhc_daywise_params(sd, ed, location_id)))
    return daywise_counts(his_rows, period, package_name, sd, ed)
