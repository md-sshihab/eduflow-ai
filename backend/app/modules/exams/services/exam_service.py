from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.exams.models.exam import Exam
from app.modules.exams.schemas.exam import ExamCreate, ExamUpdate
from app.modules.exams.repositories import exam_repository
from app.modules.batches.repositories import batch_repository


async def create_exam(
    db: AsyncSession,
    data: ExamCreate,
    center_id: int
):
    batch = await batch_repository.get_batch_by_id(
        db, data.batch_id, center_id
    )

    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    if data.pass_marks > data.total_marks:
        raise HTTPException(
            status_code=400,
            detail="Pass marks cannot exceed total marks"
        )

    exam = Exam(
        center_id=center_id,
        batch_id=data.batch_id,
        title=data.title,
        description=data.description,
        exam_date=data.exam_date,
        total_marks=data.total_marks,
        pass_marks=data.pass_marks
    )

    return await exam_repository.create_exam(db, exam)


async def get_exams(
    db: AsyncSession,
    center_id: int,
    batch_id: int | None = None
):
    return await exam_repository.get_all_exams(
        db, center_id, batch_id
    )


async def get_exam(
    db: AsyncSession,
    exam_id: int,
    center_id: int
):
    exam = await exam_repository.get_exam_by_id(
        db, exam_id, center_id
    )

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    return exam


async def update_exam(
    db: AsyncSession,
    exam_id: int,
    center_id: int,
    data: ExamUpdate
):
    exam = await get_exam(db, exam_id, center_id)

    update_data = data.model_dump(exclude_unset=True)

    total_marks = update_data.get("total_marks", exam.total_marks)
    pass_marks = update_data.get("pass_marks", exam.pass_marks)

    if pass_marks > total_marks:
        raise HTTPException(
            status_code=400,
            detail="Pass marks cannot exceed total marks"
        )

    for key, value in update_data.items():
        setattr(exam, key, value)

    return await exam_repository.update_exam(db, exam)


async def delete_exam(
    db: AsyncSession,
    exam_id: int,
    center_id: int
):
    exam = await get_exam(db, exam_id, center_id)

    await exam_repository.delete_exam(db, exam)

    return {"message": "Exam deleted successfully"}