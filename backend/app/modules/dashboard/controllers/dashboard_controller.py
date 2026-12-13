from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.models.user import User

from app.modules.dashboard.services.dashboard_service import (
    get_dashboard_stats,
)
from app.modules.dashboard.schemas.dashboard_schema import (
    DashboardStatsResponse,
)

from app.modules.dashboard.schemas.dashboard_schema import (
    DashboardStatsResponse,
    DashboardTodaySummaryResponse,
)
from app.modules.dashboard.schemas.revenue_schema import RevenueResponse
from app.modules.dashboard.services.dashboard_service import get_dashboard_revenue

from app.modules.dashboard.schemas.activity_schema import ActivityResponse
from app.modules.dashboard.services.dashboard_service import (
    get_dashboard_activities,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/stats",
    response_model=DashboardStatsResponse,
)
async def dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_dashboard_stats(
        db=db,
        center_id=current_user.center_id,
    )
    
@router.get(
    "/today-summary",
    response_model=DashboardTodaySummaryResponse,
)
async def dashboard_today_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.modules.dashboard.services.dashboard_service import (
        get_dashboard_today_summary,
    )

    return await get_dashboard_today_summary(
        db=db,
        center_id=current_user.center_id,
    )

@router.get("/revenue", response_model=RevenueResponse)
async def dashboard_revenue(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    revenue_data = await get_dashboard_revenue(
        db=db,
        center_id=current_user.center_id,
    )

    return {"data": revenue_data}

@router.get("/activities", response_model=ActivityResponse)
async def dashboard_activities(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    activities = await get_dashboard_activities(
        db=db,
        center_id=current_user.center_id,
    )

    return {"data": activities}

