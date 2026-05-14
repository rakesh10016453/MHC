# =============================================================================
# Patients Routes
# =============================================================================
from fastapi import APIRouter, Query
from app.controllers import patients_controller as ctrl

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.get("/drilldown")
async def drilldown(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    uhid: str | None = Query(None),
    type: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_patient_drilldown(startDate, endDate, uhid, type, loc)


@router.get("/vip")
async def vip(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_patients(startDate, endDate)
