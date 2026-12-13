
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student


async def create_student(db: AsyncSession, student_data: dict):
    student = Student(**student_data)

    db.add(student)
    await db.commit()
    await db.refresh(student)

    return student


async def get_student_by_id(
    db: AsyncSession,
    student_id: int,
    center_id: int | None = None
):
    query = select(Student).where(
        Student.id == student_id,
        Student.is_active.is_(True)
    )

    if center_id is not None:
        query = query.where(Student.center_id == center_id)

    result = await db.execute(query)

    return result.scalar_one_or_none()




async def get_all_students(
    db: AsyncSession,
    center_id: int | None = None
):
    query = select(Student).where(Student.is_active.is_(True))

    if center_id is not None:
        query = query.where(Student.center_id == center_id)

    result = await db.execute(
        query.order_by(Student.id.desc())
    )

    return result.scalars().all()



async def update_student(
    db: AsyncSession,
    student: Student,
    update_data: dict
):
    for key, value in update_data.items():
        setattr(student, key, value)

    await db.commit()
    await db.refresh(student)

    return student


async def delete_student(db: AsyncSession, student: Student):
    student.is_active = False
    await db.commit()
    await db.refresh(student)
    return student