from sqlalchemy import String, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base

class User(Base):
    __tablename__="users"
    
    id: Mapped[int]=mapped_column(primary_key=True,index=True)
    
    
    center_id:Mapped[int | None]=mapped_column(ForeignKey("centers.id"),nullable=False)
    
    full_name:Mapped[str]=mapped_column(String(150),nullable=False)
    
    email:Mapped[str]=mapped_column(String(255),unique=True,nullable=False,index=True)
    
    hashed_password:Mapped[str]=mapped_column(String(255),nullable=False)
    
    role:Mapped[str]=mapped_column(String(30),default="student",nullable=False)
    
    is_active:Mapped[bool]=mapped_column(Boolean,default=True,nullable=False)
    
    