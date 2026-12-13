from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


EnrollmentStatus = Literal["active", "completed", "cancelled"]


class EnrollmentCreate(BaseModel):
    student_id: int
    batch_id: int
    enrollment_date: date = Field(default_factory=date.today)


class EnrollmentUpdate(BaseModel):
    status: EnrollmentStatus


class EnrollmentResponse(BaseModel):
    id: int
    center_id: int
    student_id: int
    batch_id: int
    enrollment_date: date
    status: EnrollmentStatus

    model_config = {"from_attributes": True}