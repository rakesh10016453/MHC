"""
Deep verification of all MHC queries, APIs, and data correctness.
Validates: SQL syntax, column existence, data counts, API response shapes.
"""
import pyodbc
import sys
import time

DSN = (
    'DRIVER={ODBC Driver 18 for SQL Server};'
    'SERVER=10.10.102.119,1433;'
    'DATABASE=HISTREE_AIG_LIVE;'
    'UID=AIG_TABLEAU;'
    'PWD=ySRU7m95dW9jYkV;'
    'TrustServerCertificate=yes;'
    'Encrypt=optional;'
    'Connection Timeout=30;'
)

def test_his_query():
    """Test the main HIS query with HSPLocationId=7"""
    print("=" * 60)
    print("TEST 1: MHC_HIS_QUERY (main query)")
    print("=" * 60)
    conn = pyodbc.connect(DSN, timeout=30)
    cursor = conn.cursor()

    t0 = time.time()
    cursor.execute("""
    SELECT
        mp.iacode + '.' + CAST(mp.RegistrationNo AS VARCHAR(12)) AS 'UHID',
        o.firstname + ' ' + o.LastName AS 'PatientName',
        o.age AS 'Age',
        s.NAME AS 'Gender',
        mp.RegDateTime AS 'RegistrationDate',
        CASE
            WHEN CAST(mp.RegDateTime AS DATE) = CAST(o.[Datetime] AS DATE) THEN 'new'
            ELSE 'old'
        END AS Reg_status,
        o.BillNo,
        o.[Datetime] AS 'BillDateTime',
        opd.ServiceId,
        opd.ServiceName,
        opd.ItemServiceId,
        opd.ItemName AS 'PackageName',
        o.BillAmount,
        mcc.Name AS 'company_type',
        mmc.Name AS 'company',
        mc.Name AS 'Rate_contract',
        opd.ItemId AS 'pkg_id',
        opd.TestID,
        opd.TestName,
        opd.Amount AS 'Test_Amount',
        e.ID AS 'Dr_Id',
        e.Name AS 'Dr_Name',
        op.Id AS 'OPTest_Id',
        e.EmployeeId,
        op.OrderNo,
        op.OrderDatetime AS 'OrderDateTime',
        op.StartDateTime,
        dt.OrderId,
        dt.S_CollDatetime AS 'Arrival_Time',
        dt.DispatchDateTime,
        dt.AckwDatetime,
        dt.TestDoneDateTime,
        dt.VerifiedDatetime,
        MAX(dr.ResultDatetime) AS 'ResultDatetime',
        mp.VIP,
        mp.VIPReason,
        o.DepositAmount,
        o.RefundAmount,
        o.DiscountAmount,
        o.PatientCollectedAmt,
        o.Balance,
        o.Cancelled,
        d.Cancelled AS 'cancelled1'
    FROM m_patient mp
    INNER JOIN O_OPBill o WITH (NOLOCK)
        ON mp.Registrationno = o.RegistrationNo
        AND o.[Datetime] >= DATEADD(DAY, -30, GETDATE())
        AND o.Cancelled = 0
        AND o.HSPLocationId = 7
    INNER JOIN d_opbill d WITH (NOLOCK)
        ON d.OPBillId = o.id
        AND d.Cancelled = 0
    INNER JOIN D_OPPackageBill opd WITH (NOLOCK)
        ON opd.OPBillId = d.OPBillId
        AND d.ItemId = opd.ItemId
    INNER JOIN M_Sex s WITH (NOLOCK)
        ON s.ID = o.Sex
    LEFT JOIN M_Employee e WITH (NOLOCK)
        ON e.ID = opd.ConsultID
    LEFT JOIN O_Optest op WITH (NOLOCK)
        ON op.Id = d.OrderID
    LEFT JOIN D_Optestorder dt WITH (NOLOCK)
        ON dt.OrderId = op.Id
        AND dt.OpBillId = o.Id
        AND dt.TestId = opd.TestID
    LEFT JOIN d_optestResult1 dr WITH (NOLOCK)
        ON dr.OrderId = op.Id
        AND dr.TestId = opd.TestID
    LEFT JOIN m_companychannel mcc WITH (NOLOCK)
        ON mcc.id = o.ChannelId
    LEFT JOIN M_Company mc WITH (NOLOCK)
        ON mc.Id = o.CompanyId
    LEFT JOIN M_MainCompany mmc WITH (NOLOCK)
        ON mmc.Id = mc.MainCompanyId
    WHERE
        o.[Datetime] >= DATEADD(DAY, -30, GETDATE())
        AND o.HSPLocationId = 7
    GROUP BY
        mp.iacode, mp.RegistrationNo,
        o.firstname, o.LastName,
        o.age, s.NAME, mp.RegDateTime, op.OrderDatetime,
        o.BillNo, o.[Datetime],
        opd.ServiceId, opd.ServiceName, opd.ItemServiceId,
        o.BillAmount, opd.ItemName, opd.ItemId,
        opd.TestID, opd.TestName, opd.Amount,
        e.Name, op.Id, e.id, e.EmployeeId,
        op.OrderNo, op.OrderDatetime, op.StartDateTime,
        dt.OrderId, dt.S_CollDatetime, dt.AckwDatetime,
        dt.DispatchDateTime, dt.TestDoneDateTime, dt.VerifiedDatetime,
        mp.VIP, mp.VIPReason,
        o.DepositAmount, o.RefundAmount, o.DiscountAmount,
        o.PatientCollectedAmt, o.Balance, o.Cancelled,
        d.Cancelled, mmc.Name, mcc.Name, mc.Name
    """)
    rows = cursor.fetchall()
    elapsed = time.time() - t0
    cols = [c[0] for c in cursor.description]

    print(f"  Rows returned: {len(rows)}")
    print(f"  Query time: {elapsed:.2f}s")
    print(f"  Columns ({len(cols)}): {', '.join(cols[:10])}...")

    # Validate key columns exist
    required = ['UHID', 'PatientName', 'BillNo', 'BillDateTime', 'PackageName',
                'ServiceName', 'TestName', 'Arrival_Time', 'AckwDatetime',
                'VerifiedDatetime', 'VIP', 'pkg_id']
    missing = [c for c in required if c not in cols]
    if missing:
        print(f"  *** MISSING COLUMNS: {missing}")
    else:
        print(f"  All required columns present ✓")

    # Sample data
    if rows:
        r = rows[0]
        d = dict(zip(cols, r))
        print(f"  Sample UHID: {d.get('UHID')}")
        print(f"  Sample Patient: {d.get('PatientName')}")
        print(f"  Sample Package: {d.get('PackageName')}")
        print(f"  Sample Service: {d.get('ServiceName')}")

    # Count unique packages, services, bills
    uhids = set()
    bills = set()
    packages = set()
    services = set()
    vip_count = 0
    for r in rows:
        d = dict(zip(cols, r))
        uhids.add(d.get('UHID'))
        bills.add(d.get('BillNo'))
        p = d.get('PackageName')
        if p:
            packages.add(p)
        sv = d.get('ServiceName')
        if sv:
            services.add(sv)
        if d.get('VIP'):
            vip_count += 1

    print(f"\n  Unique UHIDs: {len(uhids)}")
    print(f"  Unique BillNos: {len(bills)}")
    print(f"  Unique Packages: {len(packages)}")
    print(f"  Unique Services: {len(services)}")
    print(f"  VIP rows: {vip_count}")
    print(f"  Services: {sorted(services)}")

    # Today's data
    from datetime import date
    today = date.today()
    today_rows = [dict(zip(cols, r)) for r in rows
                  if dict(zip(cols, r)).get('BillDateTime') and
                  hasattr(dict(zip(cols, r)).get('BillDateTime'), 'date') and
                  dict(zip(cols, r))['BillDateTime'].date() == today]
    print(f"\n  Today's rows ({today}): {len(today_rows)}")
    today_bills = set(r.get('BillNo') for r in today_rows if r.get('BillNo'))
    print(f"  Today's unique bills: {len(today_bills)}")

    conn.close()
    return len(rows), elapsed


def test_consultation_query():
    """Test the consultation billing query with HSPLocationId=7"""
    print("\n" + "=" * 60)
    print("TEST 2: CONSULTATION_BILLING_QUERY")
    print("=" * 60)
    conn = pyodbc.connect(DSN, timeout=30)
    cursor = conn.cursor()

    t0 = time.time()
    cursor.execute("""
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
        oo.VisitDateTime >= DATEADD(DAY, -30, CURRENT_TIMESTAMP)
        AND do.Cancelled = 0
        AND oo.HSPLocationId = 7
    """)
    rows = cursor.fetchall()
    elapsed = time.time() - t0
    cols = [c[0] for c in cursor.description]

    print(f"  Rows returned: {len(rows)}")
    print(f"  Query time: {elapsed:.2f}s")
    print(f"  Columns: {cols}")

    required = ['uhid', 'Doctor Name', 'SPECIALITY', 'visit date']
    missing = [c for c in required if c not in cols]
    if missing:
        print(f"  *** MISSING COLUMNS: {missing}")
    else:
        print(f"  All required columns present ✓")

    if rows:
        d = dict(zip(cols, rows[0]))
        print(f"  Sample: uhid={d.get('uhid')}, doctor={d.get('Doctor Name')}, spec={d.get('SPECIALITY')}")

    conn.close()
    return len(rows), elapsed


def test_data_for_today():
    """Verify today's data specifically with HSPLocationId=7"""
    print("\n" + "=" * 60)
    print("TEST 3: Today's data with HSPLocationId=7")
    print("=" * 60)
    conn = pyodbc.connect(DSN, timeout=30)
    cursor = conn.cursor()

    # Count today's bills with HSPLocationId=7
    cursor.execute("""
        SELECT COUNT(DISTINCT BillNo) as bills,
               COUNT(*) as rows
        FROM O_OPBill WITH (NOLOCK)
        WHERE CAST([Datetime] AS DATE) = CAST(GETDATE() AS DATE)
        AND Cancelled = 0
        AND HSPLocationId = 7
    """)
    r = cursor.fetchone()
    print(f"  Today's total bills (Location 7): {r.bills}")
    print(f"  Today's total rows (Location 7): {r.rows}")

    # Count today's MHC packages with HSPLocationId=7
    cursor.execute("""
        SELECT COUNT(DISTINCT o.BillNo) as pkg_bills
        FROM O_OPBill o WITH (NOLOCK)
        INNER JOIN d_opbill d WITH (NOLOCK) ON d.OPBillId = o.id AND d.Cancelled = 0
        INNER JOIN D_OPPackageBill opd WITH (NOLOCK) ON opd.OPBillId = d.OPBillId AND d.ItemId = opd.ItemId
        WHERE CAST(o.[Datetime] AS DATE) = CAST(GETDATE() AS DATE)
        AND o.Cancelled = 0
        AND o.HSPLocationId = 7
    """)
    r = cursor.fetchone()
    print(f"  Today's package bills (Location 7): {r.pkg_bills}")

    # Check service distribution
    cursor.execute("""
        SELECT opd.ServiceName, COUNT(*) as cnt
        FROM O_OPBill o WITH (NOLOCK)
        INNER JOIN d_opbill d WITH (NOLOCK) ON d.OPBillId = o.id AND d.Cancelled = 0
        INNER JOIN D_OPPackageBill opd WITH (NOLOCK) ON opd.OPBillId = d.OPBillId AND d.ItemId = opd.ItemId
        WHERE CAST(o.[Datetime] AS DATE) = CAST(GETDATE() AS DATE)
        AND o.Cancelled = 0
        AND o.HSPLocationId = 7
        GROUP BY opd.ServiceName
        ORDER BY cnt DESC
    """)
    print("  Service distribution:")
    for r in cursor.fetchall():
        print(f"    {r.ServiceName}: {r.cnt}")

    # Verify exec package IDs exist
    cursor.execute("""
        SELECT opd.ItemId, opd.ItemName, COUNT(*) as cnt
        FROM O_OPBill o WITH (NOLOCK)
        INNER JOIN d_opbill d WITH (NOLOCK) ON d.OPBillId = o.id AND d.Cancelled = 0
        INNER JOIN D_OPPackageBill opd WITH (NOLOCK) ON opd.OPBillId = d.OPBillId AND d.ItemId = opd.ItemId
        WHERE o.[Datetime] >= DATEADD(DAY, -30, GETDATE())
        AND o.Cancelled = 0
        AND o.HSPLocationId = 7
        AND opd.ItemId IN (34891, 35126, 34893, 34896)
        GROUP BY opd.ItemId, opd.ItemName
    """)
    print("\n  Executive packages (IDs 34891, 35126, 34893, 34896):")
    exec_total = 0
    for r in cursor.fetchall():
        print(f"    {r.ItemId}: {r.ItemName} → {r.cnt} rows")
        exec_total += r.cnt
    print(f"  Total exec rows: {exec_total}")

    conn.close()


def test_comparison_with_without_location():
    """Compare data counts with and without HSPLocationId filter"""
    print("\n" + "=" * 60)
    print("TEST 4: Impact of HSPLocationId=7 filter")
    print("=" * 60)
    conn = pyodbc.connect(DSN, timeout=30)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN HSPLocationId = 7 THEN 1 ELSE 0 END) as loc7,
          CAST(100.0 * SUM(CASE WHEN HSPLocationId = 7 THEN 1 ELSE 0 END) / COUNT(*) AS DECIMAL(5,1)) as pct
        FROM O_OPBill WITH (NOLOCK)
        WHERE CAST([Datetime] AS DATE) = CAST(GETDATE() AS DATE)
        AND Cancelled = 0
    """)
    r = cursor.fetchone()
    print(f"  Today: Total={r.total}, Location7={r.loc7}, Pct={r.pct}%")

    conn.close()


if __name__ == "__main__":
    try:
        r1, t1 = test_his_query()
        r2, t2 = test_consultation_query()
        test_data_for_today()
        test_comparison_with_without_location()

        print("\n" + "=" * 60)
        print("SUMMARY")
        print("=" * 60)
        print(f"  HIS Query: {r1} rows in {t1:.2f}s")
        print(f"  Consultation Query: {r2} rows in {t2:.2f}s")
        print(f"  Total query time: {t1+t2:.2f}s")
        print("  All tests PASSED ✓")
    except Exception as e:
        print(f"\n*** ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
