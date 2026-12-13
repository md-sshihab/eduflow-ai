from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.exam_results.models.exam_result import ExamResult


async def create_exam_result(
    db: AsyncSession,
    result_data: dict
):
    result = ExamResult(**result_data)

    db.add(result)
    await db.commit()
    await db.refresh(result)

    return result


async def get_exam_result_by_id(
    db: AsyncSession,
    result_id: int,
    center_id: int
):
    query = select(ExamResult).where(
        ExamResult.id == result_id,
        ExamResult.center_id == center_id
    )

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_exam_result_by_student(
    db: AsyncSession,
    exam_id: int,
    student_id: int,
    center_id: int
):
    query = select(ExamResult).where(
        ExamResult.exam_id == exam_id,
        ExamResult.student_id == student_id,
        ExamResult.center_id == center_id
    )

    result = await db.execute(query)
    return result.scalar_one_or_none()


async def get_all_exam_results(
    db: AsyncSession,
    center_id: int,
    exam_id: int | None = None,
    student_id: int | None = None
):
    query = select(ExamResult).where(
        ExamResult.center_id == center_id
    )

    if exam_id is not None:
        query = query.where(ExamResult.exam_id == exam_id)

    if student_id is not None:
        query = query.where(ExamResult.student_id == student_id)

    result = await db.execute(query)
    return result.scalars().all()


async def update_exam_result(
    db: AsyncSession,
    result: ExamResult,
    update_data: dict
):
    for key, value in update_data.items():
        setattr(result, key, value)

    await db.commit()
    await db.refresh(result)

    return result


async def delete_exam_result(
    db: AsyncSession,
    result: ExamResult
):
    await db.delete(result)
    await db.commit()

    return {"message": "Exam result deleted successfully"}