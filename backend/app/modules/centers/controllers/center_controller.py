from fastapi import APIRouter , Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.centers.schemas.center import (
    CenterCreate,
    CenterResponse,
    CenterUpdate
)
from app.modules.centers.services import center_service
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.auth.models.user import User
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.auth import get_current_user

router = APIRouter(prefix="/centers",tags=["Centers"])

@router.post("/", response_model=CenterResponse, status_code=201)
async def create_center(
    center_data: CenterCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin")
    )
):
    return await center_service.create_center(db, center_data)

@router.get("/", response_model=list[CenterResponse])
async def get_centers(db: AsyncSession = Depends(get_db)):
    return await center_service.get_centers(db)


@router.get("/{center_id}", response_model=CenterResponse)
async def get_center(
    center_id: int,
    db: AsyncSession = Depends(get_db)
):
    return await center_service.get_center(db, center_id)


@router.patch("/{center_id}", response_model=CenterResponse)
async def update_center(
    center_id: int,
    update_data: CenterUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin", "center_admin")
    )
):
    return await center_service.update_center(
        db, center_id, update_data, current_user
    )

@router.delete("/{center_id}")
async def delete_center(
    center_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin")
    )
):
    return await center_service.delete_center(
        db, center_id, current_user
    )