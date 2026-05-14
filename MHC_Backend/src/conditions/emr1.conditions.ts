// =============================================================================
// EMR1 - Conditions & Calculated Fields
// Ported from Tableau calculated fields
// =============================================================================

import { formatTime } from './his.conditions';

export interface EMR1Row {
  Patient_id: string;
  Patient_name: string;
  adm_visit_type: string;
  atnd_pract_id: string;
  specialty_code: string;
  Arrival_marking: Date | null;
  Form_submission_date: Date | null;
  Visit_id: string;
}

/** EMR Consultation: IF Arrival_marking is not null => 'green' ELSE 'Red' */
export function emrConsultation(row: EMR1Row): string {
  return row.Arrival_marking != null ? 'green' : 'Red';
}

/** EMR Status: Arrival Not Marked / Form Not Submitted / Verified */
export function emrStatus(row: EMR1Row): string {
  if (row.Arrival_marking == null) return 'Arrival Not Marked';
  if (row.Form_submission_date == null) return 'Form Not Submitted';
  return 'Verified';
}

/** Arrival - Form Submission Time Format (seconds): DATEDIFF(Arrival_marking, Form_submission_date) */
export function arrivalFormSubmissionSeconds(row: EMR1Row): number | null {
  if (!row.Arrival_marking || !row.Form_submission_date) return null;
  return Math.floor(
    (new Date(row.Form_submission_date).getTime() - new Date(row.Arrival_marking).getTime()) / 1000
  );
}

/** EMR Consultation TAT: formatted time string from arrival to form submission */
export function emrConsultationTat(row: EMR1Row): string {
  const seconds = arrivalFormSubmissionSeconds(row);
  return formatTime(seconds);
}
