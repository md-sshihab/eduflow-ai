from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Teacher(Base):
    __tablename__ = "teachers"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    center_id: Mapped[int] = mapped_column(
        ForeignKey("centers.id"),
        nullable=False,
        index=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        unique=True
    )

    qualification: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    specialization: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    experience: Mapped[int] = mapped_column(
        default=0,
        nullable=False
    )

    bio: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    phone: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )