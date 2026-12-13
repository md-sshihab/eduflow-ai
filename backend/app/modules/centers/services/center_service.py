from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.centers.schemas.center import CenterCreate, CenterUpdate
from app.modules.centers.repositories import center_repository


async def create_center(db: AsyncSession, center_data: CenterCreate):
    existing_center = await center_repository.get_center_by_email(
        db, center_data.email
    )

    if existing_center:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Center email already exists"
        )

    return await center_repository.create_center(
        db,
        center_data.model_dump()
    )



async def get_center(
    db: AsyncSession,
    center_id: int,
    current_user=None
):
    center = await center_repository.get_center_by_id(db, center_id)

    if not center or not center.is_active:
        raise HTTPException(
            status_code=404,
            detail="Center not found"
        )

    if (
        current_user
        and current_user.role != "super_admin"
        and current_user.center_id != center.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access another center"
        )

    return center



async def get_centers(db: AsyncSession):
    centers = await center_repository.get_all_centers(db)
    return [center for center in centers if center.is_active]


async def update_center(
    db: AsyncSession,
    center_id: int,
    update_data: CenterUpdate,
    current_user
):
    center = await get_center(db, center_id, current_user)

    data = update_data.model_dump(exclude_unset=True)

    return await center_repository.update_center(db, center, data)


async def delete_center(
    db: AsyncSession,
    center_id: int,
    current_user
):
    center = await get_center(db, center_id, current_user)

    center.is_active = False
    await db.commit()
    await db.refresh(center)

    return {"message": "Center deactivated successfully"}
