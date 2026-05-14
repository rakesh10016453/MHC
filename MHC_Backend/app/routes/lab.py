# =============================================================================
# Lab Routes
# =============================================================================
from fastapi import APIRouter, Query
from app.controllers import lab_controller as ctrl

router = APIRouter(prefix="/api/lab", tags=["Lab"])


@router.get("/dashboard")
async def lab_dashboard(
    uhid: str | None = Query(None),
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_lab_dashboard(uhid, startDate, endDate)


@router.get("/vip")
async def vip_lab(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_lab(startDate, endDate)
