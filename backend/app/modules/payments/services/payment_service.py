from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.fees.models.fee import Fee
from app.modules.payments.models.payment import Payment
from app.modules.payments.schemas.payment import PaymentCreate
from app.modules.payments.repositories import payment_repository


async def create_payment(
    db: AsyncSession,
    data: PaymentCreate,
    center_id: int
):
    # Find fee belonging to this center
    result = await db.execute(
        select(Fee).where(
            Fee.id == data.fee_id,
            Fee.center_id == center_id
        ).with_for_update()
    )

    fee = result.scalar_one_or_none()

    if not fee:
        raise HTTPException(
            status_code=404,
            detail="Fee not found"
        )

    # Calculate remaining due
    due_amount = fee.total_amount - fee.paid_amount

    if data.amount > due_amount:
        raise HTTPException(
            status_code=400,
            detail="Payment exceeds due amount"
        )

    # Create payment history record
    payment = Payment(
        center_id=center_id,
        fee_id=data.fee_id,
        amount=data.amount,
        payment_method=data.payment_method,
        transaction_id=data.transaction_id,
        note=data.note
    )

    # Update fee payment information
    fee.paid_amount += data.amount

    if fee.paid_amount == fee.total_amount:
        fee.status = "paid"
    else:
        fee.status = "partial"

    try:
        db.add(payment)
        await db.commit()
        await db.refresh(payment)

    except Exception:
        await db.rollback()
        raise

    return payment


async def get_payments(
    db: AsyncSession,
    center_id: int,
    fee_id: int | None = None
):
    return await payment_repository.get_all_payments(
        db, center_id, fee_id
    )


async def get_payment(
    db: AsyncSession,
    payment_id: int,
    center_id: int
):
    payment = await payment_repository.get_payment_by_id(
        db, payment_id, center_id
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    return payment