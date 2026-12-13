from decimal import Decimal

from sqlalchemy import (
    ForeignKey,
    Numeric,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class ExamResult(Base):
    __tablename__ = "exam_results"

    __table_args__ = (
        UniqueConstraint(
            "exam_id",
            "student_id",
            name="uq_exam_result_student"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    center_id: Mapped[int] = mapped_column(
        ForeignKey("centers.id"),
        nullable=False,
        index=True
    )

    exam_id: Mapped[int] = mapped_column(
        ForeignKey("exams.id"),
        nullable=False,
        index=True
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id"),
        nullable=False,
        index=True
    )

    marks_obtained: Mapped[Decimal] = mapped_column(
        Numeric(8, 2),
        nullable=False
    )

    grade: Mapped[str] = mapped_column(
        String(5),
        nullable=False
    )

    result_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )