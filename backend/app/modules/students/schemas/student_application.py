from datetime import date, datetime
from pydantic import BaseModel, EmailStr, Field


class StudentApplicationCreate(BaseModel):
    center_id: int = Field(gt=0)
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)
    phone: str = Field(min_length=5, max_length=20)
    date_of_birth: date | None = None
    guardian_name: str | None = Field(default=None, max_length=150)
    guardian_phone: str | None = Field(default=None, max_length=20)


class StudentApplicationResponse(BaseModel):
    id: int
    center_id: int
    full_name: str
    email: EmailStr
    phone: str
    date_of_birth: date | None
    guardian_name: str | None
    guardian_phone: str | None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
