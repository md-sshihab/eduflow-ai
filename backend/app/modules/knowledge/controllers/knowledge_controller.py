from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.modules.auth.dependencies.auth import get_current_user
from app.modules.auth.dependencies.permissions import require_roles
from app.modules.auth.models.user import User

from app.modules.knowledge.schemas.knowledge import (
    KnowledgeIngestRequest,
    KnowledgeIngestResponse,
    KnowledgeSearchResponse,
)
from app.modules.knowledge.services.knowledge_service import (
    ingest_knowledge,
    retrieve_knowledge,
)

router = APIRouter(prefix="/knowledge", tags=["Knowledge"])


@router.post(
    "/ingest",
    response_model=KnowledgeIngestResponse
)
async def ingest_document(
    data: KnowledgeIngestRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(
        require_roles("center_admin", "super_admin")
    )
):
    if not current_user.center_id:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    chunks = await ingest_knowledge(
        db=db,
        center_id=current_user.center_id,
        source=data.source,
        text=data.text
    )

    return KnowledgeIngestResponse(
        message="Knowledge ingested successfully",
        source=data.source,
        chunks_created=len(chunks)
    )


@router.get(
    "/search",
    response_model=KnowledgeSearchResponse
)
async def search_documents(
    q: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.center_id:
        raise HTTPException(
            status_code=400,
            detail="Select a center first"
        )

    results = await retrieve_knowledge(
        db=db,
        center_id=current_user.center_id,
        query=q
    )

    return KnowledgeSearchResponse(
        query=q,
        results=results
    )