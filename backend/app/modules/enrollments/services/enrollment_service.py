from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student
from app.modules.batches.models.batch import Batch

from app.modules.enrollments.repositories import enrollment_repository


async def create_enrollment(
    db: AsyncSession,
    enrollment_data,
    center_id: int
):
    # Verify student belongs to this center
    student = await db.get(Student, enrollment_data.student_id)

    if not student or student.center_id != center_id:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    # Verify batch belongs to this center
    batch = await db.get(Batch, enrollment_data.batch_id)

    if not batch or batch.center_id != center_id:
        raise HTTPException(
            status_code=404,
            detail="Batch not found"
        )

    # Check duplicate enrollment
    existing = await enrollment_repository.get_existing_enrollment(
        db,
        enrollment_data.student_id,
        enrollment_data.batch_id,
        center_id
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Student is already enrolled in this batch"
        )

    if not batch.is_active:
        raise HTTPException(
            status_code=400,
            detail="Cannot enroll in an inactive batch"
        )

    return await enrollment_repository.create_enrollment(
        db,
        {
            "center_id": center_id,
            "student_id": enrollment_data.student_id,
            "batch_id": enrollment_data.batch_id,
            "enrollment_date": enrollment_data.enrollment_date,
            "status": "active"
        }
    )


async def get_enrollments(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    return await enrollment_repository.get_all_enrollments(
        db, center_id, student_id, batch_id
    )


async def get_enrollment(
    db: AsyncSession,
    enrollment_id: int,
    center_id: int
):
    enrollment = await enrollment_repository.get_enrollment_by_id(
        db, enrollment_id, center_id
    )

    if not enrollment:
        raise HTTPException(
            status_code=404,
            detail="Enrollment not found"
        )

    return enrollment


async def update_enrollment(
    db: AsyncSession,
    enrollment_id: int,
    center_id: int,
    enrollment_data
):
    enrollment = await get_enrollment(
        db, enrollment_id, center_id
    )

    return await enrollment_repository.update_enrollment(
        db,
        enrollment,
        {"status": enrollment_data.status}
    )


async def delete_enrollment(
    db: AsyncSession,
    enrollment_id: int,
    center_id: int
):
    enrollment = await get_enrollment(
        db, enrollment_id, center_id
    )

    return await enrollment_repository.delete_enrollment(
        db, enrollment
    )