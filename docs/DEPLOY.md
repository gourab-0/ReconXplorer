# Supabase Database and Deployment Operations

For the Vercel frontend and Render backend setup, see
[DEPLOY_VERCEL_RENDER.md](DEPLOY_VERCEL_RENDER.md).

ReconXplorer uses Supabase PostgreSQL for application data and Supabase Auth for
identity. Keep the application connection in `DATABASE_URL`. Set
`MIGRATION_DATABASE_URL` to the Supabase **direct** PostgreSQL connection when
the application URL uses a pooler. Alembic prefers `MIGRATION_DATABASE_URL` and
falls back to `DATABASE_URL` when it is unset.

Keep both URLs in the ignored backend environment file or the host's secret
store. Use TLS (`sslmode=require`) and do not put either URL in source control,
frontend variables, build arguments, or screenshots. If the project network
does not permit a direct connection, use the appropriate Supabase connection
method and confirm it supports the migration session before running DDL.

## Before a schema change

The checked-in Alembic history does not contain a valid initial migration for a
blank database. The first revision is not a schema baseline. Do not run the
history against a blank or unverified database, and do not use `stamp` to hide
unknown schema differences. First review the live schema, the full migration
chain, and the current `alembic_version` revision. Use a disposable database to
prove any bootstrap or bridge migration.

## Supabase public-schema RLS

`backend/sql/supabase_public_rls_lockdown.sql` enables RLS on every ordinary
and partitioned table in `public`, drops permissive policies, and revokes
`anon` and `authenticated` table/sequence privileges. It also revokes matching
default privileges for objects created by the current database role. Review
the effects and take a backup before running it. It was not applied as part of
this work. The backend must continue connecting with its server-side database
role; browser clients must not query these application tables directly.

Run the verification queries at the end of the SQL file after applying the
script. Every table should show `rls_enabled = true`,
`has_permissive_policy = false`, and both role-privilege columns false. The
sequence query should show both usage columns false.

Run the commands from `backend` in PowerShell. They are read-only until the
explicit backup, restore, stamp, or upgrade commands below:

```powershell
.\venv\Scripts\python.exe -m alembic heads
.\venv\Scripts\python.exe -m alembic current
psql "$env:MIGRATION_DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "SELECT version_num FROM alembic_version;"
```

`alembic heads` reports the repository head. `alembic current` and the SQL
query report the database revision. Stop if the database revision is absent,
unknown, or differs from the reviewed upgrade path. Never infer that a failed
connection means the database is empty.

## Back up before migration

Use the direct URL and create a custom-format dump. Run this from the repository
root after `MIGRATION_DATABASE_URL` is available to the current process through
your private environment setup:

```powershell
$backupDir = Join-Path (Get-Location) "backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
$backupFile = Join-Path $backupDir ("reconxplorer-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".dump")
pg_dump --format=custom --no-owner --no-acl --dbname "$env:MIGRATION_DATABASE_URL" --file $backupFile
pg_restore --list $backupFile | Select-Object -First 20
```

Store the dump outside the repository in encrypted storage with access limited
to the operators who need it. Confirm the dump command exits successfully and
that `pg_restore --list` can read it before applying a migration.

## Restore to a disposable database

Set `RESTORE_DATABASE_URL` privately to a disposable Supabase database. Verify
the destination project and database before running this command. It replaces
objects with matching names in that destination:

```powershell
pg_restore --clean --if-exists --exit-on-error --single-transaction --no-owner --no-acl --dbname "$env:RESTORE_DATABASE_URL" $backupFile
```

Never point this restore command at production as a routine verification step.
After restore, compare the Alembic revision and table counts below with the
source backup expectations.

## Stamp or upgrade only after review

`stamp` records a revision without running its DDL. Use it only after confirming
that the complete live schema already matches that exact revision. `upgrade`
runs the pending migration scripts. Neither command has been run as part of
this repository work.

```powershell
Set-Location backend
$verifiedRevision = "<verified_revision>"
.\venv\Scripts\python.exe -m alembic stamp $verifiedRevision
.\venv\Scripts\python.exe -m alembic upgrade head
```

Do not execute both commands automatically. Choose `stamp` only for a proven
baseline that already exists in the database; choose `upgrade head` only after
reviewing every pending migration and confirming a verified backup.

## Verify revision and application data

After a reviewed migration or disposable restore, run:

```powershell
.\venv\Scripts\python.exe -m alembic heads
.\venv\Scripts\python.exe -m alembic current
psql "$env:MIGRATION_DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "SELECT version_num FROM alembic_version;"
```

Compare source and restored row counts. These queries report counts without
printing user data:

```sql
SELECT 'users' AS table_name, count(*) FROM users
UNION ALL SELECT 'projects', count(*) FROM projects
UNION ALL SELECT 'targets', count(*) FROM targets
UNION ALL SELECT 'scans', count(*) FROM scans
UNION ALL SELECT 'ports', count(*) FROM ports
UNION ALL SELECT 'subdomains', count(*) FROM subdomains
UNION ALL SELECT 'vulnerabilities', count(*) FROM vulnerabilities
UNION ALL SELECT 'active_scan_results', count(*) FROM active_scan_results
UNION ALL SELECT 'passive_recon_results', count(*) FROM passive_recon_results
UNION ALL SELECT 'recon_enhancement_results', count(*) FROM recon_enhancement_results
UNION ALL SELECT 'threat_intel_results', count(*) FROM threat_intel_results
UNION ALL SELECT 'api_quotas', count(*) FROM api_quotas
UNION ALL SELECT 'scan_cache', count(*) FROM scan_cache
UNION ALL SELECT 'audit_logs', count(*) FROM audit_logs
ORDER BY table_name;
```

The `alembic_version` value must equal the repository head after
`upgrade head`. Compare row counts and key relationships before accepting a
restore or opening the application to users. Keep a written record of the
backup file, database revision, command exit codes, and verification results
without recording credentials.
