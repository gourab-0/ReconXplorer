"""Rebuild a disposable database from the current SQLAlchemy models.

This is an initial bootstrap path for a disposable Supabase project whose
Alembic history was stamped without the corresponding application schema.
It drops only the model-managed tables in the public schema, recreates them,
and stamps Alembic at the current head. It never touches other schemas.
"""
import os
from pathlib import Path
import sys
from graphlib import TopologicalSorter

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy import MetaData, Table, create_engine, inspect, text
from sqlalchemy.schema import DropTable

from app.db.base import Base
import app.models  # noqa: F401 - register every model with Base.metadata


def main() -> None:
    if os.getenv("RESET_DISPOSABLE_DATABASE") != "YES":
        raise SystemExit(
            "Refusing to reset the database. Set RESET_DISPOSABLE_DATABASE=YES "
            "only for a disposable database."
        )

    database_url = os.getenv("MIGRATION_DATABASE_URL") or os.getenv("DATABASE_URL")
    if not database_url:
        raise SystemExit("MIGRATION_DATABASE_URL or DATABASE_URL is not set")

    engine = create_engine(database_url, pool_pre_ping=True)
    managed_tables = set(Base.metadata.tables)
    allowed_tables = managed_tables | {"alembic_version"}

    try:
        existing_tables = set(inspect(engine).get_table_names(schema="public"))
        unexpected_tables = existing_tables - allowed_tables
        if unexpected_tables:
            raise SystemExit(
                "Refusing to reset because the public schema contains tables "
                f"not managed by this app: {', '.join(sorted(unexpected_tables))}"
            )

        inspector = inspect(engine)
        dependencies = {table: set() for table in existing_tables}
        for table in existing_tables:
            for foreign_key in inspector.get_foreign_keys(table, schema="public"):
                referenced_table = foreign_key.get("referred_table")
                if referenced_table in existing_tables:
                    dependencies[table].add(referenced_table)
        # The sorter puts referenced tables before their dependents; reverse
        # that order so foreign-key dependents are dropped before their parents.
        topological_order = list(TopologicalSorter(dependencies).static_order())
        drop_order = list(reversed(topological_order))

        print(
            "Rebuilding only the app-managed public tables: "
            + ", ".join(sorted(existing_tables - {"alembic_version"}))
        )

        with engine.begin() as connection:
            for table_name in drop_order:
                table = Table(table_name, MetaData(), schema="public")
                connection.execute(DropTable(table, if_exists=True))
            Base.metadata.create_all(bind=connection)

        config = Config(str(BACKEND_DIR / "alembic.ini"))
        command.stamp(config, "head")

        script = ScriptDirectory.from_config(config)
        expected_head = script.get_current_head()
        with engine.connect() as connection:
            actual_heads = connection.execute(
                text("SELECT version_num FROM public.alembic_version")
            ).scalars().all()
        if actual_heads != [expected_head]:
            raise RuntimeError(
                f"Expected Alembic head {expected_head}, found {actual_heads}"
            )

        print(f"Disposable database rebuilt; Alembic revision is {expected_head}.")
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
