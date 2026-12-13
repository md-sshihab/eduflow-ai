from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.batches.models.batch import Batch


async def create_batch(db: AsyncSession, batch: Batch):
    db.add(batch)
    await db.commit()
    await db.refresh(batch)
    return batch


async def get_batch_by_id(
    db: AsyncSession,
    batch_id: int,
    center_id: int
):
    result = await db.execute(
        select(Batch).where(
            Batch.id == batch_id,
            Batch.center_id == center_id,
            Batch.is_active.is_(True)
        )
    )
    return result.scalar_one_or_none()


async def get_all_batches(db: AsyncSession, center_id: int):
    result = await db.execute(
        select(Batch)
        .where(
            Batch.center_id == center_id,
            Batch.is_active.is_(True)
        )
        .order_by(Batch.id.desc())
    )
    return result.scalars().all()


async def update_batch(db: AsyncSession, batch: Batch):
    await db.commit()
    await db.refresh(batch)
    return batch


async def delete_batch(db: AsyncSession, batch: Batch):
    batch.is_active = False
    await db.commit()
    return True