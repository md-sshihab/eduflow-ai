
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.students.models.student import Student
from app.modules.payments.models.payment import Payment
from app.modules.attendance.models.attendance import Attendance


async def get_recent_activities(
    db: AsyncSession,
    center_id: int,
    limit: int = 10,
) -> list:

    activities = []

    # Recent student registrations
    student_result = await db.execute(
        select(Student)
        .where(Student.center_id == center_id)
        .order_by(Student.created_at.desc())
        .limit(limit)
    )

    students = student_result.scalars().all()

    for student in students:
        activities.append({
            "type": "student",
            "title": "New student registered",
            "description": f"{student.full_name} registered successfully.",
            "timestamp": student.created_at,
        })

    # Recent payments
    payment_result = await db.execute(
        select(Payment)
        .where(Payment.center_id == center_id)
        .order_by(Payment.paid_at.desc())
        .limit(limit)
    )

    payments = payment_result.scalars().all()

    for payment in payments:
        activities.append({
            "type": "payment",
            "title": "Fee payment received",
            "description": f"Payment of {payment.amount} received.",
            "timestamp": payment.paid_at,
        })

    # Recent attendance records
    attendance_result = await db.execute(
        select(Attendance)
        .where(Attendance.center_id == center_id)
        .order_by(Attendance.attendance_date.desc())
        .limit(limit)
    )

    attendances = attendance_result.scalars().all()

    for attendance in attendances:
        activities.append({
            "type": "attendance",
            "title": "Attendance updated",
            "description": f"Student ID {attendance.student_id}: {attendance.status}.",
            "timestamp": attendance.attendance_date,
        })

    activities.sort(
        key=lambda activity: activity["timestamp"],
        reverse=True,
    )

    return activities[:limit]
