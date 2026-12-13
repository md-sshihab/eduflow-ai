from pydantic import BaseModel, Field


class TeacherCreate(BaseModel):
    user_id: int

    qualification: str | None = Field(
        default=None,
        max_length=150
    )

    specialization: str | None = Field(
        default=None,
        max_length=150
    )

    experience: int = Field(
        default=0,
        ge=0
    )

    bio: str | None = None

    phone: str | None = Field(
        default=None,
        max_length=20
    )


class TeacherUpdate(BaseModel):
    qualification: str | None = Field(
        default=None,
        max_length=150
    )

    specialization: str | None = Field(
        default=None,
        max_length=150
    )

    experience: int | None = Field(
        default=None,
        ge=0
    )

    bio: str | None = None

    phone: str | None = Field(
        default=None,
        max_length=20
    )


class TeacherResponse(BaseModel):
    id: int
    center_id: int
    user_id: int
    qualification: str | None
    specialization: str | None
    experience: int
    bio: str | None
    phone: str | None

    model_config = {"from_attributes": True}