from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student
from app.modules.teachers.models.teacher import Teacher
from app.modules.courses.models.course import Course
from app.modules.batches.models.batch import Batch


async def get_dashboard_counts(
    db: AsyncSession,
    center_id: int,
) -> dict:

    student_result = await db.execute(
        select(func.count(Student.id)).where(
            Student.center_id == center_id
        )
    )

    teacher_result = await db.execute(
        select(func.count(Teacher.id)).where(
            Teacher.center_id == center_id
        )
    )

    course_result = await db.execute(
        select(func.count(Course.id)).where(
            Course.center_id == center_id
        )
    )

    batch_result = await db.execute(
        select(func.count(Batch.id)).where(
            Batch.center_id == center_id
        )
    )

    return {
        "total_students": student_result.scalar_one(),
        "total_teachers": teacher_result.scalar_one(),
        "total_courses": course_result.scalar_one(),
        "total_batches": batch_result.scalar_one(),
    }
    
from datetime import date
from sqlalchemy import and_

from app.modules.attendance.models.attendance import Attendance
from app.modules.batches.models.batch import Batch
from sqlalchemy import select, func, or_


async def get_today_summary(
    db: AsyncSession,
    center_id: int,
) -> dict:

    today = date.today()

    present_result = await db.execute(
        select(func.count(Attendance.id)).where(
            Attendance.center_id == center_id,
            Attendance.attendance_date == today,
            Attendance.status == "present",
        )
    )

    batch_result = await db.execute(
        select(Batch).where(
            Batch.center_id == center_id,
            Batch.is_active.is_(True),
            Batch.start_date <= today,
            or_(
                Batch.end_date.is_(None),
                Batch.end_date >= today,
            ),
        )
    )

    batches = batch_result.scalars().all()

    return {
        "present_students": present_result.scalar_one(),
        "upcoming_classes": len(batches),
    }