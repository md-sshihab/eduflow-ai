from pydantic import BaseModel, EmailStr, Field


class TeacherApplicationCreate(BaseModel):
    center_id: int = Field(gt=0)
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)

    qualification: str | None = Field(default=None, max_length=150)
    specialization: str | None = Field(default=None, max_length=150)
    experience: int = Field(default=0, ge=0)
    bio: str | None = None
    phone: str | None = Field(default=None, max_length=20)


class TeacherApplicationResponse(BaseModel):
    id: int
    center_id: int
    full_name: str
    email: EmailStr
    qualification: str | None
    specialization: str | None
    experience: int
    bio: str | None
    phone: str | None
    status: str
    created_at: object

    model_config = {"from_attributes": True}
