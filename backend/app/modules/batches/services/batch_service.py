from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.batches.models.batch import Batch
from app.modules.batches.schemas.batch import BatchCreate, BatchUpdate
from app.modules.batches.repositories import batch_repository
from app.modules.courses.repositories import course_repository


async def create_batch(
    db: AsyncSession,
    data: BatchCreate,
    center_id: int
):
    # Verify course belongs to this center
    course = await course_repository.get_course_by_id(
        db, data.course_id, center_id
    )

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    if data.end_date and data.end_date < data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    batch = Batch(
        center_id=center_id,
        course_id=data.course_id,
        name=data.name,
        start_date=data.start_date,
        end_date=data.end_date,
        schedule=data.schedule
    )

    return await batch_repository.create_batch(db, batch)


async def get_batches(db: AsyncSession, center_id: int):
    return await batch_repository.get_all_batches(db, center_id)


async def get_batch(
    db: AsyncSession,
    batch_id: int,
    center_id: int
):
    batch = await batch_repository.get_batch_by_id(
        db, batch_id, center_id
    )

    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    return batch


async def update_batch(
    db: AsyncSession,
    batch_id: int,
    center_id: int,
    data: BatchUpdate
):
    batch = await get_batch(db, batch_id, center_id)

    update_data = data.model_dump(exclude_unset=True)

    # Verify new course if course_id is being changed
    if "course_id" in update_data:
        course = await course_repository.get_course_by_id(
            db, update_data["course_id"], center_id
        )

        if not course:
            raise HTTPException(status_code=404, detail="Course not found")

    new_start = update_data.get("start_date", batch.start_date)
    new_end = update_data.get("end_date", batch.end_date)

    if new_end and new_end < new_start:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    for key, value in update_data.items():
        setattr(batch, key, value)

    return await batch_repository.update_batch(db, batch)


async def delete_batch(
    db: AsyncSession,
    batch_id: int,
    center_id: int
):
    batch = await get_batch(db, batch_id, center_id)
    await batch_repository.delete_batch(db, batch)

    return {"message": "Batch deactivated successfully"}