import asyncio
import aioodbc
import sys
sys.path.insert(0, r"C:\Users\10016453\Desktop\MHC_Dashboard\MHC_Backend")
from app.queries.his_queries import MHC_HIS_QUERY

async def test():
    dsn = (
        "DRIVER={ODBC Driver 18 for SQL Server};"
        "SERVER=Histdb.aigh.com,1433;"
        "DATABASE=HISTREE_AIG_LIVE;"
        "UID=AIG_TABLEAU;"
        "PWD=ySRU7m95dW9jYkV;"
        "TrustServerCertificate=yes;"
        "Encrypt=optional;"
    )
    try:
        async with aioodbc.connect(dsn=dsn, timeout=30) as conn:
            async with conn.cursor() as cur:
                days = 30
                await cur.execute(MHC_HIS_QUERY, days, days)
                cols = [c[0] for c in cur.description]
                rows = await cur.fetchall()
                print(f"Got {len(rows)} rows from full HIS query")
                if rows:
                    print("First row keys:", cols)
                    print("Sample:", dict(zip(cols, rows[0])))
    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}")

asyncio.run(test())
