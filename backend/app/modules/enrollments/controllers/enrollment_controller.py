from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles

from app.modules.enrollments.schemas.enrollment import (
    EnrollmentCreate,
    EnrollmentUpdate,
    EnrollmentResponse
)
from app.modules.enrollments.services import enrollment_service


router = APIRouter(
    prefix="/enrollments",
    tags=["Enrollments"]
)


@router.post(
    "/",
    response_model=EnrollmentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_enrollment(
    data: EnrollmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    return await enrollment_service.create_enrollment(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[EnrollmentResponse])
async def get_enrollments(
    student_id: int | None = None,
    batch_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    return await enrollment_service.get_enrollments(
        db,
        current_user.center_id,
        student_id,
        batch_id
    )


@router.get("/{enrollment_id}", response_model=EnrollmentResponse)
async def get_enrollment(
    enrollment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    return await enrollment_service.get_enrollment(
        db, enrollment_id, current_user.center_id
    )


@router.patch("/{enrollment_id}", response_model=EnrollmentResponse)
async def update_enrollment(
    enrollment_id: int,
    data: EnrollmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    return await enrollment_service.update_enrollment(
        db, enrollment_id, current_user.center_id, data
    )


@router.delete("/{enrollment_id}")
async def delete_enrollment(
    enrollment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    return await enrollment_service.delete_enrollment(
        db, enrollment_id, current_user.center_id
    )