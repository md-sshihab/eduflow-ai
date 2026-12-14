from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.auth.models.user import User

from app.modules.students.schemas.student import (
    StudentCreate,
    StudentUpdate,
    StudentResponse,
)
from app.modules.students.services import student_service


router = APIRouter(prefix="/students", tags=["Students"])


@router.post("/", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(
    student_data: StudentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    return await student_service.create_student(
        db, student_data, current_user.center_id
    )


# Keep /me before /{student_id}
@router.get("/me", response_model=StudentResponse)
async def get_my_profile(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("student")),
):
    return await student_service.get_my_profile(db, current_user)


@router.get("/", response_model=list[StudentResponse])
async def get_students(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    ),
):
    return await student_service.get_students(db, current_user)


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(
    student_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    ),
):
    return await student_service.get_student(
        db, student_id, current_user
    )


@router.patch("/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: int,
    update_data: StudentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    return await student_service.update_student(
        db, student_id, current_user, update_data
    )


@router.delete("/{student_id}")
async def delete_student(
    student_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    return await student_service.delete_student(
        db, student_id, current_user
    )
