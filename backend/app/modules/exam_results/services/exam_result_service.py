from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.exams.models.exam import Exam
from app.modules.students.models.student import Student

from app.modules.exam_results.repositories import exam_result_repository


def calculate_grade(marks: float, total_marks: float) -> tuple[str, str]:
    percentage = (marks / total_marks) * 100

    if percentage >= 80:
        grade = "A+"
    elif percentage >= 70:
        grade = "A"
    elif percentage >= 60:
        grade = "A-"
    elif percentage >= 50:
        grade = "B"
    elif percentage >= 40:
        grade = "C"
    elif percentage >= 33:
        grade = "D"
    else:
        grade = "F"

    return grade, "pass" if percentage >= 33 else "fail"


async def create_exam_result(
    db: AsyncSession,
    result_data,
    center_id: int
):
    exam = await db.get(Exam, result_data.exam_id)

    if not exam or exam.center_id != center_id:
        raise HTTPException(
            status_code=404,
            detail="Exam not found"
        )

    student = await db.get(Student, result_data.student_id)

    if not student or student.center_id != center_id:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    if result_data.marks_obtained > exam.total_marks:
        raise HTTPException(
            status_code=400,
            detail="Obtained marks cannot exceed total marks"
        )

    existing = await exam_result_repository.get_exam_result_by_student(
        db,
        result_data.exam_id,
        result_data.student_id,
        center_id
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Exam result already exists for this student"
        )

    grade, result_status = calculate_grade(
        float(result_data.marks_obtained),
        float(exam.total_marks)
    )

    if result_data.marks_obtained < exam.pass_marks:
        result_status = "fail"

    return await exam_result_repository.create_exam_result(
        db,
        {
            "center_id": center_id,
            "exam_id": result_data.exam_id,
            "student_id": result_data.student_id,
            "marks_obtained": result_data.marks_obtained,
            "grade": grade,
            "result_status": result_status
        }
    )


async def get_exam_results(
    db: AsyncSession,
    center_id: int,
    exam_id: int | None = None,
    student_id: int | None = None
):
    return await exam_result_repository.get_all_exam_results(
        db, center_id, exam_id, student_id
    )


async def get_exam_result(
    db: AsyncSession,
    result_id: int,
    center_id: int
):
    result = await exam_result_repository.get_exam_result_by_id(
        db, result_id, center_id
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Exam result not found"
        )

    return result


async def update_exam_result(
    db: AsyncSession,
    result_id: int,
    center_id: int,
    result_data
):
    result = await get_exam_result(db, result_id, center_id)

    exam = await db.get(Exam, result.exam_id)

    if result_data.marks_obtained > exam.total_marks:
        raise HTTPException(
            status_code=400,
            detail="Obtained marks cannot exceed total marks"
        )

    grade, result_status = calculate_grade(
        float(result_data.marks_obtained),
        float(exam.total_marks)
    )

    if result_data.marks_obtained < exam.pass_marks:
        result_status = "fail"

    return await exam_result_repository.update_exam_result(
        db,
        result,
        {
            "marks_obtained": result_data.marks_obtained,
            "grade": grade,
            "result_status": result_status
        }
    )


async def delete_exam_result(
    db: AsyncSession,
    result_id: int,
    center_id: int
):
    result = await get_exam_result(db, result_id, center_id)

    return await exam_result_repository.delete_exam_result(db, result)