-- =============================================================================
-- MHC DASHBOARD - MASTER QUERY FILE (PostgreSQL only)
-- =============================================================================
-- Database Sources: EMR1 (PostgreSQL / Healthplug), EMR2 (PostgreSQL / Healthplug)
-- T-SQL queries (MHC HIS, Consultation) are in: master_queries.sql
-- Date Range: Last 30 days (dynamic)
-- Last Updated: 2026-03-30
-- =============================================================================


-- =============================================================================
-- 3. EMR1 QUERY
--    Source     : PostgreSQL (Healthplug schema)
--    Tables     : hp_care_events_hdr, hp_care_events_dtl,
--                 pm_patient_demographics, hp_encounter,
--                 hp_practitioner_for_facility, hp_person,
--                 hp_pract_team_details_aig_vw
--    Concept Codes:
--      AIGPOPA001 => Arrival marking
--      CEGM001    => Form submission (type 1)
--      DICN0010   => Form submission (type 2)
--    Description: Patient arrival and form submission timestamps
--                 for HealthCheckup Consultation OP encounters
-- =============================================================================

SELECT DISTINCT
    h.patient_id                                                        AS "Patient_id",
    p.patient_name                                                      AS "Patient_name",
    e.adm_visit_type,
    e.atnd_pract_id,
    e.specialty_code,
    MAX(CASE WHEN d.concept_code = 'AIGPOPA001'
             THEN d.start_date_time END)                                AS "Arrival_marking",
    MAX(CASE WHEN d.concept_code IN ('CEGM001', 'DICN0010')
             THEN d.start_date_time END)                                AS "Form_submission_date",
    split_part(e.src_encntr_id, '.', 3)                                 AS "Visit_id"
FROM healthplug.hp_care_events_hdr h
INNER JOIN healthplug.hp_care_events_dtl d
    ON h.event_accn_no = d.event_accn_no
INNER JOIN healthplug.pm_patient_demographics p
    ON p.patient_id = h.patient_id
INNER JOIN healthplug.hp_encounter e
    ON  e.patient_id      = p.patient_id
    AND e.admsn_dt_tm     < d.start_date_time
    AND e.adm_visit_type  = 'HealthCheckup Consultation'
    AND e.ptnt_cls        = 'OP'
    AND e.admsn_dt_tm    >= CURRENT_DATE - INTERVAL '30 day'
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
    AND d.start_date_time >= CURRENT_DATE - INTERVAL '30 day'
GROUP BY
    h.patient_id,
    p.patient_name,
    e.adm_visit_type,
    t.team_name,
    e.atnd_pract_id,
    e.src_encntr_id,
    e.specialty_code;


-- =============================================================================
-- 4. EMR2 QUERY
--    Source     : PostgreSQL (Healthplug schema)
--    Tables     : hp_user_documents, hp_encounter
--    Description: Uploaded document types (BMD, ECG, PFT, TMT) linked to
--                 HealthCheckup Consultation OP encounters
-- =============================================================================

SELECT DISTINCT
    (doc_header ->> 'note')  AS "upload_document",
    k.patient_id,
    k.modified_dttm
FROM healthplug.hp_user_documents k
INNER JOIN healthplug.hp_encounter he
    ON  he.patient_id     = k.patient_id
    AND he.ptnt_cls       = 'OP'
    AND he.adm_visit_type = 'HealthCheckup Consultation'
WHERE
    doc_header ->> 'note' ILIKE ANY(ARRAY['%BMD%', '%ECG%', '%PFT%', '%TMT%']);
