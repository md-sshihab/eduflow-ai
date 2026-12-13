from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


FeeStatus = Literal["unpaid", "partial", "paid"]


class FeeCreate(BaseModel):
    student_id: int
    batch_id: int
    title: str = Field(min_length=2, max_length=150)
    total_amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    due_date: date


class FeePayment(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)


class FeeResponse(BaseModel):
    id: int
    center_id: int
    student_id: int
    batch_id: int
    title: str
    total_amount: Decimal
    paid_amount: Decimal
    due_date: date
    status: FeeStatus

    model_config = {"from_attributes": True}