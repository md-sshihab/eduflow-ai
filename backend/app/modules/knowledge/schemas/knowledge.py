from pydantic import BaseModel, Field


class KnowledgeIngestRequest(BaseModel):
    source: str = Field(min_length=1, max_length=255)
    text: str = Field(min_length=10)


class KnowledgeIngestResponse(BaseModel):
    message: str
    source: str
    chunks_created: int


class KnowledgeSearchResponse(BaseModel):
    query: str
    results: list[dict]