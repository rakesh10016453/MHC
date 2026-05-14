-- =============================================================================
-- MHC DASHBOARD - MASTER QUERY FILE (SQL Server / T-SQL only)
-- =============================================================================
-- Database Sources: MHC HIS (SQL Server), Consultation Billing (SQL Server)
-- PostgreSQL queries (EMR1, EMR2) are in: master_queries_pg.sql
-- Date Range: Last 30 days (dynamic)
-- Last Updated: 2026-03-30
-- =============================================================================


-- =============================================================================
-- 1. MHC HIS QUERY
--    Source     : SQL Server (MHC HIS)
--    Tables     : m_patient, O_OPBill, d_opbill, D_OPPackageBill, M_Sex,
--                 M_Employee, O_Optest, D_Optestorder, d_optestResult1,
--                 m_companychannel, M_Company, M_MainCompany
--    Description: Patient registration, billing, package/test detail,
--                 doctor, and lab turnaround time data
-- =============================================================================

SELECT 
    mp.iacode + '.' + cast(mp.RegistrationNo as varchar(12))   AS 'UHID',
    o.firstname + ' ' + o.LastName                             AS 'ptn name',
    o.age,
    s.NAME                                                     AS 'gender',
    mp.RegDateTime                                             AS 'Registration Date',
    CASE 
        WHEN CAST(mp.RegDateTime AS DATE) = CAST(o.[Datetime] AS DATE) THEN 'new'
        ELSE 'old' 
    END                                                        AS Reg_status,
    o.BillNo,
    o.[Datetime]                                               AS 'BillDateTime',
    opd.ServiceId,
    opd.ServiceName,
    opd.ItemServiceId,
    opd.ItemName                                               AS 'Package Name',
    o.BillAmount,
    mcc.Name                                                   AS 'company_type',
    mmc.Name                                                   AS 'company',
    mc.Name                                                    AS 'Rate_contract',
    opd.ItemId                                                 AS 'pkg_id',
    opd.TestID,
    opd.TestName,
    opd.Amount                                                 AS 'Test_Amount',
    e.ID                                                       AS 'Dr_Id',
    e.Name                                                     AS 'Dr_Name',
    op.Id                                                      AS 'OPTest_Id',
    e.EmployeeId,
    op.OrderNo,
    op.OrderDatetime,
    op.StartDateTime,
    dt.OrderId,
    dt.S_CollDatetime                                          AS 'Arrival_Time',
    dt.DispatchDateTime,
    dt.AckwDatetime,
    dt.TestDoneDateTime,
    dt.VerifiedDatetime,
    MAX(dr.ResultDatetime)                                     AS 'ResultDatetime',
    mp.VIP,
    mp.VIPReason,
    o.DepositAmount,
    o.RefundAmount,
    o.DiscountAmount,
    o.PatientCollectedAmt,
    o.Balance,
    o.Cancelled,
    d.Cancelled                                                AS 'cancelled1'
FROM m_patient mp
INNER JOIN O_OPBill o WITH (NOLOCK)
    ON  mp.Registrationno = o.RegistrationNo
    AND o.[Datetime] >= DATEADD(DAY, -30, GETDATE())
    AND o.Cancelled = 0
INNER JOIN d_opbill d WITH (NOLOCK)
    ON  d.OPBillId = o.id
    AND d.Cancelled = 0
INNER JOIN D_OPPackageBill opd WITH (NOLOCK)
    ON  opd.OPBillId = d.OPBillId
    AND d.ItemId     = opd.ItemId
INNER JOIN M_Sex s WITH (NOLOCK)
    ON s.ID = o.Sex
LEFT JOIN M_Employee e WITH (NOLOCK)
    ON e.ID = opd.ConsultID
LEFT JOIN O_Optest op WITH (NOLOCK)
    ON op.Id = d.OrderID
LEFT JOIN D_Optestorder dt WITH (NOLOCK)
    ON  dt.OrderId  = op.Id
    AND dt.OpBillId = o.Id
    AND dt.TestId   = opd.TestID
LEFT JOIN d_optestResult1 dr WITH (NOLOCK)
    ON  dr.OrderId = op.Id
    AND dr.TestId  = opd.TestID
LEFT JOIN m_companychannel mcc WITH (NOLOCK)
    ON mcc.id = o.ChannelId
LEFT JOIN M_Company mc WITH (NOLOCK)
    ON mc.Id = o.CompanyId
LEFT JOIN M_MainCompany mmc WITH (NOLOCK)
    ON mmc.Id = mc.MainCompanyId
WHERE
    -- mp.Registrationno = '20002883' AND   -- debug: single patient filter
    o.[Datetime] >= DATEADD(DAY, -30, GETDATE())
GROUP BY
    mp.iacode, mp.RegistrationNo,
    o.firstname, o.LastName,
    o.age,
    s.NAME,
    mp.RegDateTime,
    o.BillNo,
    o.[Datetime],
    opd.ServiceId,
    opd.ServiceName,
    opd.ItemServiceId,
    o.BillAmount,
    opd.ItemName,
    opd.ItemId,
    opd.TestID,
    opd.TestName,
    opd.Amount,
    e.Name,
    op.Id,
    e.id,
    e.EmployeeId,
    op.OrderNo,
    op.OrderDatetime,
    op.StartDateTime,
    dt.OrderId,
    dt.S_CollDatetime,
    dt.AckwDatetime,
    dt.DispatchDateTime,
    dt.TestDoneDateTime,
    dt.VerifiedDatetime,
    mp.VIP,
    mp.VIPReason,
    o.DepositAmount,
    o.RefundAmount,
    o.DiscountAmount,
    o.PatientCollectedAmt,
    o.Balance,
    o.Cancelled,
    d.Cancelled,
    mmc.Name,
    mcc.Name,
    mc.Name;


-- =============================================================================
-- 2. CONSULTATION BILLING QUERY
--    Source     : SQL Server (MHC HIS / Consultation Billing)
--    Tables     : o_opvisit, d_opdoctor, O_Opdoctor, d_opbill,
--                 D_OPPackageBill, M_Employee, m_specialisation
--    Description: Distinct visit-level consultation details with
--                 doctor and speciality information
-- =============================================================================

SELECT DISTINCT
    CAST(oo.id AS VARCHAR(13))              AS [vISIT ID],
    oo.IACODE + '.' + CAST(oo.RegistrationNo AS VARCHAR(13))
                                            AS [uhid],
    me.EmployeeId,
    me.Name                                 AS [Doctor Name],
    ms.NAME                                 AS [SPECIALITY],
    CAST(ms.id AS VARCHAR(100))             AS [Speciality id],
    CAST(oo.VisitDateTime AS DATE)          AS [visit date]
FROM o_opvisit oo
INNER JOIN d_opdoctor dopd WITH (NOLOCK)
    ON oo.Id = dopd.VisitId
INNER JOIN O_Opdoctor oopd WITH (NOLOCK)
    ON dopd.OrderId = oopd.Id
INNER JOIN d_opbill do WITH (NOLOCK)
    ON oopd.OPBillId = do.OPBillId
INNER JOIN D_OPPackageBill opd WITH (NOLOCK)
    ON  do.OPBillId = opd.OPBillId
    AND do.ItemId   = opd.ItemId
INNER JOIN M_Employee me WITH (NOLOCK)
    ON oo.DoctorId = me.Id
INNER JOIN m_specialisation ms WITH (NOLOCK)
    ON oo.SpecializationId = ms.id
WHERE
    oo.VisitDateTime >= DATEADD(DAY, -30, CURRENT_TIMESTAMP)
    AND do.Cancelled = 0;
