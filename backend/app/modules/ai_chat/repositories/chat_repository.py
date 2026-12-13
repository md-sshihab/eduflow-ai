from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.ai_chat.models.conversation import Conversation
from app.modules.ai_chat.models.message import Message


async def create_conversation(
    db: AsyncSession,
    center_id: int,
    user_id: int,
    title: str = "New Conversation"
):
    conversation = Conversation(
        center_id=center_id,
        user_id=user_id,
        title=title
    )

    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)

    return conversation


async def get_conversation(
    db: AsyncSession,
    conversation_id: int,
    center_id: int,
    user_id: int
):
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.center_id == center_id,
            Conversation.user_id == user_id
        )
    )

    return result.scalar_one_or_none()


async def create_message(
    db: AsyncSession,
    conversation_id: int,
    role: str,
    content: str
):
    message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content
    )

    db.add(message)
    await db.commit()
    await db.refresh(message)

    return message


async def get_conversation_messages(
    db: AsyncSession,
    conversation_id: int
):
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc(), Message.id.asc())
    )

    return result.scalars().all()


async def get_user_conversations(
    db: AsyncSession,
    center_id: int,
    user_id: int
):
    result = await db.execute(
        select(Conversation)
        .where(
            Conversation.center_id == center_id,
            Conversation.user_id == user_id
        )
        .order_by(Conversation.updated_at.desc())
    )

    return result.scalars().all()