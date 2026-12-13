from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.ai_chat.repositories import chat_repository
from app.modules.ai_chat.schemas.chat import ChatRequest
from app.modules.auth.models.user import User
from app.modules.ai_agent.services.agent_service import run_agent


async def send_message(
    db: AsyncSession,
    chat_data: ChatRequest,
    current_user: User
):
    center_id = current_user.center_id

    if center_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Center context is required"
        )

    # Create or retrieve conversation
    if chat_data.conversation_id is None:
        conversation = await chat_repository.create_conversation(
            db=db,
            center_id=center_id,
            user_id=current_user.id,
            title=chat_data.message[:50]
        )
    else:
        conversation = await chat_repository.get_conversation(
            db=db,
            conversation_id=chat_data.conversation_id,
            center_id=center_id,
            user_id=current_user.id
        )

        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )

    # Get previous messages
    history = await chat_repository.get_conversation_messages(
        db,
        conversation.id
    )

    # Save user message
    await chat_repository.create_message(
        db,
        conversation.id,
        "user",
        chat_data.message
    )

    # Build conversation context
    prompt_parts = []

    for message in history:
        role = "User" if message.role == "user" else "Assistant"
        prompt_parts.append(
            f"{role}: {message.content}"
        )

    prompt_parts.append(
        f"User: {chat_data.message}"
    )

    prompt = "\n".join(prompt_parts)

    # Generate Gemini response
    try:
        ai_response = await run_agent(
            db=db,
            message=prompt,
            center_id=center_id
        )
    except HTTPException:
        raise

    # Save assistant response
    await chat_repository.create_message(
        db,
        conversation.id,
        "assistant",
        ai_response
    )

    # Update conversation timestamp
    conversation.updated_at = datetime.now(timezone.utc)
    await db.commit()

    return {
        "conversation_id": conversation.id,
        "user_message": chat_data.message,
        "assistant_message": ai_response
    }


async def get_conversations(
    db: AsyncSession,
    current_user: User
):
    if current_user.center_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Center context is required"
        )

    return await chat_repository.get_user_conversations(
        db,
        current_user.center_id,
        current_user.id
    )


async def get_messages(
    db: AsyncSession,
    conversation_id: int,
    current_user: User
):
    conversation = await chat_repository.get_conversation(
        db,
        conversation_id,
        current_user.center_id,
        current_user.id
    )

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return await chat_repository.get_conversation_messages(
        db,
        conversation.id
    )