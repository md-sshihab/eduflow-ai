from decimal import Decimal

from pydantic import BaseModel, Field


class ExamResultCreate(BaseModel):
    exam_id: int
    student_id: int

    marks_obtained: Decimal = Field(
        ge=0,
        max_digits=8,
        decimal_places=2
    )


class ExamResultUpdate(BaseModel):
    marks_obtained: Decimal = Field(
        ge=0,
        max_digits=8,
        decimal_places=2
    )


class ExamResultResponse(BaseModel):
    id: int
    center_id: int
    exam_id: int
    student_id: int
    marks_obtained: Decimal
    grade: str
    result_status: str

    model_config = {"from_attributes": True}