from datetime import date

from sqlalchemy import (
    Date,
    ForeignKey,
    String,
    UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Enrollment(Base):
    __tablename__ = "enrollments"

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "batch_id",
            name="uq_student_batch_enrollment"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    center_id: Mapped[int] = mapped_column(
        ForeignKey("centers.id"),
        nullable=False,
        index=True
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id"),
        nullable=False,
        index=True
    )

    batch_id: Mapped[int] = mapped_column(
        ForeignKey("batches.id"),
        nullable=False,
        index=True
    )

    enrollment_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        default=date.today
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="active"
    )