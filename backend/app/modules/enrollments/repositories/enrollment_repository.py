from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.enrollments.models.enrollment import Enrollment


async def create_enrollment(
    db: AsyncSession,
    enrollment_data: dict
):
    enrollment = Enrollment(**enrollment_data)

    db.add(enrollment)
    await db.commit()
    await db.refresh(enrollment)

    return enrollment


async def get_enrollment_by_id(
    db: AsyncSession,
    enrollment_id: int,
    center_id: int
):
    query = select(Enrollment).where(
        Enrollment.id == enrollment_id,
        Enrollment.center_id == center_id
    )

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_existing_enrollment(
    db: AsyncSession,
    student_id: int,
    batch_id: int,
    center_id: int
):
    query = select(Enrollment).where(
        Enrollment.student_id == student_id,
        Enrollment.batch_id == batch_id,
        Enrollment.center_id == center_id
    )

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_all_enrollments(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    query = select(Enrollment).where(
        Enrollment.center_id == center_id
    )

    if student_id is not None:
        query = query.where(
            Enrollment.student_id == student_id
        )

    if batch_id is not None:
        query = query.where(
            Enrollment.batch_id == batch_id
        )

    result = await db.execute(query)
    return result.scalars().all()


async def update_enrollment(
    db: AsyncSession,
    enrollment: Enrollment,
    update_data: dict
):
    for key, value in update_data.items():
        setattr(enrollment, key, value)

    await db.commit()
    await db.refresh(enrollment)

    return enrollment


async def delete_enrollment(
    db: AsyncSession,
    enrollment: Enrollment
):
    await db.delete(enrollment)
    await db.commit()

    return {"message": "Enrollment deleted successfully"}