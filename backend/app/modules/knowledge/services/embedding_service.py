import httpx

from app.core.config import settings


async def generate_embedding(text: str) -> list[float]:
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            f"{settings.EMBEDDING_URL}/embed",
            json={"inputs": [text]}
        )

        response.raise_for_status()

        embeddings = response.json()

        return embeddings[0]