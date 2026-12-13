from pydantic import BaseModel, EmailStr, Field

class CenterCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str | None
    address: str | None = None
    
    
class CenterUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    phone: str | None = None
    address: str |None = None
    
class CenterResponse(BaseModel):
    id: int
    name: str 
    email: EmailStr
    phone: str | None
    address: str | None
    is_active: bool
    
    model_config = {"from_attributes": True}