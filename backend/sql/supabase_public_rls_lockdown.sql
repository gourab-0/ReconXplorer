-- Review before running. This enables RLS on every ordinary or partitioned
-- table in public, removes permissive policies, and revokes app-facing grants.
-- It does not change data. Run as a database owner after taking a backup.
BEGIN;

DO $$
DECLARE
    table_row record;
    policy_row record;
BEGIN
    FOR policy_row IN
        SELECT n.nspname AS schema_name, c.relname AS table_name, p.polname AS policy_name
        FROM pg_policy AS p
        JOIN pg_class AS c ON c.oid = p.polrelid
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND p.polpermissive
    LOOP
        EXECUTE format(
            'DROP POLICY %I ON %I.%I',
            policy_row.policy_name,
            policy_row.schema_name,
            policy_row.table_name
        );
    END LOOP;

    FOR table_row IN
        SELECT c.relname AS table_name
        FROM pg_class AS c
        JOIN pg_namespace AS n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relkind IN ('r', 'p')
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', 'public', table_row.table_name);
        EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE %I.%I FROM anon, authenticated', 'public', table_row.table_name);
    END LOOP;
END
$$;

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

-- Applies to future objects created by the current role in public.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    REVOKE ALL PRIVILEGES ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    REVOKE ALL PRIVILEGES ON SEQUENCES FROM anon, authenticated;

COMMIT;

-- Verification: every result should show RLS enabled, no permissive policy,
-- and no effective table privileges for anon or authenticated.
SELECT
    c.relname AS table_name,
    c.relrowsecurity AS rls_enabled,
    EXISTS (
        SELECT 1
        FROM pg_policy AS p
        WHERE p.polrelid = c.oid AND p.polpermissive
    ) AS has_permissive_policy,
    (
        has_table_privilege('anon', c.oid, 'SELECT') OR
        has_table_privilege('anon', c.oid, 'INSERT') OR
        has_table_privilege('anon', c.oid, 'UPDATE') OR
        has_table_privilege('anon', c.oid, 'DELETE') OR
        has_table_privilege('anon', c.oid, 'TRUNCATE') OR
        has_table_privilege('anon', c.oid, 'REFERENCES') OR
        has_table_privilege('anon', c.oid, 'TRIGGER')
    ) AS anon_has_table_privileges,
    (
        has_table_privilege('authenticated', c.oid, 'SELECT') OR
        has_table_privilege('authenticated', c.oid, 'INSERT') OR
        has_table_privilege('authenticated', c.oid, 'UPDATE') OR
        has_table_privilege('authenticated', c.oid, 'DELETE') OR
        has_table_privilege('authenticated', c.oid, 'TRUNCATE') OR
        has_table_privilege('authenticated', c.oid, 'REFERENCES') OR
        has_table_privilege('authenticated', c.oid, 'TRIGGER')
    ) AS authenticated_has_table_privileges
FROM pg_class AS c
JOIN pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
ORDER BY c.relname;

-- Verification: every result should show no effective sequence privileges.
SELECT
    c.relname AS sequence_name,
    has_sequence_privilege('anon', c.oid, 'USAGE') AS anon_has_usage,
    has_sequence_privilege('authenticated', c.oid, 'USAGE') AS authenticated_has_usage
FROM pg_class AS c
JOIN pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'S'
ORDER BY c.relname;
