from mcp.server.fastmcp import FastMCP

from app.database.connection import AsyncSessionLocal
from app.modules.centers.models.center import Center
from sqlalchemy import select


def register_resources(mcp: FastMCP):

    @mcp.resource("coaching://center/{center_id}/profile")
    async def get_center_profile(center_id: int) -> str:
        """Get coaching center profile information."""

        async with AsyncSessionLocal() as db:
            result = await db.execute(
                select(Center).where(
                    Center.id == center_id,
                    Center.is_active == True
                )
            )

            center = result.scalar_one_or_none()

            if center is None:
                return "Coaching center not found."

            return (
                f"Center Name: {center.name}\n"
                f"Email: {center.email}\n"
                f"Phone: {center.phone or 'Not available'}\n"
                f"Address: {center.address or 'Not available'}"
            )