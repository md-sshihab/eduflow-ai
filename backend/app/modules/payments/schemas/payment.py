from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


PaymentMethod = Literal["cash", "bank", "mobile_banking"]


class PaymentCreate(BaseModel):
    fee_id: int
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    payment_method: PaymentMethod
    transaction_id: str | None = Field(default=None, max_length=100)
    note: str | None = Field(default=None, max_length=255)


class PaymentResponse(BaseModel):
    id: int
    center_id: int
    fee_id: int
    amount: Decimal
    payment_method: PaymentMethod
    transaction_id: str | None
    note: str | None
    paid_at: datetime

    model_config = {"from_attributes": True}