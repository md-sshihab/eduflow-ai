from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student


async def get_student_info(
    db: AsyncSession,
    student_id: int,
    center_id: int
):
    result = await db.execute(
        select(Student).where(
            Student.id == student_id,
            Student.center_id == center_id,
            Student.is_active.is_(True)
        )
    )

    student = result.scalar_one_or_none()

    if not student:
        return {
            "success": False,
            "message": "Student not found"
        }

    return {
        "success": True,
        "student": {
            "id": student.id,
            "student_id": student.student_id,
            "full_name": student.full_name,
            "email": student.email,
            "phone": student.phone,
            "guardian_name": student.guardian_name,
            "guardian_phone": student.guardian_phone
        }
    }