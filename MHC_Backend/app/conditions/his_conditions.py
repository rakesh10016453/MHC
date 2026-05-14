# =============================================================================
# MHC HIS - Conditions & Calculated Fields
# Ported from Tableau calculated fields
# =============================================================================
from __future__ import annotations

from datetime import datetime, date, timedelta
from typing import Any


# ── Benchmark Constants (in seconds) ─────────────────────────────────────────
BM_10_MIN = 600
BM_15_MIN = 900
BM_20_MIN = 1200
BM_30_MIN = 1800
BM_40_MIN = 2400
BM_4_HR = 14400
BM_6_HR = 21600


# ── Time / Formatting Helpers ────────────────────────────────────────────────

def format_time(seconds: int | float | None) -> str:
    """Format seconds into 'HH:MM' or 'Xd XXh' for values > 4 days."""
    if seconds is None:
        return ""
    s = abs(int(seconds))
    if s > 345600:
        days = s // 86400
        hours = str((s % 86400) // 3600).zfill(2)
        return f"{days}d {hours}h"
    hh = str(s // 3600).zfill(2)
    mm = str((s % 3600) // 60).zfill(2)
    return f"{hh}:{mm}"


def _datediff_seconds(dt1: Any, dt2: Any) -> int | None:
    """Return seconds between two datetimes (dt2 - dt1). None if either is None."""
    if dt1 is None or dt2 is None:
        return None
    if not isinstance(dt1, datetime):
        dt1 = datetime.fromisoformat(str(dt1))
    if not isinstance(dt2, datetime):
        dt2 = datetime.fromisoformat(str(dt2))
    return int((dt2 - dt1).total_seconds())


def _to_date(val: Any) -> date | None:
    if val is None:
        return None
    if isinstance(val, datetime):
        return val.date()
    if isinstance(val, date):
        return val
    return datetime.fromisoformat(str(val)).date()


def _to_datetime(val: Any) -> datetime | None:
    if val is None:
        return None
    if isinstance(val, datetime):
        return val
    return datetime.fromisoformat(str(val))


# ── 4 Hr / 6 Hr TAT BM Time Formats ─────────────────────────────────────────

def four_hr_tat_bm_time_format() -> str:
    return format_time(BM_4_HR)


def six_hr_tat_bm_time_format() -> str:
    return format_time(BM_6_HR)


# ── Row-level Calculated Fields ──────────────────────────────────────────────

def calculation2(bill_dt: Any, arrival_marking: Any) -> str:
    """IF BillDateTime > Arrival_marking THEN 'True' ELSE 'False'"""
    b = _to_datetime(bill_dt)
    a = _to_datetime(arrival_marking)
    if b and a and b > a:
        return "True"
    return "False"


def datewise() -> str:
    """DATETRUNC('day', TODAY())"""
    return date.today().isoformat()


def package_result(test_name: str | None, form_submission_date: Any) -> str:
    """Package Result – Completed if Internal Medicine/Dietetics + form submitted."""
    if test_name in ("Internal Medicine", "Dietetics") and form_submission_date is not None:
        return "Completed"
    return "Pending"


def pending_package(verified_dt: Any, form_sub_dt: Any, bill_no: str) -> str | None:
    """IF VerifiedDatetime IS NULL AND Form_submission_date IS NULL THEN BillNo"""
    if verified_dt is None and form_sub_dt is None:
        return bill_no
    return None


def pending_package_copy(
    lab_test_conducted: int, lab_count: int,
    form_sub_dt: Any, bill_no: str,
) -> str | None:
    """IF Lab Test Conducted = Lab Count AND Form_submission_date IS NULL"""
    if lab_test_conducted == lab_count and form_sub_dt is None:
        return bill_no
    return None


def sample_ack_arrival_time(ackw_dt: Any, arrival_marking: Any) -> int | None:
    """DATEDIFF('second', AckwDatetime, Arrival_marking)"""
    return _datediff_seconds(ackw_dt, arrival_marking)


def sample_ack_arrival_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── 01Cal ─────────────────────────────────────────────────────────────────────

def cal_01(service_name: str | None, test_name: str | None) -> str:
    if service_name == "Laboratory Services":
        return f"{test_name} - Lab TAT"
    elif service_name == "Radiology Services":
        return f"{test_name} - Rad TAT"
    elif service_name == "Cardiology Diagnostics":
        return f"{test_name} - Cardiology TAT"
    elif service_name == "Pulmonology Diagnostic":
        return f"{test_name} - Plum TAT"
    elif service_name == "OP Consultations":
        return f"{test_name} - Op Cons TAT"
    return "Other"


# ── 4 Hr 30 Min T/F ──────────────────────────────────────────────────────────

def four_hr_30_min_tf(arrival_time: Any, order_dt: Any) -> str:
    """IF Arrival_Time not null AND now-order <= 4Hr BM THEN ''"""
    if arrival_time is not None:
        diff = _datediff_seconds(_to_datetime(order_dt), datetime.now())
        if diff is not None and diff <= BM_4_HR:
            return ""
    return ""


# ── Acknowledge - Verified ────────────────────────────────────────────────────

def acknowledge_verified(ackw_dt: Any, verified_dt: Any) -> int | None:
    """DATEDIFF('second', AckwDatetime, VerifiedDatetime)"""
    return _datediff_seconds(ackw_dt, verified_dt)


def acknowledge_verified_time_format(ackw_dt: Any, verified_dt: Any) -> str:
    return format_time(acknowledge_verified(ackw_dt, verified_dt))


# ── Billing Date ──────────────────────────────────────────────────────────────

def billing_date_display(bill_dt: Any) -> str:
    """Date + HH:MM"""
    dt = _to_datetime(bill_dt)
    if dt is None:
        return ""
    return f"{dt.date()}\n{str(dt.hour).zfill(2)}:{str(dt.minute).zfill(2)}"


# ── BillDate-ResultDate ──────────────────────────────────────────────────────

def bill_date_result_date(bill_dt: Any, result_dt: Any) -> int | None:
    return _datediff_seconds(bill_dt, result_dt)


def billing_date_result_date_time_format(seconds: int | None) -> str:
    """HH:MM from seconds"""
    if seconds is None:
        return ""
    s = abs(int(seconds))
    hh = str((s % 86400) // 3600).zfill(2)
    mm = str((s % 3600) // 60).zfill(2)
    return f"{hh}:{mm}"


def cal_full(seconds: int | None) -> str:
    """Days hours minutes seconds string"""
    if seconds is None:
        return ""
    s = abs(int(seconds))
    d = s // 86400
    h = (s % 86400) // 3600
    m = (s % 3600) // 60
    sec = s % 60
    return f"{d} days {h} hours {m} minutes {sec}seconds"


# ── Calculation1 (Dynamic Date grouping) ─────────────────────────────────────

def calculation1(dynamic_date: str, bill_dt: Any) -> str:
    dt = _to_datetime(bill_dt)
    if dt is None:
        return ""
    if dynamic_date == "Day":
        return dt.date().isoformat()
    elif dynamic_date == "Week":
        start = dt - timedelta(days=dt.weekday())
        return start.date().isoformat()
    elif dynamic_date == "Month":
        return dt.replace(day=1).date().isoformat()
    return dt.date().isoformat()


# ── Calculation4 ──────────────────────────────────────────────────────────────

def calculation4(total_lab_count_copy: float) -> str:
    """IF total_lab_count_copy = 1 THEN 'Completed' ELSE 'In-Process'"""
    return "Completed" if total_lab_count_copy == 1 else "In-Process"


# ── Cardiology / Plum / Rad / OP Cons TAT ────────────────────────────────────

def cardiology_tat(ackw_dt: Any, verified_dt: Any) -> str:
    ack_ver = acknowledge_verified_time_format(ackw_dt, verified_dt)
    return ack_ver if ack_ver else ""


plum_tat = cardiology_tat
rad_tat = cardiology_tat
op_cons_tat = cardiology_tat


# ── Category ──────────────────────────────────────────────────────────────────

def category(service_name: str | None) -> str:
    if service_name in (
        "Laboratory Services", "Radiology Services",
        "Cardiology Diagnostics", "OP Consultations",
    ):
        return "TestName"
    return "Other Services"


# ── Comp_Package_NonExe ───────────────────────────────────────────────────────

def comp_package_non_exe(lab_test_conducted: int, lab_count: int) -> str:
    return "Completed" if lab_test_conducted == lab_count else "Pending"


# ── Completed Package (FIXED BillNo) ─────────────────────────────────────────

def completed_package(rows: list[dict]) -> dict[str, str]:
    """Returns {bill_no: 'completed'|'pending'} grouped by BillNo."""
    groups: dict[str, list[dict]] = {}
    for r in rows:
        groups.setdefault(r.get("BillNo", ""), []).append(r)
    result = {}
    for bn, g in groups.items():
        has_verified = any(r.get("VerifiedDatetime") is not None for r in g)
        has_form = any(r.get("Form_submission_date") is not None for r in g)
        result[bn] = "completed" if has_verified and has_form else "pending"
    return result


# ── Date Filter ───────────────────────────────────────────────────────────────

def date_filter(bill_dt: Any, start_date: date, end_date: date) -> bool:
    d = _to_date(bill_dt)
    if d is None:
        return False
    return start_date <= d <= end_date


# ── Dispatch T/F ──────────────────────────────────────────────────────────────

def dispatch_tf(dispatch_dt: Any, arrival_time: Any) -> str:
    if dispatch_dt is None:
        return "white"
    disp = _to_datetime(dispatch_dt)
    now = datetime.now()
    arr = _to_datetime(arrival_time)
    if disp and _datediff_seconds(disp, now) is not None:
        if _datediff_seconds(disp, now) < BM_4_HR:
            return "Green"
    if arr and disp:
        diff = _datediff_seconds(arr, disp)
        if diff is not None:
            return "Green" if diff < BM_4_HR else "Red"
    return "Red"


# ── EMR Consultation1 (FIXED BillNo) ─────────────────────────────────────────

def emr_consultation1(rows: list[dict]) -> dict[str, str]:
    groups: dict[str, list[dict]] = {}
    for r in rows:
        groups.setdefault(r.get("BillNo", ""), []).append(r)
    result = {}
    for bn, g in groups.items():
        has_arrival = any(r.get("Arrival_marking") is not None for r in g)
        has_form = any(r.get("Form_submission_date") is not None for r in g)
        if has_arrival or has_form:
            result[bn] = "done"
        else:
            result[bn] = "Consultation done"
    return result


# ── item ──────────────────────────────────────────────────────────────────────

def item_field(test_name: str | None) -> str:
    if test_name is None:
        return ""
    has_im = "Internal Medicine" in test_name
    has_diet = "Dietetics" in test_name
    if has_im and has_diet:
        return "IM & D"
    if has_im:
        return "IM"
    if has_diet:
        return "Dietetics"
    return ""


# ── Lab Count (FIXED BillNo) ─────────────────────────────────────────────────

def lab_count(rows: list[dict]) -> dict[str, int]:
    groups: dict[str, set] = {}
    for r in rows:
        if r.get("ServiceName") == "Laboratory Services" and r.get("TestName"):
            groups.setdefault(r.get("BillNo", ""), set()).add(r["TestName"])
    return {bn: len(tests) for bn, tests in groups.items()}


# ── Lab TAT T/F ──────────────────────────────────────────────────────────────

def lab_tat_tf(verified_dt: Any, test_name: str | None, ackw_dt: Any) -> str:
    if verified_dt is None:
        return "red"
    diff = _datediff_seconds(ackw_dt, verified_dt)
    if diff is None:
        return "red"
    if test_name == "Ultrasound":
        return "green" if diff < BM_30_MIN else "red"
    if test_name in ("2D Echo", "Mammography"):
        return "green" if diff < BM_20_MIN else "red"
    if test_name == "X-ray":
        return "green" if diff < BM_10_MIN else "red"
    return "green"


# ── Lab TAT Time Format ──────────────────────────────────────────────────────

def lab_tat_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Lab Test Conducted (FIXED BillNo) ────────────────────────────────────────

def lab_test_conducted(rows: list[dict]) -> dict[str, int]:
    groups: dict[str, set] = {}
    for r in rows:
        if (
            r.get("ServiceName") == "Laboratory Services"
            and r.get("ResultDatetime") is not None
        ):
            groups.setdefault(r.get("BillNo", ""), set()).add(r["ResultDatetime"])
    return {bn: len(s) for bn, s in groups.items()}


# ── Last 7 days ───────────────────────────────────────────────────────────────

def last_7_days(bill_dt: Any) -> Any:
    d = _to_date(bill_dt)
    if d and (date.today() - timedelta(days=7)) <= d <= date.today():
        return bill_dt
    return None


# ── MHC_Comp_pkg (FIXED BillNo) ──────────────────────────────────────────────

def mhc_comp_pkg(rows: list[dict]) -> dict[str, str]:
    groups: dict[str, list[dict]] = {}
    for r in rows:
        groups.setdefault(r.get("BillNo", ""), []).append(r)
    result = {}
    for bn, g in groups.items():
        has_form = any(r.get("Form_submission_date") is not None for r in g)
        if has_form:
            has_verified = any(r.get("VerifiedDatetime") is not None for r in g)
            result[bn] = "Completed" if has_verified and has_form else "Pending"
        else:
            lc = lab_count(g).get(bn, 0)
            lt = lab_test_conducted(g).get(bn, 0)
            result[bn] = "Completed" if lt == lc and lc > 0 else "Pending"
    return result


# ── MinTestName (FIXED UHID, OrderNo) ────────────────────────────────────────

def min_test_name(rows: list[dict]) -> dict[str, Any]:
    groups: dict[str, list] = {}
    for r in rows:
        key = f"{r.get('UHID', '')}_{r.get('OrderNo', '')}"
        if r.get("TestDoneDateTime") is not None:
            groups.setdefault(key, []).append(r["TestDoneDateTime"])
    return {k: min(v) for k, v in groups.items() if v}


# ── New Reg ───────────────────────────────────────────────────────────────────

def new_reg(reg_date: Any) -> str | None:
    rd = _to_date(reg_date)
    if rd == date.today():
        return "New Registration"
    return None


# ── OrderTime - Sample Collection ─────────────────────────────────────────────

def order_time_sample_collection(arrival_time: Any) -> int | None:
    """DATEDIFF('second', Arrival_Time, Arrival_Time) => 0"""
    if arrival_time is None:
        return None
    return 0


def order_time_sample_collection_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Package Name Filter ──────────────────────────────────────────────────────

VALID_PACKAGE_NAMES = {
    "Myeloma Panel-1", "CARDIOGENETIC EVALUATION",
    "USG GUIDED BIOPSY PACKAGE - 2", "ONGC Master Health Checkup - Female",
    "IRDA Executive Health Check Female", "DIABETIC PROFILE",
    "LIVER DONOR PHASE - II PACKAGE (AGE BELOW 35 Yrs WITH TMT)",
    "MINOR SURGICAL PROFILE", "CIRRHOSIS PACK A",
    "ESSENTIAL WELLNESS PACKAGE FEMALE", "PRE - EMPLOYEMENT HEALTH CHECK UP",
    "ADVANCED WELLNESS PACKAGE FEMALE",
    "ONGC Master Health Check-up (Male & Female)",
    "INCIDENCE OF NAFLD PROFILE",
    "ANNUAL COMPREHENSIVE HEALTH ASSESSMENT FOR NMDC EMPLOYEES - MALE (TMT)",
    "ADVANCE LIPID PROFILE PACKAGE", "ADVANCED THYROID ASSESSMENT PROFILE",
    "PEDIATRIC CARDIAC MINOR SURGICAL PROFILE", "Ethambutol toxicity Profile",
    "HK Annual Health Checkup Package", "EPILEPSY EVALUATION PACKAGE 1",
    "VASCULAR PROFILE", "LIVER MHC", "CANCER SCREENING MALE PROFILE",
    "PLATINUM PACKAGE MALE", "USG Guided Biopsy Package - 1",
    "Retired Health Employees Plan (IOCL) New - Female",
    "HEALTH CHECK UP PACKAGE", "Mytatva Application",
    "BPCL - Master Health Check (Female)", "CALCIUM PROFILE",
    "FATTY LIVER COMPREHENSIVE PACK",
    "IOCL Master Health Check-Retired Emp(MALE)",
    "TYPE 1 DIABETES PROFILE",
    "Chronic Liver Disease (CLD) - Follow up",
    "IOCL - EPMS Package (Grade G and above) Female",
    "ANNUAL COMPREHENSIVE HEALTH ASSESSMENT FOR NMDC EMPLOYEES - MALE",
    "LIVER RECIPIENT PACKAGE", "MINI PLATINUM PACKAGE FEMALE",
    "NTPC – AMC B1(FEMALE Age > 25 & <40 Yrs)",
    "PUBERTY PROFILE - Male", "ENDOPAN HEALTH CHECKUP PACKAGE",
    "WOMEN WELLNESS SCREENING PACKAGE", "LIVER PROFILE",
    "KF Ring in EYE – Profile", "MAJOR SURGICAL PROFILE",
    "IOCL - Master Health Check(Female)",
    "NTPC – AMC A1(MALE Age > 25 & <40 Yrs)",
    "MINI PLATINUM PACKAGE MALE",
    "NTPC – AMC A2(MALE Age 40 Yrs & Above)",
    "NTPC – AMC B2(FEMALE Age 40 Yrs & Above)",
    "GASTROENTEROLOGY PROFILE", "BPCL - Master Health Check (Male)",
    "ESSENTIAL WELLNESS PACKAGE MALE",
    "AIG ESSENTIAL WELLNESS PACKAGE MALE",
    "ASH- MAJOR SURGICAL PROFILE 1",
    "Pre-Employment Package for F&B Staff",
    "Employees Annual Health Check Up Package",
    "LIVER DIABETES PACKAGE",
    "ONGC -  MASTER HEALTH CHECKUP(PME) Top Up for Male",
    "IRDA Executive Health Check", "ONGC Master Health Checkup -Male",
    "IBD-DRL LACTORED STUDY", "OBESITY PROFILE",
    "ANNUAL COMPREHENSIVE HEALTH ASSESSMENT FOR NMDC EMPLOYEES - FEMALE (TMT)",
    "Annual Health Package for F&B Staff",
    "LIVER DONOR PHASE - I PACKAGE",
    "IOCL - Comprehensive Health Plan – Grade A&B Officers - FEMALE",
    "GLAUCOMA PROFILE", "FREEDOM FROM OBESITY", "PCOS PROFILE",
    "CIRRHOSIS ASCITES PACK A", "FATTY LIVER PACKAGE",
    "Chronic Liver Disease (CLD) -PCK -1", "AHC -FEMALE GRANULES PKG",
    "LIVER DIABETES PACK", "UROLOGY & NEPHROLOGY PROFILES",
    "ENDO Therapy Profile", "RHEUMATOLOGY PROFILE",
    "IOCL - EPMS Package (Grade G and above) Male",
    "NAFLD PACK-I", "Post POEM Package", "Antenatal Profile",
    "IBD MET STUDY", "GERIATRIC PLATINUM PACKAGE - MALE",
    "Iron Profile - Package", "IRDA Executive Health Check Male Over 40Y",
    "CARDIOLOGY LIPOPROTEINS PROFILE", "OSTEOPOROSIS PROFILE",
    "PULMONOLOGY PROFILE", "Myeloma Panel-2",
    "Retired Health Employees Plan (IOCL) New - Male",
    "ADVANCED WELLNESS PACKAGE MALE",
    "IOCL - Comprehensive Health Plan – Grade A&B Officers - MALE",
    "IOCL - Master Health Check(Male)", "PANCREATIC PROFILE",
    "CARDIOLOGY CT ANGIO PROFILE", "Pre Angio Profile",
    "CANCER SCREENING FEMALE PROFILE", "GERIATRIC ADVANCE PACKAGE - MALE",
    "IOCL - Pre-employment Medical Examination Package",
    "AHC - MALE GRANULES PKG",
    "ONGC - MASTER HEALTH CHECKUP(PME) Top up for Female",
    "PLATINUM PACKAGE FEMALE", "FREEDOM FROM DIABETES & OBESITY",
    "FATTY LIVER PACK", "HK Pre Employment Package",
    "Pancreatic Lithotripsy Profile", "MALE FERTILITY PROFILE",
    "CLD FU PACK", "PEDIATRIC CARDIAC MAJOR SURGICAL PROFILE",
    "MENOPAUSAL PROFILE",
    "ANNUAL COMPREHENSIVE HEALTH ASSESSMENT FOR NMDC EMPLOYEES - FEMALE",
    "GERIATRIC ADVANCE PACKAGE- FEMALE", "GLAUCOMA PROFILE (ONE EYE)",
    "Cataract Surgery Profile", "LIVER DONOR PHASE - II PACKAGE",
    "PAD PROFILE", "GERIATRIC PLATINUM PACKAGE - FEMALE",
    "SARCOIDOSIS CLINIC - CONSULTATION", "ANEMIA PROFILE",
    "Precision Cardio Metabolic Package-Male",
}


def package_name_filter(pkg_name: str | None) -> str:
    return "True" if pkg_name in VALID_PACKAGE_NAMES else "False"


# ── Patient Name/Age ─────────────────────────────────────────────────────────

def patient_name_age(name: str, gender: str, age: int | float) -> str:
    return f"{name}\n {gender} / {int(age)}"


# ── Patient Type ──────────────────────────────────────────────────────────────

def patient_type(company_type: str | None) -> str:
    if company_type is None:
        return "Null"
    if company_type == "Self":
        return "Self"
    if company_type == "Platinum":
        return "Platinum"
    if company_type == "Privilege":
        return "Privilege"
    return "Other"


# ── Period ────────────────────────────────────────────────────────────────────

def period(dynamic_date: str, bill_dt: Any, week_val: str | None = None) -> str:
    dt = _to_datetime(bill_dt)
    if dt is None:
        return ""
    if dynamic_date == "Day":
        return f"{dt.strftime('%b')} {dt.day}"
    if dynamic_date == "Week":
        return week_val or ""
    if dynamic_date == "Month":
        return f"{dt.strftime('%b')} {str(dt.year)[-2:]}"
    if dynamic_date == "Quarter":
        q = (dt.month - 1) // 3 + 1
        return f"Q{q} ({dt.year})"
    return ""


# ── PNAME ─────────────────────────────────────────────────────────────────────

def pname(pkg_name: str | None) -> str:
    if pkg_name is None:
        return ""
    if "ADVANCED WELLNESS PACKAGE" in pkg_name:
        return "ADVANCED"
    if "ESSENTIAL WELLNESS PACKAGE" in pkg_name:
        return "ESSENTIAL"
    if "PLATINUM PACKAGE" in pkg_name:
        return "PLATINUM"
    if "GERIATRIC PACKAGE" in pkg_name:
        return "GERIATRIC"
    return ""


# ── Rad Ack T/F ──────────────────────────────────────────────────────────────

def rad_ack_tf(ackw_dt: Any) -> str:
    return "green" if ackw_dt is not None else "red"


# ── RAD Ack Time - Start Time ────────────────────────────────────────────────

def rad_ack_time_start_time(ackw_dt: Any, start_dt: Any) -> int | None:
    return _datediff_seconds(ackw_dt, start_dt)


def rad_ack_time_start_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Reg type MHC / Registration Type ─────────────────────────────────────────

def reg_type_mhc(reg_date: Any, bill_dt: Any) -> str:
    return "New Reg" if _to_date(reg_date) == _to_date(bill_dt) else "Old Reg"


registration_type = reg_type_mhc
registration_type_copy = reg_type_mhc


def registration_tf(reg_type_val: str) -> int:
    return 1 if reg_type_val in ("New Registration", "Old Registration", "New Reg", "Old Reg") else 0


def registration_count(reg_type_val: str) -> int:
    return 1 if reg_type_val in ("New Registration", "Old Registration", "New Reg", "Old Reg") else 0


# ── Report Saved - Report Verified ────────────────────────────────────────────

def report_saved_report_verified(
    services: str | None, ackw_dt: Any, verified_dt: Any, test_done_dt: Any,
) -> int | None:
    if services in ("Cardiology Diagnostics", "Radiology Services", "OP Consultations"):
        return _datediff_seconds(ackw_dt, verified_dt)
    return _datediff_seconds(test_done_dt, verified_dt)


def report_saved_report_verified_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Report T/F ────────────────────────────────────────────────────────────────

def report_tf(test_done_dt: Any, verified_dt: Any, ackw_dt: Any) -> str:
    if test_done_dt is None:
        return "white"
    td = _to_datetime(test_done_dt)
    now = datetime.now()
    if td and _datediff_seconds(td, now) is not None and _datediff_seconds(td, now) < BM_4_HR:
        return "green"
    if td and ackw_dt:
        diff = _datediff_seconds(_to_datetime(ackw_dt), td)
        if diff is not None and diff < BM_4_HR:
            return "green"
    if verified_dt is not None and test_done_dt is not None:
        diff = _datediff_seconds(test_done_dt, verified_dt)
        if diff is not None and diff >= BM_4_HR:
            return "Red"
    return "Red"


# ── Result Status ─────────────────────────────────────────────────────────────

def result_status(ackw_dt: Any, verified_dt: Any) -> str:
    if ackw_dt is None:
        return "Not Acknowledged"
    if verified_dt is None:
        return "Not Verified"
    return "Verified"


# ── Sample Ack T/F ───────────────────────────────────────────────────────────

def sample_ack_tf(ackw_dt: Any, dispatch_dt: Any) -> str:
    if ackw_dt is None:
        return "White"
    ack = _to_datetime(ackw_dt)
    now = datetime.now()
    if ack and _datediff_seconds(ack, now) is not None and _datediff_seconds(ack, now) < BM_4_HR:
        return "Green"
    if dispatch_dt:
        diff = _datediff_seconds(dispatch_dt, ackw_dt)
        if diff is not None:
            return "Green" if diff < BM_4_HR else "Red"
    if ack:
        return "Green"
    return "Red"


# ── Sample Acknowledge - Report Saved ─────────────────────────────────────────

def sample_acknowledge_report_saved(ackw_dt: Any, test_done_dt: Any) -> int | None:
    return _datediff_seconds(ackw_dt, test_done_dt)


def sample_acknowledge_report_saved_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Sample Collection T/F ────────────────────────────────────────────────────

def sample_collection_tf(arrival_time: Any) -> str:
    """Simple: green if arrival_time exists."""
    return "Green" if arrival_time is not None else "White"


def sample_collection_tf_detailed(arrival_time: Any, order_dt: Any) -> str:
    if arrival_time is None:
        return "Red"
    arr = _to_datetime(arrival_time)
    now = datetime.now()
    if arr and _datediff_seconds(arr, now) is not None and _datediff_seconds(arr, now) < BM_4_HR:
        return "green"
    od = _to_datetime(order_dt)
    if arr and od:
        diff = _datediff_seconds(od, arr)
        if diff is not None and diff < BM_4_HR:
            return "green"
    return "Red"


# ── Sample Collection - Dispatch Time ─────────────────────────────────────────

def sample_collection_dispatch_time(arrival_time: Any, dispatch_dt: Any) -> int | None:
    return _datediff_seconds(arrival_time, dispatch_dt)


def sample_collection_dispatch_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Sample Dispatch - Sample Acknowledge ──────────────────────────────────────

def sample_dispatch_sample_acknowledge(
    services: str | None, ackw_dt: Any, dispatch_dt: Any,
) -> int | None:
    if services in ("Cardiology Diagnostics", "Radiology Services", "OP Consultations"):
        return _datediff_seconds(ackw_dt, ackw_dt)  # 0
    return _datediff_seconds(dispatch_dt, ackw_dt)


def sample_dispatch_sample_ack_time_format(seconds: int | None) -> str:
    return format_time(seconds)


# ── Services (test classification) ───────────────────────────────────────────


def normalize_test_name(value: str | None) -> str:
    if value is None:
        return ""
    return " ".join(value.strip().rstrip(".,;:").split())

LAB_TESTS = {
    "HBA1C", "LIPID PROFILE", "HBsAg (CLIA)", "CBP (COMPLETE BLOOD PICTURE)",
    "ESR (ERYTHROCYTE SEDIMENTATION RATE)", "HIV (CLIA)", "ANTI HCV (CLIA)",
    "TSH LEVEL", "VITAMIN D ( 25-HYDROXY VIT-D ) LEVELS", "PAP SMEAR",
    "LFT (LIVER FUNCTION TEST)",
    "RFT-RENAL FUNCTION TESTS (UREA, CREAT, ELECT)",
    "FBS (FASTING BLOOD SUGAR)", "BLOOD GROUPING AND RH TYPING",
    "CUE (COMPLETE URINE EXAMINATION)", "SERUM URIC ACID", "CALCIUM LEVELS",
    "PROSTATIC SPECIFIC ANTIGEN(PSA)", "THYROID PROFILE (T3, T4, TSH)",
    "VITAMIN B12 LEVELS", "VITAMIN D (25-HYDROXY VIT-D)", "LIPASE",
    "RBS (RANDOM BLOOD SUGAR)", "PT WITH INR", "AFP", "SERUM ELECTROLYTES",
    "BLOOD UREA", "SERUM CREATININE", "PT WITH INR AND APTT", "HOMA-IR",
    "RPR", "CYTOMEGALOVIRUS (CMV) ANTIBODY - IgM", "Anti HBs TITRE",
    "CYTOMEGALOVIRUS (CMV) ANTIBODY - IgG", "POST LUNCH BLOOD GLUCOSE",
    "STOOL/FECES EXAMINATION", "CA-19.9 LEVELS", "IRON And TIBC",
    "HEMOGRAM", "FERRITIN LEVELS", "SERUM FOLICACID LEVELS",
    "SERUM POTASSIUM", "SERUM SODIUM", "ONH OCT (BOTH EYES)",
    "SERUM MAGNESIUM", "PHOSPHOROUS", "CA19.9 LEVELS",
    "SERUM IMMUNOGLOBULIN IgG", "GENOME SEQUENCING", "HS TROPONIN - I",
    "LIPOPROTEIN (a)/ Lp(a)", "D-dimer", "HOMOCYSTEN LEVELS",
    "TESTOSTERONE LEVELS", "CRP",
    "Apolipoprotein B/Apolipoprotein A1 RATIO (Apo-B/ Apo-A1 RATIO)",
    "T3 LEVELS", "T4 LEVELS", "STOOL CULTURE and SENSITIVITY",
    "RETICOLOCYTE COUNT", "TSH LEVELS", "X-RAY CHEST AP VIEW",
}

RAD_TESTS = {
    "USG ABDOMEN", "X-RAY CHEST PA VIEW", "BMD - Single Region (DEXA SCAN)",
    "USG ABDOMEN and PELVIS", "USG ABDOMEN & PELVIS", "Fibro Scan",
    "2D Mammography", "CT VOLUMETRY", "X-RAY CERVICAL SPINE LAT",
    "X-RAY CERVICAL SPINE AP",
    "CT CORONARY ANGIOGRAM WITH CONTRAST 100 ML",
    "USG SCROTUM", "X-RAY LS SPINE LAT", "X-RAY LS SPINE AP",
    "BEDSIDE COLOR DOPPLER SCAN", "USG Breast",
    "BMD -2 Regions (DEXA SCAN)", "CT KUB (KIDNEY URINARY BLADDER)",
    "CT CHEST HIGH RESOLUTION (HRCT)", "MRI CARDIAC",
}

CARDIO_TESTS = {
    "2D ECHO", "Electrocardiography (ECG)", "TMT (TREADMILL TEST)",
    "Dobutamine Stress Echocardiography (DSECHO)",
    "Holter Monitoring - 24 Hrs",
}

PULMO_TESTS = {
    "PFT (PULMONARY FUNCTION TEST)", "Six Minute Walk Test - 6 MWT",
}

OP_CONSULT_TESTS = {
    "Endocrinology", "Internal Medicine", "Opthalmology", "Cardiology",
    "Dental", "Dietetics", "Gynecology", "Hepatology", "Nephrology",
    "Surgical Oncology", "Rheumatology", "Oral & Maxillofacial Surgery",
    "Bariatric & Metabolic Surgery", "Psychiatry", "Vascular Surgery",
    "Physiotherapy", "Medical Oncology", "Pulmonology",
}

BMI_TESTS = {"BMI (Body Mass Index) Test - TANITA"}

LAB_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in LAB_TESTS}
RAD_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in RAD_TESTS}
CARDIO_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in CARDIO_TESTS}
PULMO_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in PULMO_TESTS}
OP_CONSULT_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in OP_CONSULT_TESTS}
BMI_TESTS_NORMALIZED = {normalize_test_name(test_name) for test_name in BMI_TESTS}


def services(test_name: str | None) -> str:
    normalized_name = normalize_test_name(test_name)
    if not normalized_name:
        return "Other"
    if normalized_name in LAB_TESTS_NORMALIZED:
        return "Laboratory Services"
    if normalized_name in RAD_TESTS_NORMALIZED:
        return "Radiology Services"
    if normalized_name in CARDIO_TESTS_NORMALIZED:
        return "Cardiology Diagnostics"
    if normalized_name in PULMO_TESTS_NORMALIZED:
        return "Pulmonology Diagnostics"
    if normalized_name in OP_CONSULT_TESTS_NORMALIZED:
        return "OP Consultations"
    if normalized_name in BMI_TESTS_NORMALIZED:
        return "BMI - Tanita"
    return "Other"


# ── TAT (FIXED BillNo, BillDateTime) ─────────────────────────────────────────

def tat_fixed(rows: list[dict]) -> dict[str, str]:
    """Returns {bill_key: formatted_tat} grouped by BillNo+BillDateTime."""
    groups: dict[str, list[dict]] = {}
    for r in rows:
        key = f"{r.get('BillNo', '')}_{r.get('BillDateTime', '')}"
        groups.setdefault(key, []).append(r)
    result = {}
    for k, g in groups.items():
        max_val = billing_date_current_date_max(g)
        min_val = billing_date_current_date_min(g)
        val = min_val if max_val is None else max_val
        result[k] = format_time(val) if val is not None else ""
    return result


# ── TAT T/F ──────────────────────────────────────────────────────────────────

def tat_tf(pkg_id: int | None, tat1: str) -> str:
    four_hr_fmt = four_hr_tat_bm_time_format()
    six_hr_fmt = six_hr_tat_bm_time_format()
    if pkg_id in (35126, 34891) and tat1 > four_hr_fmt:
        return "Red"
    if pkg_id in (34893, 34896) and tat1 > six_hr_fmt:
        return "Red"
    return "Green"


# ── TAT1 (FIXED BillDateTime, BillNo) ────────────────────────────────────────

def tat1_fixed(rows: list[dict]) -> dict[str, str]:
    groups: dict[str, list[dict]] = {}
    for r in rows:
        key = f"{r.get('BillDateTime', '')}_{r.get('BillNo', '')}"
        groups.setdefault(key, []).append(r)
    result = {}
    for k, g in groups.items():
        vals = []
        for r in g:
            s = billing_form_submission(r.get("BillDateTime"))
            if s is not None:
                vals.append(format_time(s))
        result[k] = max(vals) if vals else ""
    return result


# ── TestCount/TestDone ────────────────────────────────────────────────────────

def test_count_test_done(total_test: int, lab_test_cond: int) -> str:
    return f"{total_test} / {lab_test_cond}"


# ── Total Consultation ────────────────────────────────────────────────────────

def total_consultation(op_consulted: int, op_count: int) -> str:
    return f"{op_consulted} / {op_count}"


# ── Total Lab Count ───────────────────────────────────────────────────────────

def total_lab_count(lab_test_cond: int, lab_cnt: int) -> str:
    return f"{lab_test_cond} / {lab_cnt}"


def total_lab_count_copy(lab_test_cond: int, lab_cnt: int) -> float:
    if lab_cnt == 0:
        return 0.0
    return lab_test_cond / lab_cnt


# ── Total Rad Count ───────────────────────────────────────────────────────────

def total_rad_count(rad_cond: int, rad_cnt: int) -> str:
    return f"{rad_cond} / {rad_cnt}"


# ── Total Test (FIXED BillNo) ────────────────────────────────────────────────

def total_test(rows: list[dict]) -> dict[str, int]:
    groups: dict[str, set] = {}
    for r in rows:
        if r.get("TestName"):
            groups.setdefault(r.get("BillNo", ""), set()).add(r["TestName"])
    return {bn: len(s) for bn, s in groups.items()}


# ── UHID/NAME, UHID/Patient ──────────────────────────────────────────────────

def uhid_name(uhid: str, name: str, gender: str, age: int | float) -> str:
    return f"{uhid}\n{name}\n {gender} / {int(age)}"


def uhid_patient(uhid: str, name: str) -> str:
    return f"{uhid}\n{name}"


# ── Verified T/F ─────────────────────────────────────────────────────────────

def verified_tf(verified_dt: Any, test_done_dt: Any, ackw_dt: Any) -> str:
    if verified_dt is None:
        return "White"
    v = _to_datetime(verified_dt)
    td = _to_datetime(test_done_dt)
    if v and td:
        diff = _datediff_seconds(td, v)
        if diff is not None:
            if diff < BM_4_HR:
                return "Green"
            return "Red"
    if v and ackw_dt:
        diff = _datediff_seconds(ackw_dt, v)
        if diff is not None and diff >= BM_4_HR:
            return "Red"
    if v:
        return "Green"
    return "Red"


# ── Verified TT ──────────────────────────────────────────────────────────────

def verified_tt(verified_dt: Any, test_done_dt: Any) -> str:
    v = _to_datetime(verified_dt)
    td = _to_datetime(test_done_dt)
    now = datetime.now()
    if v and td:
        diff = _datediff_seconds(td, v)
        if diff is not None and diff >= BM_4_HR:
            return "Red"
        if diff is not None and diff < BM_4_HR:
            return "Green"
    if v is None and td:
        diff = _datediff_seconds(td, now)
        if diff is not None:
            return "Green" if diff < BM_4_HR else "White"
    return "Red"


# ── Week ──────────────────────────────────────────────────────────────────────

def week(bill_dt: Any) -> str:
    dt = _to_datetime(bill_dt)
    if dt is None:
        return ""
    d = dt.day
    mon = dt.strftime("%b")
    if 1 <= d <= 7:
        return f"{mon}-W1"
    if 8 <= d <= 14:
        return f"{mon}-W2"
    if 15 <= d <= 21:
        return f"{mon}-W3"
    return f"{mon}-W4"


# ── Billing - Form Submission ────────────────────────────────────────────────

def billing_form_submission(bill_dt: Any) -> int | None:
    """TAT from BillDateTime to NOW (capped at 7 PM same day for past dates)."""
    dt = _to_datetime(bill_dt)
    if dt is None:
        return None
    now = datetime.now()
    today = date.today()
    if dt.date() == today:
        if now.hour < 19:
            return int((now - dt).total_seconds())
        else:
            cap = datetime(now.year, now.month, now.day, 19, 0, 0)
            return int((cap - dt).total_seconds())
    else:
        cap = datetime(dt.year, dt.month, dt.day, 19, 0, 0)
        return int((cap - dt).total_seconds())


billing_form_submission_avg = billing_form_submission


# ── Billing Date - Current Date avg k ─────────────────────────────────────────

def billing_date_current_date_avg_k(bill_dt: Any) -> int | None:
    dt = _to_datetime(bill_dt)
    if dt is None:
        return None
    return int((datetime.now() - dt).total_seconds())


# ── Lab Tat Seconds ───────────────────────────────────────────────────────────

def lab_tat_seconds(
    verified_dt: Any, order_dt: Any, service_name: str | None,
    ackw_dt: Any, arrival_time: Any,
) -> int | None:
    if verified_dt is None:
        return _datediff_seconds(order_dt, datetime.now())
    if service_name in ("Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic"):
        return _datediff_seconds(ackw_dt, verified_dt)
    return _datediff_seconds(arrival_time, verified_dt)


# ── Op Consulted / Op Count (FIXED UHID) ─────────────────────────────────────

def op_consulted(rows: list[dict]) -> dict[str, int]:
    groups: dict[str, set] = {}
    for r in rows:
        if (
            r.get("ServiceName") == "OP Consultations"
            and r.get("Form_submission_date") is not None
        ):
            groups.setdefault(r.get("BillNo", ""), set()).add(
                str(r["Form_submission_date"])
            )
    return {k: len(v) for k, v in groups.items()}


def op_count(rows: list[dict]) -> dict[str, int]:
    groups: dict[str, set] = {}
    for r in rows:
        if r.get("ServiceName") == "OP Consultations" and r.get("TestName"):
            groups.setdefault(r.get("BillNo", ""), set()).add(r["TestName"])
    return {k: len(v) for k, v in groups.items()}


# ── Rad Conducted / Rad Count / Rad Test Conducted / EMR Rad Test Conducted ──

def rad_count(rows: list[dict]) -> dict[str, int]:
    rad_services = {"Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic"}
    groups: dict[str, set] = {}
    for r in rows:
        if r.get("ServiceName") in rad_services and r.get("TestName"):
            groups.setdefault(r.get("BillNo", ""), set()).add(r["TestName"])
    return {k: len(v) for k, v in groups.items()}


def rad_test_conducted(rows: list[dict]) -> dict[str, int]:
    rad_services = {"Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic"}
    groups: dict[str, set] = {}
    for r in rows:
        if (
            r.get("ServiceName") in rad_services
            and r.get("VerifiedDatetime") is not None
        ):
            groups.setdefault(r.get("BillNo", ""), set()).add(
                str(r["VerifiedDatetime"])
            )
    return {k: len(v) for k, v in groups.items()}


def emr_rad_test_conducted(rows: list[dict]) -> dict[str, int]:
    rad_services = {"Radiology Services", "Cardiology Diagnostics", "Pulmonology Diagnostic"}
    groups: dict[str, set] = {}
    for r in rows:
        if (
            r.get("ServiceName") in rad_services
            and r.get("modified_dttm") is not None
        ):
            groups.setdefault(r.get("BillNo", ""), set()).add(
                str(r["modified_dttm"])
            )
    return {k: len(v) for k, v in groups.items()}


def rad_conducted_total(
    emr_rad: dict[str, int], his_rad: dict[str, int],
) -> dict[str, int]:
    keys = set(emr_rad) | set(his_rad)
    return {k: emr_rad.get(k, 0) + his_rad.get(k, 0) for k in keys}


# ── Total Bill (FIXED UHID, Package Name) ─────────────────────────────────────

def total_bill(rows: list[dict]) -> dict[str, float]:
    groups: dict[str, float] = {}
    for r in rows:
        key = f"{r.get('UHID', '')}_{r.get('PackageName', '')}"
        groups[key] = groups.get(key, 0) + float(r.get("BillAmount", 0) or 0)
    return groups


# ── Total Registration ────────────────────────────────────────────────────────

def total_registration(
    show_reg_type: str, reg_type_val: str, reg_count: int,
) -> int:
    if show_reg_type == "All":
        return reg_count
    if show_reg_type == reg_type_val:
        return reg_count
    return 0


# ── Aggregate helpers (from prior conditions) ─────────────────────────────────

def billing_date_current_date_max(rows: list[dict]) -> int | None:
    diffs = []
    for r in rows:
        d = _datediff_seconds(r.get("BillDateTime"), r.get("VerifiedDatetime"))
        if d is not None:
            diffs.append(d)
    return max(diffs) if diffs else None


def billing_date_current_date_min(rows: list[dict]) -> int | None:
    diffs = []
    for r in rows:
        d = _datediff_seconds(r.get("BillDateTime"), r.get("VerifiedDatetime"))
        if d is not None:
            diffs.append(d)
    return min(diffs) if diffs else None


def billing_date_current_date_new(rows: list[dict]) -> int | None:
    mn = billing_date_current_date_min(rows)
    mx = billing_date_current_date_max(rows)
    return mx if mn is None else mn


def billing_date_current_date_new_avg(rows: list[dict]) -> int | None:
    groups: dict[str, list[dict]] = {}
    for r in rows:
        key = f"{r.get('BillNo', '')}_{r.get('BillDateTime', '')}"
        groups.setdefault(key, []).append(r)
    vals = []
    for g in groups.values():
        mx = billing_date_current_date_max(g)
        mn = billing_date_current_date_min(g)
        v = mn if mx is None else mx
        if v is not None:
            vals.append(v)
    return int(sum(vals) / len(vals)) if vals else None


# ── Totals / counts ──────────────────────────────────────────────────────────

def total_patient(rows: list[dict]) -> int:
    return len({r.get("UHID") for r in rows if r.get("UHID")})


def vip_count(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("VIP"))


def total_platinum(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("pkg_id") == 34959 and r.get("company") == "Platinum")


def total_privilege(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("pkg_id") == 34958 and r.get("company") == "Privilege")


def total_self(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("pkg_id") == 34893 and r.get("company") == "SELF")


def package_count(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("pkg_id") is not None)


def package_count_graph(rows: list[dict]) -> int:
    return len({r.get("BillNo") for r in rows if r.get("BillNo")})


def test_count(rows: list[dict]) -> int:
    return sum(1 for r in rows if r.get("TestID") is not None)


def package_status(
    test_name: str | None, lab_test_cond: int, lab_cnt: int,
    form_sub_dt: Any,
) -> int:
    if (
        test_name in ("Internal Medicine", "Dietetics")
        and lab_test_cond == lab_cnt
        and form_sub_dt is not None
    ):
        return 1
    return 0
