# =============================================================================
# Consultation Routes
# =============================================================================
from fastapi import APIRouter, Query
from app.controllers import consultation_controller as ctrl

router = APIRouter(prefix="/api/consultation", tags=["Consultation"])


@router.get("/")
async def consultations(
    uhid: str | None = Query(None),
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_consultations(uhid, startDate, endDate)
