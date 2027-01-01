# ReconXplorer Go-Live Execution Order

This roadmap turns the current launch blockers into a sequence. Finish each gate before moving to the next one. Do not apply production migrations or deploy until the database and release checks below are complete.

## Priority definitions

- **P0 — launch blocker:** Must be complete before exposing the application to public users.
- **P1 — reliability blocker:** Must be complete before relying on the application for ongoing scans or scaling beyond a controlled pilot.
- **P2 — operating practice:** Complete before broad public signup and keep current after launch.

## Ordered work

### 1. P0 — Make the source checkout reproducible

**Why first:** Build results and deployment contents are not trustworthy until a clean checkout contains the same source as the working tree.

1. Preserve the current uncommitted work before syncing anything. The checkout is on `main`, is seven commits behind `origin/main`, and has many local changes.
2. Choose how `frontend/dashboard` is meant to be distributed. It is currently recorded as a Git link, has no `.gitmodules`, and has local nested-repository changes. Either vendor its source into the root repository or configure a real submodule using the correct remote; do not guess a remote.
3. Reconcile the local branch with the intended upstream without discarding the existing changes.
4. Confirm no local environment files or credentials are tracked.

**Done when:** A fresh clone includes both Next.js apps and the backend, has no unresolved or accidental Git links, and the intended changes are preserved in a reviewable branch.

### 2. P0 — Restore basic build and test health

1. Add the client boundary to `frontend/dashboard/src/context/AuthContext.tsx` because it uses React context and hooks.
2. Correct the private backend environment setting `MAIL_SSL_TLS` so its value is exactly a boolean (`True` or `False`). Keep the actual value in the ignored environment file or secret store; do not put it in source control.
3. Run the backend smoke tests and production builds for both frontends. Fix only failures attributable to the current code/configuration changes.
4. Record the exact command and result for each check.

**Done when:** Backend smoke tests pass and dashboard/admin production builds both complete from the reconciled checkout.

### 3. P0 — Remove known dependency advisories

1. Review the audit output in each frontend separately.
2. Update the dependency introducing vulnerable `cross-spawn` in both apps and the direct `axios` dependency in admin. Update package manifests and lockfiles together.
3. Re-run each package’s audit and build. Review breaking changes rather than applying a blanket forced upgrade.

**Current finding:** Five advisories were reported in each frontend: one critical, one high, and three moderate. The admin also has a direct `axios` advisory.

**Done when:** Both dependency trees have no unresolved critical/high findings, any remaining moderate findings are documented with a reason, and both builds still pass.

### 4. P0 — Keep Supabase as the only database and auth provider

**Current state:** Both frontends and the backend use Supabase Auth. The backend environment files also point `DATABASE_URL` at Supabase. Neon is not part of the application runtime.

1. Keep Supabase connection settings in the backend’s ignored environment files or deployment secret store, and keep only the Supabase URL and publishable key in frontend configuration.
2. Back up the Supabase database before any schema change. Use a direct database connection for Alembic and backup/restore operations if the application connection is through a transaction pooler.
3. Repair the Alembic bootstrap before using a blank database. The current root revision `388d98c6523c_test_autogen.py` drops a `test` table and does not create the application’s core tables. Create and review a valid baseline or use a verified schema restore path on a disposable database first.
4. Do not create the application tables manually in the SQL editor. SQLAlchemy models describe the schema; Alembic applies the reviewed schema changes.
5. On the disposable database, run the chosen Alembic path, compare the recorded revision with the repository head, and verify row counts and key relationships before touching production.
6. Keep Supabase Auth as the identity provider and test signup, confirmation, login, refresh, logout, password reset, and server-side role checks.

**Done when:** The app uses Supabase for database and auth, the schema path is proven on a disposable database, and the production database has a verified backup and migration procedure.

### 5. P0 — Finish authentication, admin, and email acceptance

1. Confirm the chosen identity provider and configure its production callback/redirect domains and email sender.
2. Verify signup, email confirmation, login, session restoration/refresh, logout, and password recovery in a browser.
3. Verify ordinary users receive no admin privileges and get `403` from admin API routes. Verify the approved admin account is promoted through the documented backend operation and that admin access is checked server-side.
4. The current browser-managed Supabase session must remain readable by frontend JavaScript because the dashboard and admin attach its access token to FastAPI requests. Its auth cookies therefore are not `HttpOnly`; setting that flag by itself would break authenticated API calls. If `HttpOnly` is required for launch, first move session handling and protected API calls behind a server-side/BFF layer, then verify `HttpOnly`, `Secure`, an appropriate `SameSite` policy, and CSRF protection on state-changing routes. `Secure` and `SameSite=Lax` are configured, but still need deployed-browser acceptance checks.
5. Send real confirmation/recovery and scan-notification emails to test inboxes; validate sender-domain configuration and link destinations.

**Done when:** User and admin flows pass in the deployed environment, email links return to the correct app, and no admin access depends only on frontend navigation.

### 6. P0 — Lock down public scanning and production configuration

1. Set real production secrets in the host’s secret store, not in frontend variables or committed files. Confirm there are no placeholders or localhost URLs in the production configuration.
2. Configure DNS, HTTPS, CORS, app URLs, trusted auth domains, and secure cookies for the actual hostnames.
3. Set `SCAN_ALLOWED_TARGETS` to assets the operator is authorized to assess. Apply host/cloud outbound network controls that block private, loopback, link-local, and metadata destinations.
4. Test unauthenticated scan rejection, out-of-scope target rejection, rate and concurrency limits, user suspension, timeouts, and audit logging.
5. Verify provider keys and quotas only for enabled scan features; keep provider credentials server-side.

**Done when:** Production traffic uses HTTPS, only approved targets can be scanned, and direct API requests cannot bypass auth or scope controls.

### 7. P0 — Harden the production container release

1. Run the production Compose configuration check.
2. Change backend and frontend runtime containers to non-root users where supported.
3. Add healthchecks for the production services. Separate liveness from readiness, and make readiness fail when the database is unavailable.
4. Confirm production commands use built Next.js output and the production FastAPI command, not development servers.
5. Build the exact production images and confirm environment values reach the right services without being baked into browser bundles or image layers.

**Done when:** The production Compose config is valid, runtime images are non-root, health checks report actual readiness, and the built images start with production commands.

### 8. P0 — Run the release acceptance suite

Run this after the fixes above, against a disposable/staging deployment first:

- Backend smoke tests and both frontend production builds.
- Signup/confirmation/login/refresh/logout/password reset and admin-vs-user authorization.
- Cookie and CSRF checks.
- Database migration-head, persistence-after-restart, and row-count checks.
- Scan auth, scope, quotas, concurrency, timeout, and audit checks using only authorized test targets.
- Every enabled scanner tool’s availability, invocation, parsing, timeout, and failure behavior.
- Realtime subscription and update, if the feature is enabled.
- Backup and restore verification.

**Done when:** The release checklist passes in staging, failures are fixed or explicitly accepted, and production deployment has a rollback plan.

### 9. P1 — Make scans and health operationally reliable

1. Move scan execution from in-process FastAPI background tasks to a durable worker/queue with persisted state, retries, timeouts, cancellation, and progress.
2. Replace the in-memory rate limiter before running multiple backend replicas, or enforce equivalent shared/edge limits.
3. Make missing scanner tools fail clearly or mark results partial; do not report a successful complete scan when required tools were skipped.
4. Fix the admin default-limit endpoint so it persists the setting, or change the UI/API response to state clearly that it is not yet configurable.
5. Add structured logs, request IDs, error reporting, alerts, measured uptime, and retention for operational logs.

**Done when:** API or worker restarts do not silently lose scans, multiple replicas enforce shared limits, and operators can trace and diagnose a scan from request to result.

### 10. P2 — Complete user-facing operating requirements

1. Publish privacy, data-retention/deletion, and authorized-use terms before broad signup.
2. Document secret rotation, backup cadence, restore steps, incident contacts, and provider quota monitoring.
3. Keep README feature claims aligned with the tools actually installed and enabled. Mark unfinished capabilities as planned.
4. Expand CI to build/lint both frontends and cover backend auth, admin, scan-safety, and migration behavior using test credentials and a disposable database.

**Done when:** The public product description matches shipped behavior and routine release checks catch regressions before deployment.

## Short go/no-go rule

Do not open public signup until steps 1–8 are complete. Keep scan scope restricted to authorized assets. Steps 9–10 are the next reliability and operational work; complete them before scaling or allowing unattended, high-volume scans.

## Related document

See [GO_LIVE_REMEDIATION_PLAN.md](GO_LIVE_REMEDIATION_PLAN.md) for the longer historical assessment and implementation notes. Treat this file’s “Current state” items as the latest blockers listed in this roadmap.
