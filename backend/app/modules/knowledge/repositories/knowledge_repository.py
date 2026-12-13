from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.knowledge.models.knowledge_chunk import KnowledgeChunk


async def create_knowledge_chunks(
    db: AsyncSession,
    chunks: list[dict]
):
    knowledge_chunks = [
        KnowledgeChunk(**chunk)
        for chunk in chunks
    ]

    db.add_all(knowledge_chunks)

    await db.commit()

    return knowledge_chunks


async def search_knowledge(
    db: AsyncSession,
    center_id: int,
    query_embedding: list[float],
    limit: int = 5
):
    distance = KnowledgeChunk.embedding.cosine_distance(
        query_embedding
    )

    result = await db.execute(
        select(KnowledgeChunk)
        .where(
            KnowledgeChunk.center_id == center_id
        )
        .order_by(distance)
        .limit(limit)
    )

    return result.scalars().all()


async def get_knowledge_by_source(
    db: AsyncSession,
    center_id: int,
    source: str
):
    result = await db.execute(
        select(KnowledgeChunk).where(
            KnowledgeChunk.center_id == center_id,
            KnowledgeChunk.source == source
        )
    )

    return result.scalars().all()


async def delete_knowledge_by_source(
    db: AsyncSession,
    center_id: int,
    source: str
):
    await db.execute(
        delete(KnowledgeChunk).where(
            KnowledgeChunk.center_id == center_id,
            KnowledgeChunk.source == source
        )
    )

    await db.commit()