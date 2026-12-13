from datetime import date

from pydantic import BaseModel, Field, EmailStr


class StudentCreate(BaseModel):
    student_id: str = Field(min_length=1, max_length=50)
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=20)
    date_of_birth: date | None = None
    guardian_name: str | None = Field(default=None, max_length=150)
    guardian_phone: str | None = Field(default=None, max_length=20)


class StudentUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, min_length=5, max_length=20)
    date_of_birth: date | None = None
    guardian_name: str | None = Field(default=None, max_length=150)
    guardian_phone: str | None = Field(default=None, max_length=20)


class StudentResponse(BaseModel):
    id: int
    center_id: int
    user_id: int | None
    student_id: str
    full_name: str
    email: EmailStr
    phone: str
    date_of_birth: date | None
    guardian_name: str | None
    guardian_phone: str | None

    model_config = {"from_attributes": True}
