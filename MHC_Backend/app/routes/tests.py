# =============================================================================
# Tests Routes
# =============================================================================
from fastapi import APIRouter, Query
from app.controllers import tests_controller as ctrl

router = APIRouter(prefix="/api/tests", tags=["Tests"])


@router.get("/drilldown")
async def drilldown(
    uhid: str | None = Query(None),
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_test_drilldown(uhid, startDate, endDate, loc)


@router.get("/drilldown-by-test")
async def drilldown_by_test(
    testName: str | None = Query(None),
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_test_drilldown_by_test(testName, startDate, endDate)
