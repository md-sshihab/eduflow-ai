from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


AttendanceStatus = Literal["present", "absent", "late", "excused"]


class AttendanceCreate(BaseModel):
    student_id: int
    batch_id: int
    attendance_date: date
    status: AttendanceStatus
    remarks: str | None = Field(default=None, max_length=255)


class AttendanceUpdate(BaseModel):
    status: AttendanceStatus | None = None
    remarks: str | None = Field(default=None, max_length=255)


class AttendanceResponse(BaseModel):
    id: int
    center_id: int
    student_id: int
    batch_id: int
    attendance_date: date
    status: AttendanceStatus
    remarks: str | None

    model_config = {"from_attributes": True}