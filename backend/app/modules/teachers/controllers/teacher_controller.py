from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.auth.models.user import User
from app.modules.teachers.schemas.teacher import (
    TeacherCreate,
    TeacherUpdate,
    TeacherResponse
)
from app.modules.teachers.services import teacher_service


router = APIRouter(
    prefix="/teachers",
    tags=["Teachers"]
)


@router.post(
    "/",
    response_model=TeacherResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_teacher(
    teacher_data: TeacherCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    return await teacher_service.create_teacher(
        db,
        teacher_data,
        current_user
    )


@router.get(
    "/",
    response_model=list[TeacherResponse]
)
async def get_teachers(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await teacher_service.get_teachers(
        db,
        current_user
    )


@router.get(
    "/{teacher_id}",
    response_model=TeacherResponse
)
async def get_teacher(
    teacher_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await teacher_service.get_teacher(
        db,
        teacher_id,
        current_user
    )


@router.patch(
    "/{teacher_id}",
    response_model=TeacherResponse
)
async def update_teacher(
    teacher_id: int,
    update_data: TeacherUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    return await teacher_service.update_teacher(
        db,
        teacher_id,
        update_data,
        current_user
    )


@router.delete(
    "/{teacher_id}",
    status_code=status.HTTP_200_OK
)
async def delete_teacher(
    teacher_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    return await teacher_service.delete_teacher(
        db,
        teacher_id,
        current_user
    )