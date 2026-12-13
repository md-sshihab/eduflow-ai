from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.batches.schemas.batch import (
    BatchCreate,
    BatchUpdate,
    BatchResponse
)
from app.modules.batches.services import batch_service


router = APIRouter(prefix="/batches", tags=["Batches"])


@router.post(
    "/",
    response_model=BatchResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_batch(
    data: BatchCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await batch_service.create_batch(
        db, data, current_user.center_id
    )


@router.get("/", response_model=list[BatchResponse])
async def get_batches(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await batch_service.get_batches(db, current_user.center_id)


@router.get("/{batch_id}", response_model=BatchResponse)
async def get_batch(
    batch_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await batch_service.get_batch(
        db, batch_id, current_user.center_id
    )


@router.patch("/{batch_id}", response_model=BatchResponse)
async def update_batch(
    batch_id: int,
    data: BatchUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await batch_service.update_batch(
        db, batch_id, current_user.center_id, data
    )


@router.delete("/{batch_id}")
async def delete_batch(
    batch_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if current_user.center_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Select a center first")

    return await batch_service.delete_batch(
        db, batch_id, current_user.center_id
    )