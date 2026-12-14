from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.fees.models.fee import Fee
from app.modules.fees.schemas.fee import FeeCreate, FeePayment
from app.modules.fees.repositories import fee_repository
from app.modules.students.repositories import student_repository
from app.modules.batches.repositories import batch_repository


async def create_fee(
    db: AsyncSession,
    data: FeeCreate,
    center_id: int
):
    student = await student_repository.get_student_by_id(
        db, data.student_id, center_id
    )

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    batch = await batch_repository.get_batch_by_id(
        db, data.batch_id, center_id
    )

    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    fee = Fee(
        center_id=center_id,
        student_id=data.student_id,
        batch_id=data.batch_id,
        title=data.title,
        total_amount=data.total_amount,
        paid_amount=0,
        due_date=data.due_date,
        status="unpaid"
    )

    return await fee_repository.create_fee(db, fee)


async def get_fees(
    db: AsyncSession,
    center_id: int,
    student_id: int | None = None,
    batch_id: int | None = None
):
    return await fee_repository.get_all_fees(
        db, center_id, student_id, batch_id
    )


async def get_fee(
    db: AsyncSession,
    fee_id: int,
    center_id: int
):
    fee = await fee_repository.get_fee_by_id(db, fee_id, center_id)

    if not fee:
        raise HTTPException(status_code=404, detail="Fee not found")

    return fee


async def make_payment(
    db: AsyncSession,
    fee_id: int,
    center_id: int,
    data: FeePayment
):
    # Use the same transaction-safe payment flow as the Payments module.
    from app.modules.payments.schemas.payment import PaymentCreate
    from app.modules.payments.services import payment_service

    payment_data = PaymentCreate(
        fee_id=fee_id,
        amount=data.amount,
        payment_method="cash"
    )

    await payment_service.create_payment(
        db, payment_data, center_id
    )

    # Preserve the existing FeeResponse API contract.
    return await get_fee(db, fee_id, center_id)