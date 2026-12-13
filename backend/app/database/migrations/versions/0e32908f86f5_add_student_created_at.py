"""add student created_at

Revision ID: 0e32908f86f5
Revises: 682e81a7bd7c
Create Date: 2026-12-13 01:02:15.392580
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '0e32908f86f5'
down_revision: Union[str, Sequence[str], None] = '682e81a7bd7c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "students",
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
    )


def downgrade() -> None:
    op.drop_column("students", "created_at")
