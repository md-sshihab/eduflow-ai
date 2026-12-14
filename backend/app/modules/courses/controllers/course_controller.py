

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.courses.schemas.course import (
    CourseCreate, CourseUpdate, CourseResponse
)
from app.modules.courses.services import course_service


router = APIRouter(prefix="/courses", tags=["Courses"])


@router.post("/", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
async def create_course(
    data: CourseCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("center_admin", "super_admin"))
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await course_service.create_course(db, data, current_user.center_id)


@router.get("/", response_model=list[CourseResponse])
async def get_courses(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("center_admin", "super_admin"))
):
    if current_user.role == "super_admin":
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Center selection required")

    return await course_service.get_courses(db, current_user.center_id)


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(
    course_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("center_admin", "super_admin"))
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Center selection required")

    return await course_service.get_course(db, course_id, current_user.center_id)


@router.patch("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: int,
    data: CourseUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("center_admin", "super_admin"))
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Center selection required")

    return await course_service.update_course(
        db, course_id, current_user.center_id, data
    )


@router.delete("/{course_id}")
async def delete_course(
    course_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("center_admin", "super_admin"))
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Center selection required")

    return await course_service.delete_course(
        db, course_id, current_user.center_id
    )
