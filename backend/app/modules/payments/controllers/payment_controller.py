from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.payments.schemas.payment import (
    PaymentCreate,
    PaymentResponse
)
from app.modules.payments.services import payment_service


router = APIRouter(prefix="/payments", tags=["Payments"])


@router.post(
    "/",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_payment(
    data: PaymentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await payment_service.create_payment(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[PaymentResponse])
async def get_payments(
    fee_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await payment_service.get_payments(
        db, current_user.center_id, fee_id
    )


@router.get("/{payment_id}", response_model=PaymentResponse)
async def get_payment(
    payment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await payment_service.get_payment(
        db, payment_id, current_user.center_id
    )