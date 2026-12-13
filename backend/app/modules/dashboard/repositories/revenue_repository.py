from datetime import datetime, timedelta, timezone

from sqlalchemy import select, func, extract
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.payments.models.payment import Payment


async def get_monthly_revenue(
    db: AsyncSession,
    center_id: int,
) -> list:

    now = datetime.now(timezone.utc)
    year = now.year

    result = await db.execute(
        select(
            extract("month", Payment.paid_at).label("month"),
            func.sum(Payment.amount).label("revenue"),
        )
        .where(
            Payment.center_id == center_id,
            extract("year", Payment.paid_at) == year,
        )
        .group_by(extract("month", Payment.paid_at))
        .order_by(extract("month", Payment.paid_at))
    )

    rows = result.all()

    return [
        {
            "month": int(row.month),
            "revenue": float(row.revenue or 0),
        }
        for row in rows
    ]