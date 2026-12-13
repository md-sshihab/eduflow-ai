from datetime import date
from pydantic import BaseModel, Field


class BatchCreate(BaseModel):
    course_id: int
    name: str = Field(min_length=2, max_length=150)
    start_date: date
    end_date: date | None = None
    schedule: str | None = Field(default=None, max_length=255)


class BatchUpdate(BaseModel):
    course_id: int | None = None
    name: str | None = Field(default=None, min_length=2, max_length=150)
    start_date: date | None = None
    end_date: date | None = None
    schedule: str | None = Field(default=None, max_length=255)


class BatchResponse(BaseModel):
    id: int
    center_id: int
    course_id: int
    name: str
    start_date: date
    end_date: date | None
    schedule: str | None
    is_active: bool

    model_config = {"from_attributes": True}