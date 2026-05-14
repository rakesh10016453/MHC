# =============================================================================
# Dashboard Routes
# =============================================================================
from typing import Annotated

from fastapi import APIRouter, Query
from app.controllers import dashboard_controller as ctrl

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
async def summary(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    type: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_summary(startDate, endDate, type, loc)


@router.get("/package-count")
async def package_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_package_count(startDate, endDate, loc)


@router.get("/test-count")
async def test_count(
    service: Annotated[list[str] | None, Query()] = None,
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    loc: int | None = Query(None),
):
    return await ctrl.get_test_count(service, startDate, endDate, loc)


@router.get("/daywise-count")
async def daywise_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
    period: str | None = Query(None),
    loc: int | None = Query(None),
    packageName: Annotated[list[str] | None, Query()] = None,
):
    return await ctrl.get_daywise_count(startDate, endDate, period, packageName, loc)


@router.get("/vip/summary")
async def vip_summary(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_summary(startDate, endDate)


@router.get("/vip/package-count")
async def vip_package_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_package_count(startDate, endDate)


@router.get("/vip/test-count")
async def vip_test_count(
    service: Annotated[list[str] | None, Query()] = None,
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_test_count(service, startDate, endDate)


@router.get("/vip/daywise-count")
async def vip_daywise_count(
    startDate: str | None = Query(None),
    endDate: str | None = Query(None),
):
    return await ctrl.get_vip_daywise_count(startDate, endDate)
