from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.core.security import hash_password
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.auth.models.user import User
from app.modules.auth.schemas.user import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
)
from app.modules.auth.services.auth_service import register_user, login_user
from app.modules.teachers.models.teacher import Teacher
from app.modules.teachers.models.teacher_application import TeacherApplication
from app.modules.teachers.schemas.teacher_application import (
    TeacherApplicationCreate,
    TeacherApplicationResponse,
)
from app.modules.teachers.schemas.teacher import TeacherResponse


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db),
):
    return await register_user(db, user_data)


@router.post("/login", response_model=TokenResponse)
async def login(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db),
):
    return await login_user(db, user_data.email, user_data.password)


@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user


@router.post(
    "/teacher-applications",
    response_model=TeacherApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def submit_teacher_application(
    data: TeacherApplicationCreate,
    db: AsyncSession = Depends(get_db),
):
    center = await db.get(
        __import__("app.modules.centers.models.center", fromlist=["Center"]).Center,
        data.center_id,
    )
    if not center or not center.is_active:
        raise HTTPException(status_code=404, detail="Coaching center not found")

    existing_user = await db.execute(
        select(User).where(User.email == data.email)
    )
    if existing_user.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    existing_application = await db.execute(
        select(TeacherApplication).where(
            TeacherApplication.email == data.email,
            TeacherApplication.status == "pending",
        )
    )
    if existing_application.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="A pending application already exists for this email",
        )

    application = TeacherApplication(
        center_id=data.center_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        qualification=data.qualification,
        specialization=data.specialization,
        experience=data.experience,
        bio=data.bio,
        phone=data.phone,
        status="pending",
    )

    db.add(application)
    await db.commit()
    await db.refresh(application)
    return application


@router.get(
    "/teacher-applications",
    response_model=list[TeacherApplicationResponse],
)
async def get_teacher_applications(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    query = select(TeacherApplication).where(
        TeacherApplication.status == "pending"
    )

    if current_user.role != "super_admin":
        query = query.where(
            TeacherApplication.center_id == current_user.center_id
        )

    query = query.order_by(TeacherApplication.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post(
    "/teacher-applications/{application_id}/approve",
    response_model=TeacherResponse,
)
async def approve_teacher_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    application = await db.get(TeacherApplication, application_id)

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    if current_user.role != "super_admin":
        if application.center_id != current_user.center_id:
            raise HTTPException(status_code=403, detail="Access denied")

    if application.status != "pending":
        raise HTTPException(
            status_code=409,
            detail="This application has already been processed",
        )

    result = await db.execute(
        select(User).where(User.email == application.email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="This email is already registered",
        )

    try:
        user = User(
            center_id=application.center_id,
            full_name=application.full_name,
            email=application.email,
            hashed_password=application.hashed_password,
            role="teacher",
            is_active=True,
        )
        db.add(user)
        await db.flush()

        teacher = Teacher(
            center_id=application.center_id,
            user_id=user.id,
            qualification=application.qualification,
            specialization=application.specialization,
            experience=application.experience,
            bio=application.bio,
            phone=application.phone,
        )
        db.add(teacher)

        application.status = "approved"

        await db.commit()
        await db.refresh(teacher)
        return teacher

    except Exception:
        await db.rollback()
        raise


@router.post(
    "/teacher-applications/{application_id}/reject",
    response_model=TeacherApplicationResponse,
)
async def reject_teacher_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    ),
):
    application = await db.get(TeacherApplication, application_id)

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    if current_user.role != "super_admin":
        if application.center_id != current_user.center_id:
            raise HTTPException(status_code=403, detail="Access denied")

    if application.status != "pending":
        raise HTTPException(
            status_code=409,
            detail="This application has already been processed",
        )

    application.status = "rejected"
    await db.commit()
    await db.refresh(application)
    return application
