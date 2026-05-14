# =============================================================================
# Lab Controller
# =============================================================================
from __future__ import annotations

from app.config.database import query_his, query_emr
from app.queries.his_queries import MHC_HIS_QUERY
from app.queries.emr1_queries import EMR1_QUERY
from app.conditions import his_conditions as hc


async def get_lab_dashboard(
    uhid: str | None, start_date: str | None, end_date: str | None,
):
    from datetime import date as dt_date
    days = 30
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY, (start_date, end_date, start_date, end_date))
    emr_rows = await query_emr(EMR1_QUERY, days)
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    his_rows = [r for r in his_rows if hc.date_filter(r.get("BillDateTime"), sd, ed)]

    if uhid:
        his_rows = [r for r in his_rows if r.get("UHID") == uhid]

    lab_rows = [r for r in his_rows if r.get("ServiceName") == "Laboratory Services"]
    rad_rows = [r for r in his_rows if r.get("ServiceName") in (
        "Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic",
    )]
    consult_rows = [r for r in his_rows if r.get("ServiceName") == "OP Consultations"]

    def build_lab_item(r: dict) -> dict:
        tat_sec = hc.lab_tat_seconds(
            r.get("VerifiedDatetime"), r.get("OrderDateTime"),
            r.get("ServiceName"), r.get("AckwDatetime"), r.get("Arrival_Time"),
        )
        return {
            "testName": r.get("TestName", ""),
            "resultStatus": hc.result_status(r.get("AckwDatetime"), r.get("VerifiedDatetime")),
            "tat": hc.format_time(tat_sec),
            "sampleCollection": hc.sample_collection_tf(r.get("Arrival_Time")),
            "sampleDispatch": hc.dispatch_tf(r.get("DispatchDateTime"), r.get("Arrival_Time")),
            "sampleAck": hc.sample_ack_tf(r.get("AckwDatetime"), r.get("DispatchDateTime")),
            "reportSaved": hc.report_tf(r.get("TestDoneDateTime"), r.get("VerifiedDatetime"), r.get("AckwDatetime")),
            "resultAuth": hc.verified_tf(r.get("VerifiedDatetime"), r.get("TestDoneDateTime"), r.get("AckwDatetime")),
        }

    return {
        "lab": [build_lab_item(r) for r in lab_rows],
        "radiology": [build_lab_item(r) for r in rad_rows],
        "consultation": [build_lab_item(r) for r in consult_rows],
    }


async def get_vip_lab(start_date: str | None = None, end_date: str | None = None):
    from datetime import date as dt_date
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY, (start_date, end_date, start_date, end_date))
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    vip_rows = [r for r in his_rows if r.get("VIP") and hc.date_filter(r.get("BillDateTime"), sd, ed)]
    lab_rows = [r for r in vip_rows if r.get("ServiceName") == "Laboratory Services"]
    return [
        {
            "testName": r.get("TestName", ""),
            "resultStatus": hc.result_status(r.get("AckwDatetime"), r.get("VerifiedDatetime")),
        }
        for r in lab_rows
    ]
