from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.fees.models.fee import Fee


async def check_fee_status(
    db: AsyncSession,
    student_id: int,
    center_id: int
):
    result = await db.execute(
        select(
            func.count(Fee.id).label("total_fees"),
            func.coalesce(func.sum(Fee.total_amount), 0).label("total_amount"),
            func.coalesce(func.sum(Fee.paid_amount), 0).label("paid_amount")
        ).where(
            Fee.student_id == student_id,
            Fee.center_id == center_id
        )
    )

    record = result.one()

    total_amount = record.total_amount
    paid_amount = record.paid_amount
    due_amount = total_amount - paid_amount

    return {
        "success": True,
        "student_id": student_id,
        "total_fees": record.total_fees,
        "total_amount": str(total_amount),
        "paid_amount": str(paid_amount),
        "due_amount": str(due_amount)
    }
    