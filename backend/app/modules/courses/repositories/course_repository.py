
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.courses.models.course import Course


async def create_course(db: AsyncSession, data: dict):
    course = Course(**data)
    db.add(course)
    await db.commit()
    await db.refresh(course)
    return course


async def get_course_by_id(db: AsyncSession, course_id: int, center_id: int):
    result = await db.execute(
        select(Course).where(
            Course.id == course_id,
            Course.center_id == center_id,
            Course.is_active.is_(True)
        )
    )
    return result.scalar_one_or_none()


async def get_all_courses(db: AsyncSession, center_id: int):
    result = await db.execute(
        select(Course).where(
            Course.center_id == center_id,
            Course.is_active.is_(True)
        ).order_by(Course.id.desc())
    )
    return result.scalars().all()


async def update_course(db: AsyncSession, course: Course, data: dict):
    for key, value in data.items():
        setattr(course, key, value)

    await db.commit()
    await db.refresh(course)
    return course


async def delete_course(db: AsyncSession, course: Course):
    course.is_active = False
    await db.commit()
    await db.refresh(course)
    return course
