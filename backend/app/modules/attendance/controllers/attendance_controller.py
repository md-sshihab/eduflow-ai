from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.attendance.schemas.attendance import (
    AttendanceCreate,
    AttendanceUpdate,
    AttendanceResponse
)
from app.modules.attendance.services import attendance_service


router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post(
    "/",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_attendance(
    data: AttendanceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await attendance_service.create_attendance(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[AttendanceResponse])
async def get_attendance_records(
    student_id: int | None = None,
    batch_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await attendance_service.get_attendance_records(
        db,
        current_user.center_id,
        student_id,
        batch_id
    )


@router.get("/{attendance_id}", response_model=AttendanceResponse)
async def get_attendance(
    attendance_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await attendance_service.get_attendance(
        db, attendance_id, current_user.center_id
    )


@router.patch("/{attendance_id}", response_model=AttendanceResponse)
async def update_attendance(
    attendance_id: int,
    data: AttendanceUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await attendance_service.update_attendance(
        db, attendance_id, current_user.center_id, data
    )


@router.delete("/{attendance_id}")
async def delete_attendance(
    attendance_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await attendance_service.delete_attendance(
        db, attendance_id, current_user.center_id
    )