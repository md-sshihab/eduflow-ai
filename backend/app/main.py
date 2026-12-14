
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

import app.database.models

from app.modules.auth.controllers.auth_controller import router as auth_router
from app.modules.centers.controllers.center_controller import router as center_router
from app.modules.students.controllers.student_controller import router as student_router
from app.modules.courses.controllers.course_controller import router as course_router
from app.modules.batches.controllers.batch_controller import router as batch_router
from app.modules.attendance.controllers.attendance_controller import router as attendance_router
from app.modules.fees.controllers.fee_controller import router as fee_router
from app.modules.payments.controllers.payment_controller import router as payment_router
from app.modules.exams.controllers.exam_controller import router as exam_router

from app.modules.exam_results.controllers.exam_result_controller import (
    router as exam_result_router
)

from app.modules.enrollments.controllers.enrollment_controller import (
    router as enrollment_router
)

from app.modules.teachers.controllers.teacher_controller import router as teacher_router

from app.modules.ai_chat.controllers.chat_controller import router as ai_chat_router

from app.modules.knowledge.controllers.knowledge_controller import (
    router as knowledge_router,
)

from app.mcp_server.server import mcp
from app.modules.dashboard.controllers.dashboard_controller import (
    router as dashboard_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with mcp.session_manager.run():
        yield


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered Coaching Center Management System",
    version="1.0.0",
    lifespan=lifespan
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Authentication
app.include_router(
    auth_router,
    prefix=settings.API_V1_PREFIX
)

# Center Management
app.include_router(
    center_router,
    prefix=settings.API_V1_PREFIX
)

# Student Management
app.include_router(
    student_router,
    prefix=settings.API_V1_PREFIX
)

# Course Management
app.include_router(
    course_router,
    prefix=settings.API_V1_PREFIX
)

# Batch Management
app.include_router(
    batch_router,
    prefix=settings.API_V1_PREFIX
)

# Attendance Management
app.include_router(
    attendance_router,
    prefix=settings.API_V1_PREFIX
)

# Fee Management
app.include_router(
    fee_router,
    prefix=settings.API_V1_PREFIX
)

# Payment Management
app.include_router(
    payment_router,
    prefix=settings.API_V1_PREFIX
)

# Exam Management
app.include_router(
    exam_router,
    prefix=settings.API_V1_PREFIX
)

# Exam Results
app.include_router(
    exam_result_router,
    prefix=settings.API_V1_PREFIX
)

# Enrollment Management
app.include_router(
    enrollment_router,
    prefix=settings.API_V1_PREFIX
)

# Teacher Management
app.include_router(
    teacher_router,
    prefix=settings.API_V1_PREFIX
)

# AI Chat
app.include_router(
    ai_chat_router,
    prefix=settings.API_V1_PREFIX
)

# Knowledge / RAG
app.include_router(
    knowledge_router,
    prefix=settings.API_V1_PREFIX
)
# Dashboard
app.include_router(
    dashboard_router,
    prefix=settings.API_V1_PREFIX
)


# Health Check
@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "healthy",
        "project": "EduFlow AI"
    }


# MCP HTTP Endpoint
app.mount(
    "/mcp",
    mcp.streamable_http_app()
)
