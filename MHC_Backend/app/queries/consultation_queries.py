# =============================================================================
# CONSULTATION BILLING QUERY
# Source: SQL Server (MHC HIS / Consultation Billing)
# Description: Distinct visit-level consultation details with
#              doctor and speciality information
# =============================================================================

CONSULTATION_BILLING_QUERY = """
SELECT DISTINCT
    CAST(oo.id AS VARCHAR(13)) AS [vISIT ID],
    oo.IACODE + '.' + CAST(oo.RegistrationNo AS VARCHAR(13)) AS [uhid],
    me.EmployeeId,
    me.Name AS [Doctor Name],
    ms.NAME AS [SPECIALITY],
    CAST(ms.id AS VARCHAR(100)) AS [Speciality id],
    CAST(oo.VisitDateTime AS DATE) AS [visit date]
FROM o_opvisit oo
INNER JOIN d_opdoctor dopd WITH (NOLOCK)
    ON oo.Id = dopd.VisitId
INNER JOIN O_Opdoctor oopd WITH (NOLOCK)
    ON dopd.OrderId = oopd.Id
INNER JOIN d_opbill do WITH (NOLOCK)
    ON oopd.OPBillId = do.OPBillId
INNER JOIN D_OPPackageBill opd WITH (NOLOCK)
    ON do.OPBillId = opd.OPBillId
    AND do.ItemId = opd.ItemId
INNER JOIN M_Employee me WITH (NOLOCK)
    ON oo.DoctorId = me.Id
INNER JOIN m_specialisation ms WITH (NOLOCK)
    ON oo.SpecializationId = ms.id
WHERE
    oo.VisitDateTime >= DATEADD(DAY, -?, CURRENT_TIMESTAMP)
    AND do.Cancelled = 0
    AND oo.HSPLocationId = 7
"""
