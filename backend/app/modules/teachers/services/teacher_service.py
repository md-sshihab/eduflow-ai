from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.auth.models.user import User
from app.modules.teachers.repositories import teacher_repository


async def create_teacher(
    db: AsyncSession,
    teacher_data,
    current_user: User
):
    center_id = current_user.center_id

    if center_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Center context is required"
        )

    user_result = await db.get(User, teacher_data.user_id)

    if not user_result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user_result.role != "teacher":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must have teacher role"
        )

    if user_result.center_id != center_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User belongs to another center"
        )

    existing = await teacher_repository.get_teacher_by_user_id(
        db,
        teacher_data.user_id,
        center_id
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Teacher profile already exists"
        )

    return await teacher_repository.create_teacher(
        db,
        {
            "center_id": center_id,
            **teacher_data.model_dump()
        }
    )


async def get_teachers(
    db: AsyncSession,
    current_user: User
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Center context is required"
        )

    return await teacher_repository.get_all_teachers(
        db,
        current_user.center_id
    )


async def get_teacher(
    db: AsyncSession,
    teacher_id: int,
    current_user: User
):
    teacher = await teacher_repository.get_teacher_by_id(
        db,
        teacher_id,
        current_user.center_id
    )

    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Teacher not found"
        )

    return teacher


async def update_teacher(
    db: AsyncSession,
    teacher_id: int,
    update_data,
    current_user: User
):
    teacher = await get_teacher(db, teacher_id, current_user)

    return await teacher_repository.update_teacher(
        db,
        teacher,
        update_data.model_dump(exclude_unset=True)
    )


async def delete_teacher(
    db: AsyncSession,
    teacher_id: int,
    current_user: User
):
    teacher = await get_teacher(db, teacher_id, current_user)

    await teacher_repository.delete_teacher(db, teacher)

    return {"message": "Teacher deleted successfully"}