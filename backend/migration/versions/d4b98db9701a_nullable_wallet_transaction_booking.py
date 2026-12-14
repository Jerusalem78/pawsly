"""Allow wallet deposits without a booking reference.

Revision ID: d4b98db9701a
Revises: bfe7d41aa13c
"""
from typing import Sequence, Union

from alembic import op

revision: str = "d4b98db9701a"
down_revision: Union[str, Sequence[str], None] = "bfe7d41aa13c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column("wallet_transaction", "ref_id", nullable=True)


def downgrade() -> None:
    op.alter_column("wallet_transaction", "ref_id", nullable=False)
