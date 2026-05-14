import logging
import asyncio
import hashlib
import queue
import time
from datetime import date as _date
import pyodbc
import asyncpg
from app.config.settings import get_settings

settings = get_settings()
logger = logging.getLogger("mhc")

# ---------------------------------------------------------------------------
# PostgreSQL connection pool (EMR / Healthplug)
# ---------------------------------------------------------------------------
_pg_pool: asyncpg.Pool | None = None


async def get_pg_pool() -> asyncpg.Pool | None:
    global _pg_pool
    if _pg_pool is None:
        try:
            _pg_pool = await asyncpg.create_pool(
                host=settings.EMR_HOST,
                port=settings.EMR_PORT,
                database=settings.EMR_DB,
                user=settings.EMR_USER,
                password=settings.EMR_PASSWORD,
                min_size=2,
                max_size=10,
                command_timeout=60,
            )
        except Exception as exc:
            logger.warning("PostgreSQL pool unavailable: %s", exc)
            _pg_pool = None
    return _pg_pool


_emr_cache: dict[str, tuple[float, list[dict]]] = {}
_EMR_CACHE_TTL = 300  # seconds (5 minutes)


async def query_emr(sql: str, *args) -> list[dict]:
    # asyncpg requires datetime.date objects for date columns — convert ISO strings
    converted_args = tuple(
        _date.fromisoformat(a) if isinstance(a, str) and len(a) == 10 and a[4] == '-' else a
        for a in args
    )
    cache_key = hashlib.md5(f"{sql}:{converted_args}".encode()).hexdigest()
    now = time.monotonic()
    cached = _emr_cache.get(cache_key)
    if cached and now - cached[0] < _EMR_CACHE_TTL:
        return cached[1]

    pool = await get_pg_pool()
    if pool is None:
        return cached[1] if cached else []
    try:
        async with pool.acquire() as conn:
            rows = await conn.fetch(sql, *converted_args)
            result = [dict(r) for r in rows]
            _emr_cache[cache_key] = (time.monotonic(), result)
            return result
    except Exception as exc:
        logger.warning("EMR query failed: %s", exc)
        return cached[1] if cached else []


# ---------------------------------------------------------------------------
# MSSQL – synchronous pyodbc, thread pool with persistent connection pool
# ---------------------------------------------------------------------------
def _build_mssql_dsn() -> str:
    return (
        f"DRIVER={{ODBC Driver 18 for SQL Server}};"
        f"SERVER={settings.HIS_HOST},{settings.HIS_PORT};"
        f"DATABASE={settings.HIS_DB};"
        f"UID={settings.HIS_USER};"
        f"PWD={settings.HIS_PASSWORD};"
        f"TrustServerCertificate=yes;"
        f"Encrypt=optional;"
        f"Connection Timeout=30;"
    )


# Persistent MSSQL connection pool — avoids reconnect overhead on every query
_mssql_pool: queue.Queue = queue.Queue()
_MSSQL_POOL_SIZE = 4  # keep up to 4 reusable connections


def _get_mssql_connection() -> pyodbc.Connection:
    """Return a pooled connection, or open a fresh one if the pool is empty."""
    try:
        conn = _mssql_pool.get_nowait()
        # Quick liveness check
        conn.cursor().execute("SELECT 1")
        return conn
    except queue.Empty:
        pass
    except Exception:
        pass  # stale connection — fall through to create a new one
    return pyodbc.connect(_build_mssql_dsn(), timeout=30)


def _return_mssql_connection(conn: pyodbc.Connection) -> None:
    """Return a healthy connection to the pool; close it if the pool is full."""
    try:
        if _mssql_pool.qsize() < _MSSQL_POOL_SIZE:
            _mssql_pool.put_nowait(conn)
        else:
            conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass


# Query cache – prevents hammering the DB when many pages auto-refresh
_cache: dict[str, tuple[float, list[dict]]] = {}
_CACHE_TTL = 300  # seconds (5 minutes)

# Per-cache-key locks so *different* queries can run concurrently
# (asyncio is single-threaded so plain dict access is safe without a meta-lock)
_key_locks: dict[str, asyncio.Lock] = {}


def _get_key_lock(cache_key: str) -> asyncio.Lock:
    if cache_key not in _key_locks:
        _key_locks[cache_key] = asyncio.Lock()
    return _key_locks[cache_key]


def _run_mssql_query(sql: str, params: tuple | list | None) -> list[dict]:
    """Execute a MSSQL query synchronously (called from a thread)."""
    conn = _get_mssql_connection()
    try:
        cursor = conn.cursor()
        if params:
            cursor.execute(sql, *params)
        else:
            cursor.execute(sql)
        columns = [col[0] for col in cursor.description]
        rows = cursor.fetchall()
        result = [dict(zip(columns, row)) for row in rows]
        _return_mssql_connection(conn)
        return result
    except Exception:
        try:
            conn.close()
        except Exception:
            pass
        raise


async def query_his(sql: str, params: tuple | list | None = None) -> list[dict]:
    cache_key = hashlib.md5(f"{sql}:{params}".encode()).hexdigest()
    now = time.monotonic()
    cached = _cache.get(cache_key)
    if cached and now - cached[0] < _CACHE_TTL:
        return cached[1]

    # Per-key lock: concurrent requests for the *same* data wait together;
    # requests for *different* data run in parallel.
    async with _get_key_lock(cache_key):
        # Re-check after acquiring lock (another coroutine may have just filled it)
        now = time.monotonic()
        cached = _cache.get(cache_key)
        if cached and now - cached[0] < _CACHE_TTL:
            return cached[1]

        try:
            result = await asyncio.to_thread(_run_mssql_query, sql, params)
            _cache[cache_key] = (time.monotonic(), result)
            return result
        except Exception as exc:
            logger.warning("MSSQL query failed: %s", exc)
            return cached[1] if cached else []


# ---------------------------------------------------------------------------
# Lifecycle helpers
# ---------------------------------------------------------------------------
async def close_pools():
    global _pg_pool
    if _pg_pool:
        await _pg_pool.close()
        _pg_pool = None
