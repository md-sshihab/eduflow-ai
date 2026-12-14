from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student
from app.modules.students.schemas.student import (
    StudentCreate,
    StudentUpdate,
)
from app.modules.students.repositories import student_repository


async def create_student(
    db: AsyncSession,
    student_data: StudentCreate,
    center_id: int,
):
    result = await db.execute(
        select(Student).where(
            Student.student_id == student_data.student_id,
            Student.center_id == center_id,
        )
    )

    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Student ID already exists in this center",
        )

    student = student_data.model_dump()
    student["center_id"] = center_id

    return await student_repository.create_student(db, student)


async def get_students(db: AsyncSession, current_user):
    if current_user.role == "super_admin":
        return await student_repository.get_all_students(db)

    return await student_repository.get_all_students(
        db,
        current_user.center_id,
    )


async def get_student(
    db: AsyncSession,
    student_id: int,
    current_user,
):
    center_id = (
        None if current_user.role == "super_admin"
        else current_user.center_id
    )

    student = await student_repository.get_student_by_id(
        db,
        student_id,
        center_id,
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    return student


async def update_student(
    db: AsyncSession,
    student_id: int,
    current_user,
    update_data: StudentUpdate,
):
    center_id = (
        None if current_user.role == "super_admin"
        else current_user.center_id
    )

    student = await student_repository.get_student_by_id(
        db,
        student_id,
        center_id,
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    data = update_data.model_dump(exclude_unset=True)

    return await student_repository.update_student(
        db,
        student,
        data,
    )


async def delete_student(
    db: AsyncSession,
    student_id: int,
    current_user,
):
    center_id = (
        None if current_user.role == "super_admin"
        else current_user.center_id
    )

    student = await student_repository.get_student_by_id(
        db,
        student_id,
        center_id,
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    await student_repository.delete_student(db, student)

    return {"message": "Student deactivated successfully"}



async def get_my_profile(db: AsyncSession, current_user):
    result = await db.execute(
        select(Student).where(
            Student.user_id == current_user.id,
            Student.center_id == current_user.center_id,
            Student.is_active == True,
        )
    )

    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student profile not found",
        )

    return student
