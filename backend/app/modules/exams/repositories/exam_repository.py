from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.exams.models.exam import Exam


async def create_exam(db: AsyncSession, exam: Exam):
    db.add(exam)
    await db.commit()
    await db.refresh(exam)
    return exam


async def get_exam_by_id(
    db: AsyncSession,
    exam_id: int,
    center_id: int
):
    result = await db.execute(
        select(Exam).where(
            Exam.id == exam_id,
            Exam.center_id == center_id
        )
    )
    return result.scalar_one_or_none()


async def get_all_exams(
    db: AsyncSession,
    center_id: int,
    batch_id: int | None = None
):
    query = select(Exam).where(
        Exam.center_id == center_id
    )

    if batch_id is not None:
        query = query.where(Exam.batch_id == batch_id)

    query = query.order_by(Exam.exam_date.desc())

    result = await db.execute(query)
    return result.scalars().all()


async def update_exam(db: AsyncSession, exam: Exam):
    await db.commit()
    await db.refresh(exam)
    return exam


async def delete_exam(db: AsyncSession, exam: Exam):
    await db.delete(exam)
    await db.commit()
    return True