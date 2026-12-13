from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.centers.models.center import Center

async def get_center_by_id(db: AsyncSession, center_id: int):
    result = await db.execute(select(Center).where (Center.id == center_id))
    return result.scalar_one_or_none()

async def get_center_by_email(db:AsyncSession, email: str):
    result = await db.execute(select(Center).where(Center.email == email))
    return result.scalar_one_or_none()

async def get_all_center ( db: AsyncSession):
    result = await db.execute(select(Center).order_by(Center.id.desc()))
    return result.scalars().all()

async def create_center(db: AsyncSession, center_date: dict):
    center = Center(**center_date)
    db.add(center)
    await db.commit()
    await db.refresh()
    return center

async def update_center(db: AsyncSession, center:Center, update_data: dict):
    for key, value in update_data.items():
        setattr(center, key, value)
        
        await db.commit()
        await db.refresh()
        
        return center
    

async def delete_center(db: AsyncSession, center: Center):
    await db.delete(center)
    await db.commit()
    
    
