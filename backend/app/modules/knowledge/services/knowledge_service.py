from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.knowledge.repositories.knowledge_repository import (
    create_knowledge_chunks,
)
from app.modules.knowledge.services.embedding_service import generate_embedding
from app.modules.knowledge.repositories.knowledge_repository import (
    search_knowledge,
)

def split_text_into_chunks(
    text: str,
    chunk_size: int = 500,
    overlap: int = 50
) -> list[str]:

    words = text.split()

    chunks = []
    start = 0

    while start < len(words):
        end = start + chunk_size

        chunk = " ".join(words[start:end])

        if chunk.strip():
            chunks.append(chunk)

        start += chunk_size - overlap

    return chunks

async def ingest_knowledge(
    db: AsyncSession,
    center_id: int,
    source: str,
    text: str
):
    chunks = split_text_into_chunks(text)

    knowledge_data = []

    for index, chunk in enumerate(chunks):
        embedding = await generate_embedding(chunk)

        knowledge_data.append({
            "center_id": center_id,
            "source": source,
            "chunk_index": index,
            "content": chunk,
            "embedding": embedding,
        })

    return await create_knowledge_chunks(
        db,
        knowledge_data
    )
    
async def retrieve_knowledge(
    db: AsyncSession,
    center_id: int,
    query: str,
    limit: int = 5
):
    query_embedding = await generate_embedding(query)

    results = await search_knowledge(
        db=db,
        center_id=center_id,
        query_embedding=query_embedding,
        limit=limit
    )

    return [
        {
            "source": item.source,
            "content": item.content,
            "chunk_index": item.chunk_index
        }
        for item in results
    ]