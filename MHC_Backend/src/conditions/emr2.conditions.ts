// =============================================================================
// EMR2 - Conditions & Calculated Fields
// Ported from Tableau calculated fields
// =============================================================================

import { formatTime } from './his.conditions';

export interface EMR2Row {
  upload_document: string;
  patient_id: string;
  modified_dttm: Date;
}

/** Rad - ECG (seconds): DATEDIFF('second', modified_dttm, modified_dttm) => always 0 per original */
export function radEcgSeconds(row: EMR2Row): number {
  // Original Tableau: DATEDIFF('second', [modified_dttm], [modified_dttm]) => 0
  return 0;
}

/** Rad - ECG Time Format */
export function radEcgTimeFormat(seconds: number): string {
  return formatTime(seconds);
}
