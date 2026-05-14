from contextlib import asynccontextmanager
import asyncio
from datetime import date, datetime
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config.database import close_pools, get_pg_pool
from app.config.settings import get_settings
from app.routes import consultation, dashboard, executive, lab, nonexecutive, patients, tests

logger = __import__('logging').getLogger("mhc")

# Locations to pre-warm (facility IDs used in the UI)
_WARMUP_LOCATIONS = [7, 9]


async def _warm_cache():
    """Pre-populate the query cache on startup so first user load is fast."""
    from app.controllers.dashboard_controller import get_summary as dash_summary
    from app.controllers.executive_controller import get_executive_summary as exec_summary
    from app.controllers.nonexecutive_controller import get_non_executive_summary as nonexec_summary

    today = date.today().isoformat()
    try:
        for loc in _WARMUP_LOCATIONS:
            await asyncio.gather(
                dash_summary(today, today, None, loc),
                exec_summary(today, today, loc),
                nonexec_summary(today, today, loc),
            )
            logger.info("Cache warmed for location %s", loc)
    except Exception as exc:
        logger.warning("Cache warm-up failed (non-fatal): %s", exc)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await get_pg_pool()
    # Start cache warm-up in the background — don't block startup
    asyncio.create_task(_warm_cache())
    yield
    await close_pools()


app = FastAPI(
    title="MHC Dashboard API",
    version="1.0.0",
    lifespan=lifespan,
)

settings = get_settings()
allowed_origins = [
    origin.strip()
    for origin in settings.FRONTEND_URL.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(patients.router)
app.include_router(lab.router)
app.include_router(tests.router)
app.include_router(executive.router)
app.include_router(nonexecutive.router)
app.include_router(consultation.router)


@app.get("/api/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


_DIST = Path(__file__).resolve().parents[2] / "MHC_Frontend" / "dist"

if _DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=str(_DIST / "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def spa_fallback(full_path: str):
        """Serve index.html for all non-API routes (React Router SPA)."""
        return FileResponse(_DIST / "index.html")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
