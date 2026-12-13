
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.courses.schemas.course import CourseCreate, CourseUpdate
from app.modules.courses.repositories import course_repository


async def create_course(db: AsyncSession, data: CourseCreate, center_id: int):
    course_data = data.model_dump()
    course_data["center_id"] = center_id

    return await course_repository.create_course(db, course_data)


async def get_courses(db: AsyncSession, center_id: int):
    return await course_repository.get_all_courses(db, center_id)


async def get_course(db: AsyncSession, course_id: int, center_id: int):
    course = await course_repository.get_course_by_id(
        db, course_id, center_id
    )

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    return course


async def update_course(
    db: AsyncSession,
    course_id: int,
    center_id: int,
    data: CourseUpdate
):
    course = await get_course(db, course_id, center_id)

    return await course_repository.update_course(
        db, course, data.model_dump(exclude_unset=True)
    )


async def delete_course(db: AsyncSession, course_id: int, center_id: int):
    course = await get_course(db, course_id, center_id)

    await course_repository.delete_course(db, course)

    return {"message": "Course deactivated successfully"}
