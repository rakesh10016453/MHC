from datetime import date as dt_date, timedelta

from app.conditions import his_conditions as hc


def chart_date_range(
    start_date: str | None = None,
    end_date: str | None = None,
    period: str | None = None,
) -> tuple[str, str]:
    bucket = (period or "day").lower()
    if bucket not in {"day", "month", "year"}:
        bucket = "day"

    anchor = dt_date.today()
    if end_date:
        try:
            anchor = dt_date.fromisoformat(end_date)
        except ValueError:
            anchor = dt_date.today()
    elif start_date:
        try:
            anchor = dt_date.fromisoformat(start_date)
        except ValueError:
            anchor = dt_date.today()

    today = dt_date.today()
    if anchor > today:
        anchor = today

    if bucket == "year":
        return f"{anchor.year:04d}-01-01", anchor.isoformat()

    if bucket == "month":
        return f"{anchor.year:04d}-01-01", anchor.isoformat()

    start = anchor - timedelta(days=6)
    return start.isoformat(), anchor.isoformat()


def _day_label(value: dt_date) -> str:
    return f"{value.strftime('%a')} {value.strftime('%b')} {value.day}"


def _month_label(month: int) -> str:
    return dt_date(2000, month, 1).strftime("%b")


def daywise_counts(
    rows: list[dict],
    period: str | None = None,
    package_name: str | list[str] | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> list[dict]:
    bucket = (period or "day").lower()
    if bucket not in {"day", "month", "year"}:
        bucket = "day"

    if isinstance(package_name, str):
        selected_packages = [package_name]
    else:
        selected_packages = package_name or []

    empty_selection = any(
        name and name.strip().lower() == "__none__"
        for name in selected_packages
    )
    selected = {
        name.strip()
        for name in selected_packages
        if name and name.strip().lower() not in {"all", "select all", "__none__"}
    }
    if empty_selection:
        rows = []
    elif selected:
        rows = [row for row in rows if (row.get("PackageName") or "Unknown") in selected]

    sd, ed = chart_date_range(start_date, end_date, bucket)
    start = dt_date.fromisoformat(sd)
    end = dt_date.fromisoformat(ed)

    if bucket == "year":
        groups = {month: 0 for month in range(1, end.month + 1)}
        for row in rows:
            bill_date = hc._to_date(row.get("BillDateTime"))
            if bill_date and start <= bill_date <= end:
                groups[bill_date.month] += 1
        return [{"date": _month_label(month), "count": count} for month, count in groups.items()]

    if bucket == "month":
        groups: dict[tuple[int, int], int] = {}
        for month in range(1, end.month + 1):
            last_week = min(((end.day - 1) // 7) + 1, 4) if month == end.month else 4
            for week in range(1, last_week + 1):
                groups[(month, week)] = 0

        for row in rows:
            bill_date = hc._to_date(row.get("BillDateTime"))
            if bill_date and start <= bill_date <= end:
                week = min(((bill_date.day - 1) // 7) + 1, 4)
                groups[(bill_date.month, week)] = groups.get((bill_date.month, week), 0) + 1
        return [
            {"date": f"{_month_label(month)} W{week}", "count": count}
            for (month, week), count in groups.items()
        ]

    groups: dict[dt_date, int] = {}
    day = start
    while day <= end:
        groups[day] = 0
        day += timedelta(days=1)

    for row in rows:
        bill_date = hc._to_date(row.get("BillDateTime"))
        if bill_date and start <= bill_date <= end:
            groups[bill_date] = groups.get(bill_date, 0) + 1

    return [{"date": _day_label(day), "count": count} for day, count in sorted(groups.items())]
