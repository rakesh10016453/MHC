import pyodbc

conn = pyodbc.connect(
    'DRIVER={ODBC Driver 18 for SQL Server};'
    'SERVER=10.10.102.119,1433;'
    'DATABASE=HISTREE_AIG_LIVE;'
    'UID=AIG_TABLEAU;'
    'PWD=ySRU7m95dW9jYkV;'
    'TrustServerCertificate=yes;'
    'Encrypt=optional;',
    timeout=30,
)
cursor = conn.cursor()

# 1. Find tables with HSPLocationId
print("=== Tables with HSPLocationId ===")
cursor.execute(
    "SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS "
    "WHERE COLUMN_NAME LIKE '%HSPLocation%' OR COLUMN_NAME LIKE '%LocationId%' "
    "ORDER BY TABLE_NAME"
)
for row in cursor.fetchall():
    print(f"  {row.TABLE_NAME}.{row.COLUMN_NAME}")

# 2. Verify O_OPBill has HSPLocationId
print("\n=== O_OPBill columns with 'Location' ===")
cursor.execute(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS "
    "WHERE TABLE_NAME = 'O_OPBill' AND COLUMN_NAME LIKE '%Location%'"
)
for row in cursor.fetchall():
    print(f"  {row.COLUMN_NAME}")

# 3. Check what HSPLocationId=7 means
print("\n=== Distinct HSPLocationId values from O_OPBill (top 20) ===")
cursor.execute(
    "SELECT TOP 20 HSPLocationId, COUNT(*) AS cnt "
    "FROM O_OPBill WITH (NOLOCK) "
    "WHERE [Datetime] >= DATEADD(DAY, -30, GETDATE()) "
    "GROUP BY HSPLocationId ORDER BY cnt DESC"
)
for row in cursor.fetchall():
    print(f"  HSPLocationId={row.HSPLocationId} → {row.cnt} rows")

# 4. Check o_opvisit for HSPLocationId
print("\n=== o_opvisit columns with 'Location' ===")
cursor.execute(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS "
    "WHERE TABLE_NAME = 'o_opvisit' AND COLUMN_NAME LIKE '%Location%'"
)
for row in cursor.fetchall():
    print(f"  {row.COLUMN_NAME}")

# 5. Count rows with HSPLocationId=7 vs total for last 30 days
print("\n=== Row count comparison (last 30 days) ===")
cursor.execute(
    "SELECT "
    "  COUNT(*) AS total, "
    "  SUM(CASE WHEN HSPLocationId = 7 THEN 1 ELSE 0 END) AS loc7 "
    "FROM O_OPBill WITH (NOLOCK) "
    "WHERE [Datetime] >= DATEADD(DAY, -30, GETDATE()) AND Cancelled = 0"
)
row = cursor.fetchone()
print(f"  Total: {row.total}, HSPLocationId=7: {row.loc7}")

conn.close()
