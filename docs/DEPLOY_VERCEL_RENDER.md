# Deploy ReconXplorer with Vercel and Render

This repository has two Next.js frontends and a FastAPI backend. Deploy the dashboard and admin as separate Vercel projects, and deploy the existing backend Docker image as a Render web service. Supabase remains the auth provider and PostgreSQL database.

## 1. Confirm the Supabase database before deploying

Do not let a host run `alembic upgrade head` automatically. First configure the application database URL and a direct migration URL privately, then follow the read-only revision comparison and backup steps in [DEPLOY.md](DEPLOY.md). The current migration history does not yet establish a verified baseline for an unknown existing database.

Render's `/ready` health check runs a database query. The service should not be considered ready until Render can connect to the intended Supabase database.

## 2. Deploy the backend on Render

Create a Render Blueprint from this repository and select the root [render.yaml](../render.yaml). It builds from `docker/Dockerfile.backend` with the repository root as the Docker context. The blueprint uses Render's Free web-service plan for personal testing and does not run database migrations.

At Blueprint setup, fill the `sync: false` values in the Render dashboard. Use the existing Supabase project and SMTP settings. Set `CORS_ORIGINS` to the exact HTTPS production origins used by the frontends, and set `SCAN_ALLOWED_TARGETS` to public assets you are authorized to scan. Add provider API keys only for features you intend to enable.

The container reads Render's `PORT` environment variable and falls back to port 8000 for local Docker Compose. After the first successful deploy, copy the Render HTTPS service URL for the Vercel projects. Do not add a trailing slash to `INTERNAL_BACKEND_URL`.

The Free service is suitable for a demo, not reliable production operation: Render spins it down after 15 minutes without traffic, startup after idle can take about a minute, and it can restart. Because scans currently run in FastAPI background tasks, a restart can interrupt a scan. Render documents paid web services as always on, starting at $7/month; move to paid compute or add a durable job worker before relying on scan completion. See [Render Free services](https://render.com/docs/free) and [Render Docker hosting](https://render.com/docs/docker).

## 3. Create two Vercel projects

Import this repository twice and set these Root Directory values:

| Vercel project | Root Directory | Build command |
| --- | --- | --- |
| Dashboard | `frontend/dashboard` | `npm run build` |
| Admin | `frontend/admin` | `npm run build` |

Use each app's committed `package-lock.json` and the default Next.js output settings. Set the following variables in the appropriate Vercel project for Production before building:

| Project | Variables |
| --- | --- |
| Dashboard | `INTERNAL_BACKEND_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_ADMIN_URL` |
| Admin | `INTERNAL_BACKEND_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_DASHBOARD_URL` |

Set both `INTERNAL_BACKEND_URL` values to the Render HTTPS service URL. `NEXT_PUBLIC_*` values are included in frontend builds, so set them before deployment. Never put a database password, SMTP password, or Supabase service-role key in either Vercel project.

### Admin sign-in

The admin frontend now has its own sign-in page at `/login` and uses the same Supabase Auth project. It checks the account's admin role through the backend before opening the admin area. This lets the dashboard and admin run on separate default Vercel hostnames without sharing browser cookies. An admin using separate default hostnames may need to sign in again on the admin hostname. A non-admin account is signed out and denied access.

If both projects use subdomains under one custom domain (for example, `app.example.com` and `admin.example.com`), set `NEXT_PUBLIC_SUPABASE_COOKIE_DOMAIN=.example.com` in both projects to share the session. Leave it unset for unrelated default Vercel hostnames.

## 4. Configure Supabase Auth URLs

Set the Supabase Auth Site URL to the production dashboard URL. Add the exact dashboard callback URL, `https://<dashboard-host>/auth/callback`, to the allowed redirect URLs. Add exact preview callback URLs only when you need to test preview deployments. The password recovery flow returns through the same callback route.

If both frontends use a shared custom domain, use that same parent domain in `NEXT_PUBLIC_SUPABASE_COOKIE_DOMAIN` for both. Leave that variable unset for unrelated default Vercel hostnames.

## 5. Launch checks

1. Confirm Render reports `/ready` healthy and `/health` responds.
2. Test dashboard signup, confirmation, login, refresh, logout, and password recovery.
3. Test that a normal account is denied admin API access and the promoted admin account can use the admin UI.
4. Send a real SMTP confirmation or recovery email and verify its destination.
5. Run authorized scan tests for the configured allowlist, quotas, concurrency, tool availability, timeouts, and service restart behavior.
6. Verify database persistence, backup, restore, and row counts using [DEPLOY.md](DEPLOY.md).

The Docker image currently installs Nmap, Whois, and DNS utilities. The executor reports a clear tool-unavailable error when a scan requires an absent tool; install and pin any additional scanners you need before expecting those scan profiles to complete.

Vercel's Hobby plan is limited by its terms to personal or non-commercial use. Render's Free service has the cold-start and restart limits above. Check the providers' current limits before treating this setup as production service: [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Vercel terms](https://vercel.com/legal/terms), and [Render Free](https://render.com/docs/free).
