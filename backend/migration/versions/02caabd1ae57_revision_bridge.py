"""Bridge revision already present in existing Pawsly databases.

Revision ID: 02caabd1ae57
Revises: c8fc47fc3c37
"""
from typing import Sequence, Union

revision: str = "02caabd1ae57"
down_revision: Union[str, Sequence[str], None] = "c8fc47fc3c37"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
