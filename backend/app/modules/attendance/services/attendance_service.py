from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.attendance.models.attendance import Attendance
from app.modules.attendance.schemas.attendance import (
    AttendanceCreate,
    AttendanceUpdate
)
from app.modules.attendance.repositories import attendance_repository
from app.modules.students.repositories import student_repository
from app.modules.batches.repositories import batch_repository


async def create_attendance(
    db: AsyncSession,
    data: AttendanceCreate,
    center_id: int
):
    # Verify student belongs to this center
    student = await student_repository.get_student_by_id(
        db, data.student_id, center_id
    )

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Verify batch belongs to this center
    batch = await batch_repository.get_batch_by_id(
        db, data.batch_id, center_id
    )

    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    attendance = Attendance(
        center_id=center_id,
        student_id=data.student_id,
        batch_id=data.batch_id,
        attendance_date=data.attendance_date,
        status=data.status,
        remarks=data.remarks
    )

    return await attendance_repository.create_attendance(db, attendance)


async def get_attendance_records(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    return await attendance_repository.get_all_attendance(
        db, center_id, student_id, batch_id
    )


async def get_attendance(
    db: AsyncSession,
    attendance_id: int,
    center_id: int
):
    attendance = await attendance_repository.get_attendance_by_id(
        db, attendance_id, center_id
    )

    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance not found")

    return attendance


async def update_attendance(
    db: AsyncSession,
    attendance_id: int,
    center_id: int,
    data: AttendanceUpdate
):
    attendance = await get_attendance(db, attendance_id, center_id)

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(attendance, key, value)

    return await attendance_repository.update_attendance(db, attendance)


async def delete_attendance(
    db: AsyncSession,
    attendance_id: int,
    center_id: int
):
    attendance = await get_attendance(db, attendance_id, center_id)

    await attendance_repository.delete_attendance(db, attendance)

    return {"message": "Attendance deleted successfully"}