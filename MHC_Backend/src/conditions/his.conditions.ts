// =============================================================================
// MHC HIS - Conditions & Calculated Fields
// Ported from Tableau calculated fields
// Remaining MHC HIS conditions will be added later
// =============================================================================

// ── Benchmark Constants (in seconds) ────────────────────────────────────────
export const BENCHMARKS = {
  TEN_MIN: 600,
  FIFTEEN_MIN: 900,
  TWENTY_MIN: 1200,
  THIRTY_MIN: 1800,
  FORTY_MIN: 2400,
  FOUR_HR: 14400,
  SIX_HR: 21600,
} as const;

// ── Time Formatting Helpers ─────────────────────────────────────────────────

/** Format seconds into "HH:MM" or "Xd Xh" for large values (>4 days) */
export function formatTime(seconds: number | null): string {
  if (seconds == null) return '';
  const abs = Math.abs(seconds);
  if (abs > 345600) {
    const days = Math.floor(abs / 86400);
    const hours = String(Math.floor((abs % 86400) / 3600)).padStart(2, '0');
    return `${days}d ${hours}h`;
  }
  const hh = String(Math.floor(abs / 3600)).padStart(2, '0');
  const mm = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** 4 Hr TAT BM Time Format */
export function fourHrTatBMTimeFormat(seconds: number): string {
  const hh = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** 6 Hr TAT BM Time Format */
export function sixHrTatBMTimeFormat(seconds: number): string {
  const hh = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

// ── Row-Level Conditions ────────────────────────────────────────────────────

export interface HISRow {
  UHID: string;
  'ptn name': string;
  age: number;
  gender: string;
  'Registration Date': Date;
  Reg_status: string;
  BillNo: string;
  BillDateTime: Date;
  ServiceId: number;
  ServiceName: string;
  ItemServiceId: number;
  'Package Name': string;
  BillAmount: number;
  company_type: string;
  company: string;
  Rate_contract: string;
  pkg_id: number;
  TestID: number;
  TestName: string;
  Test_Amount: number;
  Dr_Id: number;
  Dr_Name: string;
  OPTest_Id: number;
  EmployeeId: string;
  OrderNo: string;
  OrderDatetime: Date | null;
  StartDateTime: Date | null;
  OrderId: number | null;
  Arrival_Time: Date | null;
  DispatchDateTime: Date | null;
  AckwDatetime: Date | null;
  TestDoneDateTime: Date | null;
  VerifiedDatetime: Date | null;
  ResultDatetime: Date | null;
  VIP: boolean;
  VIPReason: string;
  DepositAmount: number;
  RefundAmount: number;
  DiscountAmount: number;
  PatientCollectedAmt: number;
  Balance: number;
  Cancelled: number;
  cancelled1: number;
  // Joined EMR fields (optional)
  Arrival_marking?: Date | null;
  Form_submission_date?: Date | null;
}

/** Calculation2: IF BillDateTime > Arrival_marking THEN 'True' ELSE 'False' */
export function calculation2(row: HISRow): string {
  if (!row.BillDateTime || !row.Arrival_marking) return 'False';
  return new Date(row.BillDateTime) > new Date(row.Arrival_marking) ? 'True' : 'False';
}

/** Datewise: DATETRUNC('day', TODAY()) */
export function datewise(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/** Package Result: Determines completion based on TestName and Form_submission_date */
export function packageResult(row: HISRow): string {
  if (row.TestName === 'Internal Medicine' && row.Form_submission_date != null) {
    return 'Completed';
  }
  if (row.TestName === 'Dietetics' && row.Form_submission_date != null) {
    return 'Completed';
  }
  return 'Pending';
}

/** Pending Package: IF VerifiedDatetime IS NULL AND Form_submission_date IS NULL THEN BillNo */
export function pendingPackage(row: HISRow): string | null {
  if (row.VerifiedDatetime == null && row.Form_submission_date == null) {
    return row.BillNo;
  }
  return null;
}

/** Pending Package (copy): IF Lab Test Conducted = Lab Count AND Form_submission_date IS NULL THEN BillNo */
export function pendingPackageCopy(
  labTestConducted: number,
  labCount: number,
  formSubmissionDate: Date | null,
  billNo: string
): string | null {
  if (labTestConducted === labCount && formSubmissionDate == null) {
    return billNo;
  }
  return null;
}

/** Sample Ack - Arrival Time (seconds): DATEDIFF(AckwDatetime, Arrival_marking) */
export function sampleAckArrivalTime(ackwDatetime: Date | null, arrivalMarking: Date | null): number | null {
  if (!ackwDatetime || !arrivalMarking) return null;
  return Math.floor((new Date(ackwDatetime).getTime() - new Date(arrivalMarking).getTime()) / 1000);
}

/** Sample Ack - Arrival Time Format */
export function sampleAckArrivalTimeFormat(seconds: number | null): string {
  return formatTime(seconds);
}

// ── Aggregate Conditions ────────────────────────────────────────────────────

/** Billing Date - Current Date MAX: MAX(DATEDIFF('second', BillDateTime, VerifiedDatetime)) */
export function billingDateCurrentDateMax(rows: HISRow[]): number | null {
  const diffs = rows
    .filter(r => r.BillDateTime && r.VerifiedDatetime)
    .map(r => Math.floor((new Date(r.VerifiedDatetime!).getTime() - new Date(r.BillDateTime).getTime()) / 1000));
  return diffs.length > 0 ? Math.max(...diffs) : null;
}

/** Billing Date - Current Date MIN: MIN(DATEDIFF('second', BillDateTime, VerifiedDatetime)) */
export function billingDateCurrentDateMin(rows: HISRow[]): number | null {
  const diffs = rows
    .filter(r => r.BillDateTime && r.VerifiedDatetime)
    .map(r => Math.floor((new Date(r.VerifiedDatetime!).getTime() - new Date(r.BillDateTime).getTime()) / 1000));
  return diffs.length > 0 ? Math.min(...diffs) : null;
}

/** Billing Date - Current Date NEW: IF MIN is null, use MAX; else use MIN */
export function billingDateCurrentDateNew(rows: HISRow[]): number | null {
  const min = billingDateCurrentDateMin(rows);
  const max = billingDateCurrentDateMax(rows);
  return min == null ? max : min;
}

/** Billing Date - Current Date Time Format MAX */
export function billingDateCurrentDateTimeFormatMax(rows: HISRow[]): string {
  return formatTime(billingDateCurrentDateMax(rows));
}

/** Billing Date - Current Date Time Format MIN */
export function billingDateCurrentDateTimeFormatMin(rows: HISRow[]): string {
  return formatTime(billingDateCurrentDateMin(rows));
}

/** Billing Date - Current Date NEW AVG (grouped by BillNo, BillDateTime) */
export function billingDateCurrentDateNewAvg(rows: HISRow[]): number | null {
  const grouped = new Map<string, HISRow[]>();
  for (const row of rows) {
    const key = `${row.BillNo}_${row.BillDateTime}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(row);
  }

  const vals: number[] = [];
  for (const groupRows of grouped.values()) {
    const max = billingDateCurrentDateMax(groupRows);
    const min = billingDateCurrentDateMin(groupRows);
    const val = max == null ? min : max;
    if (val != null) vals.push(val);
  }

  return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

/** AVG TAT1 (formatted): AVG of Billing - Form Submission */
export function avgTat1(avgSeconds: number | null): string {
  if (avgSeconds == null) return '';
  const hh = String(Math.floor(avgSeconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((avgSeconds % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** TAT Avg (formatted) */
export function tatAvg(avgSeconds: number | null): string {
  return avgTat1(avgSeconds);
}

/** Package Count: COUNT(pkg_id) */
export function packageCount(rows: HISRow[]): number {
  return rows.filter(r => r.pkg_id != null).length;
}

/** Package Count graph: COUNTD(BillNo) */
export function packageCountGraph(rows: HISRow[]): number {
  return new Set(rows.map(r => r.BillNo)).size;
}

/** Test Count: COUNT(TestID) */
export function testCount(rows: HISRow[]): number {
  return rows.filter(r => r.TestID != null).length;
}

/** Total patient: FIXED COUNTD(UHID) */
export function totalPatient(rows: HISRow[]): number {
  return new Set(rows.map(r => r.UHID)).size;
}

/** VIP Count: SUM(IF VIP THEN 1 ELSE 0 END) */
export function vipCount(rows: HISRow[]): number {
  return rows.filter(r => r.VIP).length;
}

/** Total Platinum: FIXED SUM(IF pkg_id = 34959 AND company = 'Platinum' THEN 1 ELSE 0) */
export function totalPlatinum(rows: HISRow[]): number {
  return rows.filter(r => r.pkg_id === 34959 && r.company === 'Platinum').length;
}

/** Total Privilege: FIXED SUM(IF pkg_id = 34958 AND company = 'Privilege' THEN 1 ELSE 0) */
export function totalPrivilege(rows: HISRow[]): number {
  return rows.filter(r => r.pkg_id === 34958 && r.company === 'Privilege').length;
}

/** Total SELF: FIXED SUM(IF pkg_id = 34893 AND company = 'SELF' THEN 1 ELSE 0) */
export function totalSelf(rows: HISRow[]): number {
  return rows.filter(r => r.pkg_id === 34893 && r.company === 'SELF').length;
}

/**
 * Package Status: checks if all lab tests done + form submitted for
 * Internal Medicine / Dietetics tests
 */
export function packageStatus(
  testName: string,
  labTestConducted: number,
  labCount: number,
  formSubmissionDate: Date | null
): number {
  if (
    (testName === 'Internal Medicine' || testName === 'Dietetics') &&
    labTestConducted === labCount &&
    formSubmissionDate != null
  ) {
    return 1;
  }
  return 0;
}
