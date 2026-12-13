from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.fees.models.fee import Fee


async def create_fee(db: AsyncSession, fee: Fee):
    db.add(fee)
    await db.commit()
    await db.refresh(fee)
    return fee


async def get_fee_by_id(
    db: AsyncSession,
    fee_id: int,
    center_id: int
):
    result = await db.execute(
        select(Fee).where(
            Fee.id == fee_id,
            Fee.center_id == center_id
        )
    )
    return result.scalar_one_or_none()


async def get_all_fees(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    query = select(Fee).where(Fee.center_id == center_id)

    if student_id is not None:
        query = query.where(Fee.student_id == student_id)

    if batch_id is not None:
        query = query.where(Fee.batch_id == batch_id)

    query = query.order_by(Fee.due_date.desc())

    result = await db.execute(query)
    return result.scalars().all()


async def update_fee(db: AsyncSession, fee: Fee):
    await db.commit()
    await db.refresh(fee)
    return fee