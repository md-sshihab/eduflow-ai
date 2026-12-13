from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.teachers.models.teacher import Teacher


async def create_teacher(
    db: AsyncSession,
    teacher_data: dict
):
    teacher = Teacher(**teacher_data)

    db.add(teacher)
    await db.commit()
    await db.refresh(teacher)

    return teacher


async def get_teacher_by_id(
    db: AsyncSession,
    teacher_id: int,
    center_id: int
):
    result = await db.execute(
        select(Teacher).where(
            Teacher.id == teacher_id,
            Teacher.center_id == center_id
        )
    )

    return result.scalar_one_or_none()


async def get_teacher_by_user_id(
    db: AsyncSession,
    user_id: int,
    center_id: int
):
    result = await db.execute(
        select(Teacher).where(
            Teacher.user_id == user_id,
            Teacher.center_id == center_id
        )
    )

    return result.scalar_one_or_none()


async def get_all_teachers(
    db: AsyncSession,
    center_id: int
):
    result = await db.execute(
        select(Teacher).where(
            Teacher.center_id == center_id
        )
    )

    return result.scalars().all()


async def update_teacher(
    db: AsyncSession,
    teacher: Teacher,
    update_data: dict
):
    for key, value in update_data.items():
        setattr(teacher, key, value)

    await db.commit()
    await db.refresh(teacher)

    return teacher


async def delete_teacher(
    db: AsyncSession,
    teacher: Teacher
):
    await db.delete(teacher)
    await db.commit()