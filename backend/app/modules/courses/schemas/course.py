
from pydantic import BaseModel, Field


class CourseCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    duration: str | None = Field(default=None, max_length=50)


class CourseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None
    duration: str | None = Field(default=None, max_length=50)


class CourseResponse(BaseModel):
    id: int
    center_id: int
    name: str
    description: str | None
    duration: str | None
    is_active: bool

    model_config = {"from_attributes": True}
