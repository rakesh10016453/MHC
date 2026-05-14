# =============================================================================
# Non-Executive Routes
# =============================================================================
from typing import Annotated

from fastapi import APIRouter, Query
from app.controllers import nonexecutive_controller as ctrl

router = APIRouter(prefix="/api/non-executive", tags=["Non-Executive"])


@router.get("/summary")
async def summary(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_non_executive_summary(startDate, endDate, loc)


@router.get("/package-count")
async def package_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_non_executive_package_count(startDate, endDate, loc)


@router.get("/test-count")
async def test_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    service: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_non_executive_test_count(startDate, endDate, service, loc)


@router.get("/daywise-count")
async def daywise_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    period: str | None = Query(None),
    loc: int | None = Query(None),
    packageName: Annotated[list[str] | None, Query()] = None,
):
    return await ctrl.get_non_executive_daywise_count(startDate, endDate, period, packageName, loc)
