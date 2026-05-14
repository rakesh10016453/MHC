// =============================================================================
// EMR2 QUERY
// Source: PostgreSQL (Healthplug schema)
// Description: Uploaded document types (BMD, ECG, PFT, TMT) linked to
//              HealthCheckup Consultation OP encounters
// =============================================================================

export const EMR2_QUERY = `
SELECT DISTINCT
    (doc_header ->> 'note') AS "upload_document",
    k.patient_id,
    k.modified_dttm
FROM healthplug.hp_user_documents k
INNER JOIN healthplug.hp_encounter he
    ON he.patient_id = k.patient_id
    AND he.ptnt_cls = 'OP'
    AND he.adm_visit_type = 'HealthCheckup Consultation'
WHERE
    doc_header ->> 'note' ILIKE ANY(ARRAY['%BMD%', '%ECG%', '%PFT%', '%TMT%'])
`;
