from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.models.user import User
from app.modules.ai_chat.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationResponse,
    MessageResponse
)
from app.modules.ai_chat.services import chat_service


router = APIRouter(
    prefix="/ai-chat",
    tags=["AI Chat"]
)


@router.post("/message", response_model=ChatResponse)
async def send_message(
    chat_data: ChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await chat_service.send_message(
        db,
        chat_data,
        current_user
    )


@router.get(
    "/conversations",
    response_model=list[ConversationResponse]
)
async def get_conversations(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await chat_service.get_conversations(
        db,
        current_user
    )


@router.get(
    "/conversations/{conversation_id}/messages",
    response_model=list[MessageResponse]
)
async def get_messages(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await chat_service.get_messages(
        db,
        conversation_id,
        current_user
    )