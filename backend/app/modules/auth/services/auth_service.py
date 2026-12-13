
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.auth.models.user import User
from app.modules.auth.schemas.user import UserRegister
from app.modules.centers.models.center import Center

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)


async def register_user(
    db: AsyncSession,
    user_data: UserRegister
):
    # Check existing email
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )

    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    try:
        # Create coaching center
        new_center = Center(
            name=user_data.center_name,
            email=user_data.email
        )

        db.add(new_center)

        # Generate center ID
        await db.flush()

        # Create center admin
        new_user = User(
            full_name=user_data.full_name,
            email=user_data.email,
            hashed_password=hash_password(user_data.password),
            role="center_admin",
            center_id=new_center.id
        )

        db.add(new_user)

        # Save center and user together
        await db.commit()
        await db.refresh(new_user)

        return new_user

    except Exception:
        await db.rollback()
        raise


async def login_user(
    db: AsyncSession,
    email: str,
    password: str
):
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == email)
    )

    user = result.scalar_one_or_none()

    # Verify email and password
    if not user or not verify_password(
        password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Check account status
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    # Generate JWT token
    token = create_access_token({
        "sub": str(user.id),
        "role": user.role,
        "center_id": user.center_id
    })

    return {
        "access_token": token,
        "token_type": "bearer"
    }
