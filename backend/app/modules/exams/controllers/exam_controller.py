from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.exams.schemas.exam import (
    ExamCreate,
    ExamUpdate,
    ExamResponse
)
from app.modules.exams.services import exam_service


router = APIRouter(prefix="/exams", tags=["Exams"])


@router.post(
    "/",
    response_model=ExamResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_exam(
    data: ExamCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_service.create_exam(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[ExamResponse])
async def get_exams(
    batch_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher", "student")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_service.get_exams(
        db, current_user.center_id, batch_id
    )


@router.get("/{exam_id}", response_model=ExamResponse)
async def get_exam(
    exam_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher", "student")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_service.get_exam(
        db, exam_id, current_user.center_id
    )


@router.patch("/{exam_id}", response_model=ExamResponse)
async def update_exam(
    exam_id: int,
    data: ExamUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_service.update_exam(
        db, exam_id, current_user.center_id, data
    )


@router.delete("/{exam_id}")
async def delete_exam(
    exam_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_service.delete_exam(
        db, exam_id, current_user.center_id
    )