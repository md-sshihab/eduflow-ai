
from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    center_name: str = Field(min_length=2, max_length=150)
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    center_id: int | None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TeacherAccountCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)
    qualification: str | None = Field(default=None, max_length=150)
    specialization: str | None = Field(default=None, max_length=150)
    experience: int = Field(default=0, ge=0)
    bio: str | None = None
    phone: str | None = Field(default=None, max_length=20)
