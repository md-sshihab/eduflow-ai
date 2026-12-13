
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.schemas.user import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse
)
from app.modules.auth.services.auth_service import (
    register_user,
    login_user
)
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.models.user import User
from app.modules.auth.dependencies.permissions import require_roles


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=201
)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    return await register_user(db, user_data)


@router.post("/login", response_model=TokenResponse)
async def login(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    return await login_user(
        db,
        user_data.email,
        user_data.password
    )


@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user
