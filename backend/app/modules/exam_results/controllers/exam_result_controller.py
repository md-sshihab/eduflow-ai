from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.exam_results.schemas.exam_result import (
    ExamResultCreate,
    ExamResultUpdate,
    ExamResultResponse
)
from app.modules.exam_results.services import exam_result_service


router = APIRouter(
    prefix="/exam-results",
    tags=["Exam Results"]
)


@router.post(
    "/",
    response_model=ExamResultResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_exam_result(
    data: ExamResultCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_result_service.create_exam_result(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[ExamResultResponse])
async def get_exam_results(
    exam_id: int | None = None,
    student_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher", "student")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    # Student role should only see their own result.
    if current_user.role == "student":
        from fastapi import HTTPException
        raise HTTPException(
            status_code=403,
            detail="Student-specific result access requires student profile mapping"
        )

    return await exam_result_service.get_exam_results(
        db, current_user.center_id, exam_id, student_id
    )


@router.get("/{result_id}", response_model=ExamResultResponse)
async def get_exam_result(
    result_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_result_service.get_exam_result(
        db, result_id, current_user.center_id
    )


@router.patch("/{result_id}", response_model=ExamResultResponse)
async def update_exam_result(
    result_id: int,
    data: ExamResultUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_result_service.update_exam_result(
        db, result_id, current_user.center_id, data
    )


@router.delete("/{result_id}")
async def delete_exam_result(
    result_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await exam_result_service.delete_exam_result(
        db, result_id, current_user.center_id
    )