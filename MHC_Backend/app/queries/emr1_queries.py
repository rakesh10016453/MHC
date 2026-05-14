# =============================================================================
# EMR1 QUERY
# Source: PostgreSQL (Healthplug schema)
# Concept Codes:
#   AIGPOPA001 => Arrival marking
#   CEGM001    => Form submission (type 1)
#   DICN0010   => Form submission (type 2)
# Description: Patient arrival and form submission timestamps
#              for HealthCheckup Consultation OP encounters
# =============================================================================

EMR1_QUERY = """
SELECT DISTINCT
    h.patient_id AS "Patient_id",
    p.patient_name AS "Patient_name",
    e.adm_visit_type,
    e.atnd_pract_id,
    e.specialty_code,
    MAX(CASE WHEN d.concept_code = 'AIGPOPA001'
             THEN d.start_date_time END) AS "Arrival_marking",
    MAX(CASE WHEN d.concept_code IN ('CEGM001', 'DICN0010')
             THEN d.start_date_time END) AS "Form_submission_date",
    split_part(e.src_encntr_id, '.', 3) AS "Visit_id"
FROM healthplug.hp_care_events_hdr h
INNER JOIN healthplug.hp_care_events_dtl d
    ON h.event_accn_no = d.event_accn_no
INNER JOIN healthplug.pm_patient_demographics p
    ON p.patient_id = h.patient_id
INNER JOIN healthplug.hp_encounter e
    ON e.patient_id = p.patient_id
    AND e.admsn_dt_tm < d.start_date_time
    AND e.adm_visit_type = 'HealthCheckup Consultation'
    AND e.ptnt_cls = 'OP'
    AND e.admsn_dt_tm >= CURRENT_DATE - make_interval(days => $1)
INNER JOIN healthplug.hp_practitioner_for_facility f
    ON f.pract_id = e.atnd_pract_id
INNER JOIN healthplug.hp_person s
    ON s.person_id = f.person_id
INNER JOIN healthplug.hp_person r
    ON r.person_id = d.added_by_id
INNER JOIN healthplug.hp_practitioner_for_facility x
    ON x.person_id = r.person_id
INNER JOIN healthplug.hp_pract_team_details_aig_vw t
    ON t.pract_id = x.pract_id
WHERE
    d.concept_code IN ('CEGM001', 'DICN0010', 'AIGPOPA001')
    AND d.start_date_time >= CURRENT_DATE - make_interval(days => $1)
GROUP BY
    h.patient_id,
    p.patient_name,
    e.adm_visit_type,
    t.team_name,
    e.atnd_pract_id,
    e.src_encntr_id,
    e.specialty_code
"""

MHC_LOCATION_TO_EMR_FACILITY = {
    7: "1100",
    9: "1300",
}


def emr_facility_id_for_mhc_location(location_id: int | str | None) -> str:
    try:
        parsed = int(location_id) if location_id is not None else 7
    except (TypeError, ValueError):
        parsed = 7
    return MHC_LOCATION_TO_EMR_FACILITY.get(parsed, MHC_LOCATION_TO_EMR_FACILITY[7])


EMR1_QUERY_BY_FACILITY = EMR1_QUERY.replace(
    "WHERE\n    d.concept_code IN",
    "WHERE\n    e.facility_id = $2\n    AND d.concept_code IN",
)

# Date-range variants — $1=start_date, $2=end_date (facility variant adds $3=facility_id)
EMR1_QUERY_DATE_RANGE = EMR1_QUERY.replace(
    "AND e.admsn_dt_tm >= CURRENT_DATE - make_interval(days => $1)",
    "AND e.admsn_dt_tm >= $1::date\n    AND e.admsn_dt_tm < ($2::date + INTERVAL '1 day')",
).replace(
    "AND d.start_date_time >= CURRENT_DATE - make_interval(days => $1)",
    "AND d.start_date_time >= $1::date\n    AND d.start_date_time < ($2::date + INTERVAL '1 day')",
)

EMR1_QUERY_DATE_RANGE_BY_FACILITY = EMR1_QUERY_DATE_RANGE.replace(
    "WHERE\n    d.concept_code IN",
    "WHERE\n    e.facility_id = $3\n    AND d.concept_code IN",
)
