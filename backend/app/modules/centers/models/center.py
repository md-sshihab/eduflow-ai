from sqlalchemy import String , Boolean
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base

class Center(Base):
    __tablename__="centers"
    
    id: Mapped[int]=mapped_column(primary_key=True,index=True)
    
    name: Mapped[str]=mapped_column(String(150),nullable=False)
    
    email: Mapped[str]=mapped_column(String(255),unique=True,nullable=False)
    
    phone: Mapped[str]=mapped_column(String(20),nullable=True)
    
    address:Mapped[str]=mapped_column(String(255),nullable=True)
    
    is_active:Mapped[bool]=mapped_column(Boolean,default=True,nullable=False)
    
    