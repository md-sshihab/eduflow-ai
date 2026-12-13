import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))







import asyncio
from sqlalchemy import text
from app.database.connection import engine


async def test_connection():
    async with engine.connect() as connection:
        result = await connection.execute(text("SELECT 1"))
        print("Database connection successful:", result.scalar())

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(test_connection())
    