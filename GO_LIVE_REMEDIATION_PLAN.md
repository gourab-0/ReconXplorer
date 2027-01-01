# ReconXplorer Go-Live Remediation Plan

**Assessment date:** 2026-11-27  
**Scope:** Code and local configuration review of the dashboard, admin app, FastAPI backend, Docker setup, Supabase integration, and CI.  
**Current recommendation:** Code-side P0 changes have been prepared, but public launch is still blocked on production credentials, DNS/HTTPS, database migration, scan authorization/egress controls, and live acceptance checks.

## Executive summary

ReconXplorer now uses Supabase Auth for passwords, email confirmation, password recovery, and browser sessions. The FastAPI backend validates Supabase access tokens and keeps roles and credits in its existing `users` profile table. Its custom JWT/OTP routes and refresh-token storage have been removed. Supabase also remains the PostgreSQL host.

The changes are not yet live-verified. The configured disposable database has been initialized to the current model schema and upgraded to the Supabase Auth migration. A deployer must still configure hosting, domain and secrets, authorize scan targets and network egress, verify email delivery, and complete browser acceptance checks. No application server or live auth, SMTP, provider, or scan flows have been run. The P1 durable worker queue remains a reliability concern if scans must survive process restarts or the app must scale horizontally.

## Prior baseline checks (2026-11-24)

- Dashboard and admin production builds completed successfully with Next.js 16.4.6.
- Frontend TypeScript build checks passed.
- ESLint reports no errors in quiet mode. Existing warnings remain for older unused imports, typing, and React effect patterns.
- Two backend smoke tests passed.
- Docker Compose configuration parsed successfully.
- npm dependency audits reported zero known vulnerabilities after dependency updates.
- Alembic reports one migration head. The production database has **not** been migrated or connection-tested.
- No server was started. No live authentication, SMTP, provider API, or production database calls were made.

## Implementation status (2026-12-04)

- **Implemented in code:** Supabase Auth is the login/session authority in both frontends. The backend validates bearer tokens with Supabase Auth and links confirmed identities to local profiles by Supabase UUID or verified email. App-specific admin roles and credit limits remain in the database; signup never grants admin. Password reset and confirmation links use Supabase Auth. Custom JWT issuance, OTP routes, and refresh-token storage are removed.
- **Database migration applied:** The configured disposable database advanced from `a1b2c3d4e5f6` to `b7c8d9e0f1a2` with the Alembic CLI. Alembic reports `b7c8d9e0f1a2 (head)`. No website server was started.
- **Implemented in code:** CORS and shared Supabase cookie domain are configurable; production settings require Supabase URL/key, admin identity, and HTTPS CORS origins. Dashboard/admin URLs are configurable. Production Dockerfiles build and run Next.js in production behind Caddy HTTPS; the existing dev Compose flow uses separate dev Dockerfiles.
- **Implemented in code:** SMTP certificate validation is enabled. Production target registration and scan creation are restricted to an allowlist of approved public domains/IPs, target disabling is supported, user suspension is enforced by authenticated API requests, and scan creation has IP rate limits, per-user concurrency/daily quotas, and audit events.
- **Still requires operator action:** Set real values in `.env.production` and `backend/.env.production`, publish DNS records, open HTTPS ports, choose authorized `SCAN_ALLOWED_TARGETS`, and configure host/cloud outbound network controls. After deploying, register/verify the `ADMIN_EMAIL` account and run `scripts/promote_admin.py` through the backend container before sharing the public signup link. The code cannot infer ownership of a target or create these provider settings for you.
- **Still requires operator action:** Back up the production database and use a reviewed baseline/migration path for any database other than the configured disposable database before deployment.
- **Verification update (2026-12-04):** Backend unit tests passed (2/2). Dashboard and admin ESLint completed with zero errors and 52/72 warnings respectively. Both local Webpack production builds passed compilation, TypeScript, and static-page generation. The Windows host’s default Turbopack builds failed to spawn a CSS helper process, but both actual Linux production Docker images built successfully with Turbopack. The backend image also built for database setup. The disposable database's app tables were rebuilt from current models, then Alembic applied the Supabase Auth migration and reported head `b7c8d9e0f1a2`.
- **Security finding:** `npm audit` reports critical `cross-spawn` vulnerabilities in versions 7.0.0–7.0.6 in both frontend dependency trees; a fix is available. The Docker build’s post-prune production dependency audit reported zero vulnerabilities. The frontend lockfiles still need an update and re-audit.
- **Still not verified:** No application server, browser flow, SMTP delivery, external provider call, authorized scan, production backup/restore, or live persistence-across-restart check has been run. The backend unit tests cover only the root and health handlers, not auth, role checks, scans, or migrations.

## Credential status at review

- The backend environment retains its configured provider API keys, database URL, and SMTP settings. Supabase URL and publishable key are now required for Auth. Values were not printed or sent to providers; presence does not establish validity, quota, or billing status.
- The dashboard and admin use the Supabase URL and publishable key. The publishable key is intended for frontend use; no service-role key is required.
- At the baseline review, `ENVIRONMENT` and `ADMIN_EMAIL` were absent from the local backend environment. The code now defaults `ADMIN_EMAIL` to empty and requires it to be configured in production; the deployment still needs its real value.
- `SUPABASE_SERVICE_ROLE_KEY` and the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` are absent. The service-role key was intentionally removed from the frontend and is not referenced by the current app code. Do not restore it as a public frontend variable.

## P0 — Required before public launch

### 1. Use Supabase Auth as the authentication authority

**Code change complete; live verification pending:** Dashboard signup/sign-in, confirmation resend, password recovery, and session refresh use Supabase Auth. The callback exchanges Supabase's confirmation/recovery code for a session. FastAPI checks bearer tokens with Supabase Auth, then uses the existing local profile for roles, active status, and credits. The custom `/auth/register`, `/auth/login`, OTP verification, JWT refresh, and logout endpoints are gone.

Existing profile rows are retained. A confirmed Supabase user is linked to an old row by its Supabase UUID or verified email, preserving `is_admin`, `is_active`, and credit settings. New signups receive ordinary user privileges. The admin role remains a database setting and must be granted with the existing admin promotion script.

In Supabase Dashboard → Authentication → URL Configuration, allow the local callback `http://localhost:3000/auth/callback` and production callback `https://app.<your-domain>/auth/callback`. Keep email confirmation enabled. Configure the site's production URL and SMTP settings in Supabase Auth so confirmation and password-recovery links reach users.

**Still required:** Complete browser checks for signup → confirmation → login → password recovery → logout, and verify admin versus ordinary-user authorization. Old app password hashes are not imported; existing users must set a Supabase password with signup or password recovery.

### 2. Verify the Supabase session lifecycle

Supabase issues and refreshes the access-token JWT used by the browser; ReconXplorer no longer mints its own JWTs or sends its former six-digit OTPs. Both Next.js apps use shared Supabase SSR cookies. In production, `NEXT_PUBLIC_SUPABASE_COOKIE_DOMAIN` is derived from `DOMAIN` so dashboard and admin subdomains share a session. API clients retry once after refreshing an expired Supabase session.

**Still required:** Verify local and production confirmation links, cookie sharing across the dashboard/admin subdomains, expiry/refresh, password recovery, and logout in a browser. No auth browser flow has been run in this pass.

### 3. Replace development URLs with deployment configuration

**Code fixes made; domain values pending:** Backend CORS is configurable; admin API calls use the same-origin `/api/proxy` rewrite; dashboard/admin cross-app URLs use `NEXT_PUBLIC_ADMIN_URL` and `NEXT_PUBLIC_DASHBOARD_URL`. Development fallbacks remain for local development only.

**Still required:** Set `DOMAIN`, publish both app subdomains, open HTTPS ports, and build the production frontend images with the correct public URLs. Verify no deployed request targets a localhost URL.

### 4. Use production runtime settings and HTTPS

**Code fixes made:** Production Next Dockerfiles now build and run with `next start`; separate dev Dockerfiles keep local Compose behavior. Production settings enforce HTTPS CORS, Supabase Auth configuration, configured admin identity, and shared cookie domain. `SECURE_COOKIES` is true when `ENVIRONMENT=production`.

**Still required:** Copy and complete both production environment templates, point DNS to the host, allow ports 80/443, and deploy through the production Compose file. The local/dev files were not used for a production launch.

### 5. Prepare and verify the production database

**Current state:** The backend uses SQLAlchemy/Alembic. Revision `a1b2c3d4e5f6` covers target disabling and audit actor IDs. The configured disposable Supabase database is at `b7c8d9e0f1a2` after the Supabase Auth migration.

**Verified (2026-12-04):** The backend container connected to Supabase, rebuilt the app-managed schema, stamped Alembic at `a1b2c3d4e5f6`, and a read-only comparison found no missing model tables or columns.

**Verified (2026-12-04):** `alembic current` reports `b7c8d9e0f1a2 (head)`. A read-only schema check found all required user identity, role, and credit columns, with the OTP columns and custom refresh-token table removed. Verify app behavior and data persistence after deployment. Backups and restore still need to be configured and exercised.

**Updated database finding (2026-12-04):** The configured Supabase database reported `ff5566778899` but lacked required columns in `users`, `scans`, and `targets`; the ordinary upgrade failed on missing `users.is_admin` and rolled back. After the operator confirmed the database was disposable, a guarded bootstrap dropped/recreated only app-managed public tables from current models and stamped Alembic at `a1b2c3d4e5f6`. The previous app-table data was cleared; no Supabase-managed schemas were touched, and the website server was not started.

**Disposable database path:** The operator confirmed that this database is disposable. The guarded `backend/scripts/rebuild_disposable_database.py` script initializes only the app-managed public tables from current models and stamps the matching Alembic head. It must not be used if database data needs to be retained.

**Done when:** Migrations complete successfully in staging and production, app data persists across a backend restart, and backup/restore has been exercised.

### 6. Configure authentication email delivery

Supabase Auth sends confirmation and password-recovery messages. Configure its SMTP sender and allowed redirect URLs under Supabase Dashboard → Authentication. The backend's existing SMTP settings are still used for scan notifications, but they do not send login OTPs or Supabase confirmation messages.

**Still required:** Send confirmation and password-recovery messages to real inboxes, verify sender/domain authentication, and confirm that links return to the correct app routes. No live email flow has been run in this pass.

**Done when:** New users can confirm their email and recover a password through Supabase Auth using the production sender and correct redirect URLs; scan notification email also works through the backend SMTP configuration.

### 7. Add public scanning abuse controls

**Code fixes made; operator scope/network policy pending:** Production target creation and scan creation require an explicitly allowed public IP/domain; scans recheck scope at worker start. Scan creation has per-IP rate limiting, a per-user concurrent limit serialized on the user row, the existing daily-cost quota, and user audit events for allowed/blocked actions. Users can disable their targets, and existing admin suspension is now enforced by authenticated API requests.

**Still required:** Replace the example `SCAN_ALLOWED_TARGETS` with assets you have permission to assess, configure host/cloud egress controls, and run unauthorized-scope, rate-limit, concurrency, and audit acceptance checks. The current rate limiter is in-memory and assumes one backend replica; add shared storage or edge limits before horizontal scaling. Code-level allowlists reduce risk but do not replace network isolation or verified customer ownership.

## P1 — Reliability and feature completeness

### 8. Run scans as durable jobs

**Current state:** `run_scan_task()` schedules work through FastAPI `BackgroundTasks`, which runs inside the API process. A restart or process failure can interrupt work; scaling API instances does not provide a durable shared queue.

**Fix:** Move long-running scans to a durable worker/queue or managed job service. Persist job state, retries, timeouts, cancellation, and progress. Keep API instances separate from scan workers and set resource/concurrency limits.

**Done when:** A worker restart does not silently lose a scan, jobs can be retried or marked failed, and multiple workers do not duplicate jobs.

### 9. Install and verify the scan tools the product advertises

**Current state:** The backend Docker image installs Nmap, Whois, and DNS utilities. It does not install WhatWeb, Subfinder, or theHarvester, even though those features appear in the product description. Those scan results will be unavailable or report missing executables in the current image.

**Fix:** Decide which tools are supported in production, install and pin supported versions in the scanner image, document any external API requirements, and test each tool's invocation, output parsing, timeout, and error path. If a tool is intentionally optional, disable its UI/action or label it as unavailable rather than implying it is active.

**Done when:** Each advertised scan tool is detected in the production image and produces a validated result on an authorized test target.

### 10. Improve health checks and operational visibility

**Confirmed issues:** The public `/health` endpoint returns `healthy` without checking the database or worker. The admin stats endpoint reports a fixed uptime value rather than measured uptime. The current deployment definition has no production readiness strategy.

**Fix:** Add separate liveness and readiness checks; readiness should check critical dependencies such as the database and worker. Add structured logs, request IDs, error reporting, metrics, alerts, and retention policies. Remove placeholder uptime values or connect them to real monitoring. Avoid returning exception details or secrets in user-facing errors.

**Done when:** An unhealthy database or missing worker makes readiness fail, alerts reach the operator, and a scan can be traced from request through completion.

### 11. Make CI cover all deployed applications

**Current state:** The GitHub Actions workflow runs backend smoke tests only. It does not install/lint/build the dashboard and admin apps or exercise the main user flows.

**Fix:** Add CI jobs for `npm ci`, lint, TypeScript/build for both frontends, Python lint/type checks if adopted, and backend tests. Add integration or browser tests for account verification, login/logout, admin authorization, scan creation/status, and exports. Use dummy secrets and a disposable test database; never copy production `.env` files into CI.

**Done when:** Pull requests fail if either frontend cannot build or core account/authorization paths regress.

### 12. Resolve the nested dashboard repository

**Current state:** The root repository records `frontend/dashboard` as a Git link, but there is no `.gitmodules` file and the nested repository has no remote. A fresh clone may not include the dashboard source.

**Fix:** Either provide and configure the dashboard repository URL as a proper submodule, or intentionally vendor the dashboard files into the root repository and remove the Git-link arrangement. Do not guess a remote URL.

**Done when:** A clean clone of the root repository contains both frontends and can run the documented install/build steps without relying on the current machine's nested Git metadata.

## P2 — Product and security hardening

- **Resolved in code:** Frontend admin navigation uses the backend-returned role; admin identity is configured through `ADMIN_EMAIL`, not a hard-coded privilege check in the frontend.
- **Resolved in code:** Registration password validation now follows the backend's 10-character, letter, number, and symbol policy.
- Password reset and confirmation are implemented through Supabase Auth; verify the real email flows, Supabase rate limits, session revocation behavior, and account-enumeration responses before launch.
- Review retention and deletion for user accounts, targets, scan results, audit logs, and provider data. Publish privacy and acceptable-use terms before public signup.
- Review Supabase database privileges and row-level security if applicable. The backend connects with `DATABASE_URL`; do not assume frontend RLS policies protect SQLAlchemy queries made with a privileged database role.
- Add a documented secret rotation process. Provider keys are present in the local backend environment, but their validity, quota, billing state, and production environment availability have not been verified.

## Deployment configuration checklist

Copy `.env.production.example` to `.env.production` and `backend/.env.production.example` to `backend/.env.production`. Set the deployment values there or in the host secret store. Keep private values out of frontend source and Docker build arguments:

- Root Compose/Caddy setting: `DOMAIN`
- `ENVIRONMENT=production`
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the backend environment
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the root Compose environment
- `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the configured Supabase project
- Explicit `ADMIN_EMAIL`
- `NEXT_PUBLIC_SUPABASE_COOKIE_DOMAIN` (production Compose derives this from `DOMAIN`)
- `CORS_ORIGINS` for `https://app.<domain>` and `https://admin.<domain>` (production Compose derives these)
- Production `DATABASE_URL` with the required TLS/pooling configuration
- Supabase Auth SMTP and redirect URL settings for confirmation and password recovery
- Only the provider API keys required for enabled features, with quotas and billing verified
- `SCAN_ALLOWED_TARGETS` containing only authorized public domains/IPs, plus host/cloud egress controls
- Build-time `NEXT_PUBLIC_ADMIN_URL` and `NEXT_PUBLIC_DASHBOARD_URL` values (production Compose derives these)
- `INTERNAL_BACKEND_URL` for server-side Next rewrites (production Compose sets it to the internal backend)

Never expose database credentials, SMTP credentials, provider secrets, or any Supabase secret/service-role key through a `NEXT_PUBLIC_*` variable. The Supabase publishable key is intended for frontend use.

## Go-live acceptance checklist

- [ ] Clean clone includes the dashboard and admin source without relying on local nested Git metadata.
- [ ] Production environment has no localhost URL, development mode, placeholder secret, or placeholder email setting.
- [ ] HTTPS is active and secure cookies are confirmed in a real browser.
- [ ] Database migrations are applied and restore from backup has been tested.
- [ ] Supabase signup, email confirmation, login, session refresh, logout, and password recovery work end to end.
- [ ] Non-admin accounts cannot access admin data or actions, even by calling the API directly.
- [ ] Scan scope, ownership policy, rate limits, timeouts, concurrency, and cancellation are enforced by the backend.
- [ ] Every enabled scanner tool exists in the deployed worker image and returns validated output.
- [ ] Scan jobs survive worker/API restarts and failures are visible to users and operators.
- [ ] Provider APIs, Supabase Auth confirmation/recovery email, and scan notification SMTP have been tested with production credentials and expected quotas.
- [ ] Authorized scan scope is configured; out-of-scope tests are blocked; host/cloud scanner egress controls are active.
- [ ] Readiness checks, logs, alerts, backups, privacy terms, and incident contacts are in place.
- [ ] CI builds both frontends and tests the backend and core workflows.

