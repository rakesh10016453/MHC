# =============================================================================
# Tests Controller
# =============================================================================
from __future__ import annotations

from app.config.database import query_his
from app.queries.his_queries import MHC_HIS_QUERY, MHC_HIS_QUERY_BY_LOCATION, mhc_his_params
from app.conditions import his_conditions as hc


async def get_test_drilldown(
    uhid: str | None, start_date: str | None, end_date: str | None,
    location_id: int | str | None = None,
):
    from datetime import date as dt_date
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY_BY_LOCATION, mhc_his_params(start_date, end_date, location_id))
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    his_rows = [r for r in his_rows if hc.date_filter(r.get("BillDateTime"), sd, ed)]

    if uhid:
        his_rows = [r for r in his_rows if r.get("UHID") == uhid]

    # Group by BillNo
    bill_groups: dict[str, list[dict]] = {}
    for r in his_rows:
        bill_groups.setdefault(r.get("BillNo", ""), []).append(r)

    result = []
    for bn, rows in bill_groups.items():
        first = rows[0]
        tests = []
        for r in rows:
            tat_sec = hc.lab_tat_seconds(
                r.get("VerifiedDatetime"), r.get("OrderDateTime"),
                r.get("ServiceName"), r.get("AckwDatetime"), r.get("Arrival_Time"),
            )
            sc_disp = hc.sample_collection_dispatch_time(r.get("Arrival_Time"), r.get("DispatchDateTime"))
            disp_ack = hc.sample_dispatch_sample_acknowledge(
                r.get("ServiceName"), r.get("AckwDatetime"), r.get("DispatchDateTime"),
            )
            ack_report = hc.sample_acknowledge_report_saved(r.get("AckwDatetime"), r.get("TestDoneDateTime"))
            report_ver = hc.report_saved_report_verified(
                r.get("ServiceName"), r.get("AckwDatetime"),
                r.get("VerifiedDatetime"), r.get("TestDoneDateTime"),
            )
            service_name = r.get("ServiceName") or hc.services(r.get("TestName"))
            tests.append({
                "testName": r.get("TestName", ""),
                "serviceType": service_name,
                "resultStatus": hc.result_status(r.get("AckwDatetime"), r.get("VerifiedDatetime")),
                "tat": hc.format_time(tat_sec),
                "arrivalTime": hc.sample_collection_tf(r.get("Arrival_Time")),
                "sampleDispatch": hc.format_time(sc_disp),
                "sampleAck": hc.format_time(disp_ack),
                "reportSaved": hc.format_time(ack_report),
                "resultAuth": hc.format_time(report_ver),
            })
        result.append({
            "billNo": bn,
            "uhid": first.get("UHID", ""),
            "name": first.get("PatientName", ""),
            "gender": first.get("Gender", ""),
            "age": first.get("Age", 0),
            "packageName": first.get("PackageName", ""),
            "tests": tests,
        })
    return result


async def get_test_drilldown_by_test(
    test_name: str | None, start_date: str | None, end_date: str | None,
):
    from datetime import date as dt_date
    if not start_date or not end_date:
        start_date = end_date = dt_date.today().isoformat()
    his_rows = await query_his(MHC_HIS_QUERY, (start_date, end_date, start_date, end_date))
    sd = dt_date.fromisoformat(start_date)
    ed = dt_date.fromisoformat(end_date)
    his_rows = [r for r in his_rows if hc.date_filter(r.get("BillDateTime"), sd, ed)]

    if test_name:
        his_rows = [r for r in his_rows if r.get("TestName") == test_name]

    result = []
    for r in his_rows:
        tat_sec = hc.lab_tat_seconds(
            r.get("VerifiedDatetime"), r.get("OrderDateTime"),
            r.get("ServiceName"), r.get("AckwDatetime"), r.get("Arrival_Time"),
        )
        sc_disp = hc.sample_collection_dispatch_time(r.get("Arrival_Time"), r.get("DispatchDateTime"))
        disp_ack = hc.sample_dispatch_sample_acknowledge(
            r.get("ServiceName"), r.get("AckwDatetime"), r.get("DispatchDateTime"),
        )
        ack_report = hc.sample_acknowledge_report_saved(r.get("AckwDatetime"), r.get("TestDoneDateTime"))
        report_ver = hc.report_saved_report_verified(
            r.get("ServiceName"), r.get("AckwDatetime"),
            r.get("VerifiedDatetime"), r.get("TestDoneDateTime"),
        )
        result.append({
            "uhid": r.get("UHID", ""),
            "name": r.get("PatientName", ""),
            "gender": r.get("Gender", ""),
            "age": r.get("Age", 0),
            "packageName": r.get("PackageName", ""),
            "testName": r.get("TestName", ""),
            "resultStatus": hc.result_status(r.get("AckwDatetime"), r.get("VerifiedDatetime")),
            "tat": hc.format_time(tat_sec),
            "arrivalTime": hc.sample_collection_tf(r.get("Arrival_Time")),
            "sampleDispatch": hc.format_time(sc_disp),
            "sampleAck": hc.format_time(disp_ack),
            "reportSaved": hc.format_time(ack_report),
            "resultAuth": hc.format_time(report_ver),
        })
    return result
