"""add target disable and audit actor fields

Revision ID: a1b2c3d4e5f6
Revises: ff5566778899
Create Date: 2026-11-27
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, None] = "ff5566778899"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # The earlier role migration allowed NULL for existing accounts. Backfill
    # them as regular users, then make the role explicit for every account.
    op.execute("UPDATE users SET is_admin = FALSE WHERE is_admin IS NULL")
    op.alter_column(
        "users",
        "is_admin",
        existing_type=sa.Boolean(),
        nullable=False,
        server_default=sa.false(),
    )
    # Keep new database-level user inserts aligned with the intended fixed quota.
    # Existing per-user quota values are deliberately preserved. This column
    # predates the tracked Alembic history in some deployments, so add it when
    # absent and only change its default when it already exists.
    user_columns = {
        column["name"] for column in sa.inspect(op.get_bind()).get_columns("users")
    }
    if "api_limit_daily" not in user_columns:
        op.add_column(
            "users",
            sa.Column("api_limit_daily", sa.Integer(), server_default=sa.text("50"), nullable=False),
        )
    else:
        op.alter_column(
            "users",
            "api_limit_daily",
            existing_type=sa.Integer(),
            server_default=sa.text("50"),
        )
    op.add_column(
        "targets",
        sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False),
    )
    op.alter_column(
        "audit_logs",
        "admin_id",
        existing_type=postgresql.UUID(as_uuid=True),
        nullable=True,
    )
    op.add_column(
        "audit_logs",
        sa.Column("actor_user_id", postgresql.UUID(as_uuid=True), nullable=True),
    )
    op.create_foreign_key(
        "fk_audit_logs_actor_user_id_users",
        "audit_logs",
        "users",
        ["actor_user_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    # Copy actor IDs back before dropping the new column so the original
    # non-null admin_id column can be restored without losing audit actors.
    op.execute(
        "UPDATE audit_logs SET admin_id = actor_user_id "
        "WHERE admin_id IS NULL AND actor_user_id IS NOT NULL"
    )
    op.alter_column(
        "audit_logs",
        "admin_id",
        existing_type=postgresql.UUID(as_uuid=True),
        nullable=False,
    )
    op.drop_constraint("fk_audit_logs_actor_user_id_users", "audit_logs", type_="foreignkey")
    op.drop_column("audit_logs", "actor_user_id")
    op.drop_column("targets", "is_active")
    op.alter_column(
        "users",
        "is_admin",
        existing_type=sa.Boolean(),
        nullable=True,
        server_default=None,
    )
    op.alter_column(
        "users",
        "api_limit_daily",
        existing_type=sa.Integer(),
        server_default=None,
    )
