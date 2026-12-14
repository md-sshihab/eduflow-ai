import asyncio
import os

from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import select

from app.database.connection import AsyncSessionLocal, engine
from app.core.security import hash_password

from app.modules.centers.models.center import Center
from app.modules.auth.models.user import User
from app.modules.students.models.student import Student
from app.modules.teachers.models.teacher import Teacher
from app.modules.courses.models.course import Course
from app.modules.batches.models.batch import Batch
from app.modules.enrollments.models.enrollment import Enrollment
from app.modules.attendance.models.attendance import Attendance
from app.modules.fees.models.fee import Fee
from app.modules.payments.models.payment import Payment
from app.modules.exams.models.exam import Exam
from app.modules.exam_results.models.exam_result import ExamResult


async def get_or_create(db, model, filters, values):
    result = await db.execute(
        select(model).filter_by(**filters)
    )
    item = result.scalar_one_or_none()

    if item:
        return item, False

    item = model(**values)
    db.add(item)
    await db.flush()
    return item, True


async def seed_data():
    admin_email = os.getenv("SEED_ADMIN_EMAIL")
    admin_password = os.getenv("SEED_ADMIN_PASSWORD")
    demo_password = os.getenv("SEED_DEMO_PASSWORD") or admin_password

    if not admin_email or not admin_password:
        raise ValueError(
            "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required."
        )

    if not demo_password:
        raise ValueError("SEED_DEMO_PASSWORD is required.")

    async with AsyncSessionLocal() as db:
        try:
            print("Starting EduFlow AI demo seeding...")

            # 1. Center
            center, created = await get_or_create(
                db,
                Center,
                {"email": "demo@eduflow.com"},
                {
                    "name": "EduFlow Demo Center",
                    "email": "demo@eduflow.com",
                    "phone": "01700000000",
                    "address": "Dhaka, Bangladesh",
                },
            )
            print("Center:", "created" if created else "exists")

            # 2. Admin
            admin_result = await db.execute(
                select(User).where(User.email == admin_email)
            )
            admin = admin_result.scalar_one_or_none()

            if not admin:
                admin = User(
                    center_id=center.id,
                    full_name="Demo Admin",
                    email=admin_email,
                    hashed_password=hash_password(admin_password),
                    role="center_admin",
                    is_active=True,
                )
                db.add(admin)
                await db.flush()
                print("Admin created.")
            elif admin.center_id != center.id:
                raise ValueError(
                    "Admin email already belongs to another center."
                )
            else:
                print("Admin already exists.")

            # 3. Teachers
            teacher_data = [
                {
                    "name": "Arif Hossain",
                    "email": "teacher1@eduflow.com",
                    "qualification": "M.Sc. Mathematics",
                    "specialization": "Mathematics",
                    "experience": 7,
                    "phone": "01710000001",
                },
                {
                    "name": "Nusrat Jahan",
                    "email": "teacher2@eduflow.com",
                    "qualification": "M.Sc. Physics",
                    "specialization": "Physics",
                    "experience": 5,
                    "phone": "01710000002",
                },
            ]

            teachers = []

            for item in teacher_data:
                result = await db.execute(
                    select(User).where(User.email == item["email"])
                )
                user = result.scalar_one_or_none()

                if not user:
                    user = User(
                        center_id=center.id,
                        full_name=item["name"],
                        email=item["email"],
                        hashed_password=hash_password(demo_password),
                        role="teacher",
                        is_active=True,
                    )
                    db.add(user)
                    await db.flush()
                elif user.center_id != center.id:
                    raise ValueError(
                        f"{item['email']} belongs to another center."
                    )

                teacher, _ = await get_or_create(
                    db,
                    Teacher,
                    {"user_id": user.id},
                    {
                        "center_id": center.id,
                        "user_id": user.id,
                        "qualification": item["qualification"],
                        "specialization": item["specialization"],
                        "experience": item["experience"],
                        "bio": f"Experienced {item['specialization']} teacher.",
                        "phone": item["phone"],
                    },
                )
                teachers.append(teacher)

            print("Teachers ready:", len(teachers))

            # 4. Students
            student_names = [
                "Rahim Ahmed",
                "Nusrat Akter",
                "Karim Hasan",
                "Sadia Islam",
                "Tanvir Hossain",
                "Mim Akter",
                "Sakib Rahman",
                "Faria Khan",
                "Imran Chowdhury",
                "Jannatul Ferdous",
            ]

            students = []

            for index, name in enumerate(student_names, start=1):
                student, created = await get_or_create(
                    db,
                    Student,
                    {
                        "center_id": center.id,
                        "student_id": f"DEMO-{index:03d}",
                    },
                    {
                        "center_id": center.id,
                        "student_id": f"DEMO-{index:03d}",
                        "full_name": name,
                        "email": f"student{index}@eduflow.com",
                        "phone": f"01810000{index:03d}",
                        "date_of_birth": date(2007, 1, 1)
                        + timedelta(days=index * 30),
                        "guardian_name": f"Guardian of {name}",
                        "guardian_phone": f"01910000{index:03d}",
                    },
                )
                students.append(student)

            print("Students ready:", len(students))

            # 5. Courses
            course_data = [
                {
                    "name": "Higher Mathematics",
                    "description": "HSC Higher Mathematics preparation.",
                    "duration": "6 months",
                },
                {
                    "name": "Physics",
                    "description": "HSC Physics complete preparation.",
                    "duration": "6 months",
                },
                {
                    "name": "Chemistry",
                    "description": "HSC Chemistry preparation.",
                    "duration": "5 months",
                },
            ]

            courses = []

            for item in course_data:
                course, _ = await get_or_create(
                    db,
                    Course,
                    {
                        "center_id": center.id,
                        "name": item["name"],
                    },
                    {
                        "center_id": center.id,
                        **item,
                    },
                )
                courses.append(course)

            print("Courses ready:", len(courses))

            # 6. Batches
            batch_names = [
                "HSC Science Morning",
                "HSC Science Evening",
                "Admission Preparation",
            ]

            batches = []

            for index, course in enumerate(courses):
                batch, _ = await get_or_create(
                    db,
                    Batch,
                    {
                        "center_id": center.id,
                        "name": batch_names[index],
                    },
                    {
                        "center_id": center.id,
                        "course_id": course.id,
                        "name": batch_names[index],
                        "start_date": date.today() - timedelta(days=60),
                        "end_date": date.today() + timedelta(days=120),
                        "schedule": (
                            "Sun, Tue, Thu | 8:00 AM"
                            if index == 0
                            else "Sat, Mon, Wed | 4:00 PM"
                        ),
                    },
                )
                batches.append(batch)

            print("Batches ready:", len(batches))

            # 7. Enrollments
            student_batches = {}

            for index, student in enumerate(students):
                batch = batches[index % len(batches)]
                student_batches[student.id] = batch

                await get_or_create(
                    db,
                    Enrollment,
                    {
                        "student_id": student.id,
                        "batch_id": batch.id,
                    },
                    {
                        "center_id": center.id,
                        "student_id": student.id,
                        "batch_id": batch.id,
                        "enrollment_date": date.today() - timedelta(days=30),
                        "status": "active",
                    },
                )

            print("Enrollments ready.")

            # 8. Attendance: last three days
            attendance_statuses = [
                "present",
                "present",
                "late",
                "present",
                "absent",
            ]

            for student_index, student in enumerate(students):
                batch = student_batches[student.id]

                for day_offset in range(1, 4):
                    attendance_date = date.today() - timedelta(
                        days=day_offset
                    )

                    await get_or_create(
                        db,
                        Attendance,
                        {
                            "student_id": student.id,
                            "batch_id": batch.id,
                            "attendance_date": attendance_date,
                        },
                        {
                            "center_id": center.id,
                            "student_id": student.id,
                            "batch_id": batch.id,
                            "attendance_date": attendance_date,
                            "status": attendance_statuses[
                                (student_index + day_offset) % 5
                            ],
                            "remarks": "Demo attendance record",
                        },
                    )

            print("Attendance records ready.")

            # 9. Fees and payments
            for index, student in enumerate(students):
                batch = student_batches[student.id]

                total = Decimal("3000.00")

                if index < 4:
                    paid = total
                    fee_status = "paid"
                elif index < 7:
                    paid = Decimal("1500.00")
                    fee_status = "partial"
                else:
                    paid = Decimal("0.00")
                    fee_status = "unpaid"

                fee, _ = await get_or_create(
                    db,
                    Fee,
                    {
                        "center_id": center.id,
                        "student_id": student.id,
                        "batch_id": batch.id,
                        "title": "December 2026 Tuition Fee",
                    },
                    {
                        "center_id": center.id,
                        "student_id": student.id,
                        "batch_id": batch.id,
                        "title": "December 2026 Tuition Fee",
                        "total_amount": total,
                        "paid_amount": paid,
                        "due_date": date.today() + timedelta(days=15),
                        "status": fee_status,
                    },
                )

                if fee.paid_amount > 0:
                    transaction_id = f"DEMO-SEED-FEE-{fee.id}"

                    payment_result = await db.execute(
                        select(Payment).where(
                            Payment.transaction_id == transaction_id
                        )
                    )
                    payment = payment_result.scalar_one_or_none()

                    if not payment:
                        db.add(
                            Payment(
                                center_id=center.id,
                                fee_id=fee.id,
                                amount=fee.paid_amount,
                                payment_method="cash",
                                transaction_id=transaction_id,
                                note="Demo seed payment",
                                paid_at=datetime.now(timezone.utc),
                            )
                        )

            print("Fees and payments ready.")

            # 10. Exams and results
            for index, batch in enumerate(batches):
                exam_title = f"{batch.name} Monthly Test"

                exam, _ = await get_or_create(
                    db,
                    Exam,
                    {
                        "center_id": center.id,
                        "batch_id": batch.id,
                        "title": exam_title,
                    },
                    {
                        "center_id": center.id,
                        "batch_id": batch.id,
                        "title": exam_title,
                        "description": "Monthly assessment demo exam.",
                        "exam_date": date.today() - timedelta(days=5),
                        "total_marks": Decimal("100.00"),
                        "pass_marks": Decimal("33.00"),
                    },
                )

                for student_index, student in enumerate(students):
                    if student_batches[student.id].id != batch.id:
                        continue

                    marks = Decimal(
                        str(45 + ((student_index * 7) % 51))
                    )

                    if marks >= 80:
                        grade = "A+"
                    elif marks >= 70:
                        grade = "A"
                    elif marks >= 60:
                        grade = "A-"
                    elif marks >= 50:
                        grade = "B"
                    elif marks >= 40:
                        grade = "C"
                    elif marks >= 33:
                        grade = "D"
                    else:
                        grade = "F"

                    result_status = (
                        "pass"
                        if marks >= exam.pass_marks
                        else "fail"
                    )

                    await get_or_create(
                        db,
                        ExamResult,
                        {
                            "exam_id": exam.id,
                            "student_id": student.id,
                        },
                        {
                            "center_id": center.id,
                            "exam_id": exam.id,
                            "student_id": student.id,
                            "marks_obtained": marks,
                            "grade": grade,
                            "result_status": result_status,
                        },
                    )

            await db.commit()

            print("\nDemo seeding completed successfully.")
            print("Center:", center.name)
            print("Admin:", admin_email)
            print("Teacher 1: teacher1@eduflow.com")
            print("Teacher 2: teacher2@eduflow.com")
            print("Students:", len(students))
            print("Courses:", len(courses))
            print("Batches:", len(batches))
            print("Demo password: the value configured in SEED_DEMO_PASSWORD")

        except Exception as error:
            await db.rollback()
            print("Seeding failed:", error)
            raise


async def main():
    try:
        await seed_data()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
