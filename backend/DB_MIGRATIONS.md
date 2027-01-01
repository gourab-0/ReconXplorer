# Database Migrations – ReconXplorer

This project uses Alembic for database schema migrations.

## Current database history

- SQLAlchemy models are defined in `app/models/`.
- Alembic revisions are in `alembic/versions/`.
- The checked-in history does **not** contain an initial migration that creates
  the core tables. It assumes those tables already exist.
- The earliest revisions also include a test-table cleanup. Do not blindly run
  the full history against a new or previously untracked production database.
- The history is not a clean baseline, so inspect `alembic_version` in the
  target database before applying a revision.

## Workflow for Schema Changes

1. Modify or add SQLAlchemy models
2. Generate and review a migration:
   alembic revision --autogenerate -m "describe_change"
3. Apply migration:
   alembic upgrade head

## Rules
- Never modify the database manually
- Never use Base.metadata.create_all() after initial setup
- All schema changes must go through Alembic

## Status
- The configured disposable Supabase database was rebuilt from SQLAlchemy
  models at `a1b2c3d4e5f6`, then successfully upgraded to `b7c8d9e0f1a2`.
- A read-only schema check confirmed the new Supabase ID column and existing
  role/credit columns, with no remaining OTP columns or custom refresh-token
  table.
- The Supabase Auth migration is
  `alembic/versions/b7c8d9e0f1a2_move_auth_identity_to_supabase.py`.
  It adds `users.supabase_user_id`, makes legacy `password_hash` nullable, and
  removes the old OTP columns and custom `refresh_tokens` table. User profiles,
  roles, credit limits, scans, and targets are retained.
- The configured Supabase database had revision `ff5566778899` but lacked
  required application columns in `users`, `scans`, and `targets`. A normal
  upgrade failed on the missing `users.is_admin` column and rolled back.
- The operator confirmed that the database was disposable. Its app-managed
  public tables were then dropped and recreated from the current SQLAlchemy
  models, and Alembic was stamped at `a1b2c3d4e5f6`. The previous app-table data
  was cleared. A read-only post-bootstrap comparison found no missing model
  tables or columns. The website server was not started.
- Do not run the disposable rebuild script again against this configured
  database. Its auth migration has already been applied. For a different disposable database, the guarded
  `scripts/rebuild_disposable_database.py` script requires
  `RESET_DISPOSABLE_DATABASE=YES` and refuses to run if it finds unrelated
  public tables. It uses `MIGRATION_DATABASE_URL` when set, otherwise
  `DATABASE_URL`; it drops and recreates only model-managed public tables and
  stamps the current Alembic head. This does not replay the migration chain.
  Never use this path when data must be kept.
- For a data-preserving database, the Alembic revision alone is not sufficient:
  compare the complete live schema with the models and prepare a reviewed
  baseline/bridge migration before applying updates. Do not use `alembic stamp
  head` to bypass unknown work.
- Back up the database before migration and use the production Compose command
  documented in the repository README.
