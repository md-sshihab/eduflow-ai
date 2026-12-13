from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.attendance.models.attendance import Attendance


async def create_attendance(db: AsyncSession, attendance: Attendance):
    db.add(attendance)
    await db.commit()
    await db.refresh(attendance)
    return attendance


async def get_attendance_by_id(
    db: AsyncSession,
    attendance_id: int,
    center_id: int
):
    result = await db.execute(
        select(Attendance).where(
            Attendance.id == attendance_id,
            Attendance.center_id == center_id
        )
    )
    return result.scalar_one_or_none()


async def get_all_attendance(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    query = select(Attendance).where(
        Attendance.center_id == center_id
    )

    if student_id is not None:
        query = query.where(Attendance.student_id == student_id)

    if batch_id is not None:
        query = query.where(Attendance.batch_id == batch_id)

    query = query.order_by(Attendance.attendance_date.desc())

    result = await db.execute(query)
    return result.scalars().all()


async def update_attendance(db: AsyncSession, attendance: Attendance):
    await db.commit()
    await db.refresh(attendance)
    return attendance


async def delete_attendance(db: AsyncSession, attendance: Attendance):
    await db.delete(attendance)
    await db.commit()
    return True