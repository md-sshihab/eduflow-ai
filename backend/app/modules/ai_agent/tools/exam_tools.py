from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.exam_results.models.exam_result import ExamResult
from app.modules.exams.models.exam import Exam


async def get_exam_result(
    db: AsyncSession,
    student_id: int,
    center_id: int
):
    result = await db.execute(
        select(ExamResult, Exam)
        .join(Exam, Exam.id == ExamResult.exam_id)
        .where(
            ExamResult.student_id == student_id,
            ExamResult.center_id == center_id,
            Exam.center_id == center_id
        )
        .order_by(Exam.exam_date.desc())
    )

    records = result.all()

    if not records:
        return {
            "success": False,
            "message": "No exam results found"
        }

    exam_results = []

    for exam_result, exam in records:
        exam_results.append({
            "exam_title": exam.title,
            "exam_date": str(exam.exam_date),
            "total_marks": str(exam.total_marks),
            "marks_obtained": str(exam_result.marks_obtained),
            "grade": exam_result.grade,
            "result_status": exam_result.result_status
        })

    return {
        "success": True,
        "student_id": student_id,
        "results": exam_results
    }