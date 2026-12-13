
from mcp.server.fastmcp import FastMCP

from app.database.connection import AsyncSessionLocal
from app.modules.ai_agent.tools.student_tools import get_student_info as fetch_student_info


mcp = FastMCP("EduFlow AI")


@mcp.tool()
async def get_student_info(
    student_id: int,
    center_id: int
) -> dict:
    """Get student information from the coaching center database."""

    async with AsyncSessionLocal() as db:
        result = await fetch_student_info(
            db=db,
            student_id=student_id,
            center_id=center_id
        )

    return result


from app.modules.ai_agent.tools.attendance_tools import (
    get_attendance_report as fetch_attendance_report,
)


@mcp.tool()
async def get_attendance_report(
    student_id: int,
    center_id: int
) -> dict:
    """Get a student's attendance summary from the database."""

    async with AsyncSessionLocal() as db:
        result = await fetch_attendance_report(
            db=db,
            student_id=student_id,
            center_id=center_id
        )

    return result


