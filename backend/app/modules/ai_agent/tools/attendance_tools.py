from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.attendance.models.attendance import Attendance


async def get_attendance_report(
    db: AsyncSession,
    student_id: int,
    center_id: int
):
    result = await db.execute(
        select(
            Attendance.status,
            func.count(Attendance.id).label("total")
        )
        .where(
            Attendance.student_id == student_id,
            Attendance.center_id == center_id
        )
        .group_by(Attendance.status)
    )

    records = result.all()

    if not records:
        return {
            "success": False,
            "message": "No attendance records found"
        }

    report = {
        "present": 0,
        "absent": 0,
        "late": 0,
        "excused": 0
    }

    for record in records:
        report[record.status] = record.total

    report["total_classes"] = sum(report.values())

    return {
        "success": True,
        "student_id": student_id,
        "attendance_report": report
    }