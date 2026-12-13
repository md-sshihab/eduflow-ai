from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.fees.schemas.fee import (
    FeeCreate,
    FeePayment,
    FeeResponse
)
from app.modules.fees.services import fee_service


router = APIRouter(prefix="/fees", tags=["Fees"])


@router.post(
    "/",
    response_model=FeeResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_fee(
    data: FeeCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await fee_service.create_fee(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[FeeResponse])
async def get_fees(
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

    return await fee_service.get_fees(
        db, current_user.center_id, student_id, batch_id
    )


@router.get("/{fee_id}", response_model=FeeResponse)
async def get_fee(
    fee_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin", "teacher")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await fee_service.get_fee(
        db, fee_id, current_user.center_id
    )


@router.post("/{fee_id}/payments", response_model=FeeResponse)
async def make_payment(
    fee_id: int,
    data: FeePayment,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await fee_service.make_payment(
        db, fee_id, current_user.center_id, data
    )