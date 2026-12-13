from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class ExamCreate(BaseModel):
    batch_id: int
    title: str = Field(min_length=2, max_length=150)
    description: str | None = None
    exam_date: date
    total_marks: Decimal = Field(gt=0, max_digits=8, decimal_places=2)
    pass_marks: Decimal = Field(gt=0, max_digits=8, decimal_places=2)


class ExamUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None
    exam_date: date | None = None
    total_marks: Decimal | None = Field(
        default=None, gt=0, max_digits=8, decimal_places=2
    )
    pass_marks: Decimal | None = Field(
        default=None, gt=0, max_digits=8, decimal_places=2
    )


class ExamResponse(BaseModel):
    id: int
    center_id: int
    batch_id: int
    title: str
    description: str | None
    exam_date: date
    total_marks: Decimal
    pass_marks: Decimal

    model_config = {"from_attributes": True}