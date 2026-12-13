from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.payments.models.payment import Payment


async def create_payment(db: AsyncSession, payment: Payment):
    db.add(payment)
    await db.commit()
    await db.refresh(payment)
    return payment


async def get_payment_by_id(
    db: AsyncSession,
    payment_id: int,
    center_id: int
):
    result = await db.execute(
        select(Payment).where(
            Payment.id == payment_id,
            Payment.center_id == center_id
        )
    )
    return result.scalar_one_or_none()


async def get_all_payments(
    db: AsyncSession,
    center_id: int,
    fee_id: int | None = None
):
    query = select(Payment).where(
        Payment.center_id == center_id
    )

    if fee_id is not None:
        query = query.where(Payment.fee_id == fee_id)

    query = query.order_by(Payment.paid_at.desc())

    result = await db.execute(query)
    return result.scalars().all()