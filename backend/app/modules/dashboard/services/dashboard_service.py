from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.dashboard.repositories.dashboard_repository import (
    get_dashboard_counts,
)


async def get_dashboard_stats(
    db: AsyncSession,
    center_id: int,
) -> dict:
    return await get_dashboard_counts(db, center_id)


from app.modules.dashboard.repositories.dashboard_repository import (
    get_today_summary,
)


async def get_dashboard_today_summary(
    db: AsyncSession,
    center_id: int,
) -> dict:
    return await get_today_summary(db, center_id)

from app.modules.dashboard.repositories.revenue_repository import (
    get_monthly_revenue,
)


async def get_dashboard_revenue(
    db: AsyncSession,
    center_id: int,
) -> list:
    return await get_monthly_revenue(db, center_id)


from app.modules.dashboard.repositories.activity_repository import (
    get_recent_activities,
)


async def get_dashboard_activities(
    db: AsyncSession,
    center_id: int,
) -> list:
    return await get_recent_activities(
        db=db,
        center_id=center_id,
        limit=10,
    )