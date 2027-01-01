# 🛡️ ReconXplorer

> **Automated Reconnaissance and Vulnerability Intelligence Platform**

ReconXplorer is a web-based reconnaissance and threat intelligence platform. Its Docker image includes Nmap, Whois, and DNS utilities. Optional scanner integrations report an unavailable-tool error when their executable is not installed. It combines scan results with cloud intelligence feeds and LLM summaries.

---

## ✨ Features

- **Automated reconnaissance scanning:** Streamline intelligence gathering with unified multi-tool execution.
- **Nmap port scanning:** Discover open ports, service versions, and network perimeters.
- **Subdomain & DNS enumeration:** Resolve DNS records and collect subdomain results when the configured scanner is installed.
- **Web technology detection:** Fingerprint web servers and frameworks through the available detection adapter.
- **OSINT & Threat Intelligence:** Correlate findings across VirusTotal, AbuseIPDB, IPQualityScore, Shodan, and SecurityTrails.
- **AI-Powered Analysis:** Plain-English security summaries and remediation steps powered by Google Gemini, OpenRouter, or local Ollama.
- **Real-time scan progress:** Live execution state tracking with GSAP radar visualization.
- **Scan history & Risk scoring:** Keep track of past scans with composite risk algorithms.
- **PDF & JSON report generation:** Export professional security reports with a single click.

---

## 📸 Screenshots

### Authentication & Landing
<div align="center">
&nbsp; <img src="images/landingpage.png" width="100%" alt="Landing Page">
</div>
<div align="center">
&nbsp; <img src="images/loginpage.png" style="width:45%; max-height:300px;" alt="Login Page">
&nbsp; <img src="images/signinpage.png" style="width:45%; max-height:300px;" alt="Sign In Page">
</div>

### Dashboards
<div align="center">
&nbsp; <img src="images/dashboardpage.png" width="100%" alt="Main Dashboard">
</div>
<div align="center">
&nbsp; <img src="images/dashboard(guest-mode).png" width="100%" alt="Guest Default Dashboard">
</div>
<div align="center">
&nbsp; <img src="images/dashboard-admin.png" width="100%" alt="Admin Dashboard">
</div>

### Navigation Menus
<div align="center">
<img src="images/navigation (users).png" style="width:48%; height:400px; object-fit:contain;" alt="User Navigation">
<img src="images/navigation (admin).png" style="width:48%; height:400px; object-fit:contain;" alt="Admin Navigation">
</div>

### Scanning Interface & Core Results
<div align="center">
&nbsp; <img src="images/scanpage.png" width="100%" alt="New Scan Configuration">
</div>
<div align="center">
&nbsp; <img src="images/active-scan-result.png" style="width:48%; height:250px; object-fit:contain;" alt="Active Scan Results">
&nbsp; <img src="images/passive-scan-result.png" style="width:48%; height:250px; object-fit:contain;" alt="Passive Scan Results">
</div>

### In-Depth Full Scan Details

<div align="center" style="margin-bottom:15px;">
<img src="images/fullscan1.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 1">
<img src="images/fullscan2.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 2">
</div>

<div align="center" style="margin-bottom:15px;">
<img src="images/fullscan3.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 3">
<img src="images/fullscan4.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 4">
</div>

<div align="center" style="margin-bottom:15px;">
<img src="images/fullscan5.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 5">
<img src="images/fullscan6.png" style="width:48%; height:250px; object-fit:contain;" alt="Full Scan View 6">
</div>

### Reporting
<div align="center">
&nbsp; <img src="images/pdf-report.png" width="80%" alt="Generated PDF Report">
</div>

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your machine:
- **Python 3.11+**
- **Node.js** (v20.9 or higher)
- **Docker** and **Docker Compose** (recommended)
- **Bundled Docker scan tools:** Nmap, Whois, and DNS utilities (`dnsutils`)

---

## 🚀 Installation

You can run ReconXplorer locally or using Docker.

### 1. Clone the Repository
```bash
git clone https://github.com/gourab-0/ReconXplorer
cd ReconXplorer
```

### 2. Backend Setup
The backend runs on **FastAPI** and orchestrates integrations with security tools and intelligence feeds.

```bash
# Navigate to backend
cd backend

# Create and activate a virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Configure your environment
cp .env.example .env
# Set DATABASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and provider keys you use.
# Keep .env private; do not commit it.

# Apply database migrations
alembic upgrade head

# Start the FastAPI server
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
ReconXplorer has two core frontend modules built on Next.js: User Dashboard (Port 3000) and Admin Command Center (Port 3001).

**User Dashboard Setup:**
```bash
# Open a new terminal and navigate to Dashboard
cd frontend/dashboard

# Create the local dashboard environment file and set the Supabase project URL and publishable key.
cp .env.example .env.local

# Install locked dependencies
npm ci

# Start the dashboard app
npm run dev
```

**Admin Panel Setup:**
```bash
# Open a new terminal and navigate to Admin
cd frontend/admin

# Create the local API environment file
cp .env.example .env

# Install locked dependencies
npm ci

# Start the admin app on port 3001
npm run dev -- --port 3001
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in both frontend env files to the same Supabase project values used by the backend. These are the public project URL and publishable key; never put a secret/service-role key in a frontend env file.

### 4. Docker Installation (Recommended)
Create the three local environment files described above before starting Compose. Run these commands from the repository root:

```bash
# Apply database migrations once
docker compose -f docker/docker-compose.yml run --rm backend alembic upgrade head

# Build and start the API, dashboard, and admin panel
docker compose -f docker/docker-compose.yml up --build -d

# Follow logs
docker compose -f docker/docker-compose.yml logs -f
```

Open `http://localhost:3000` for the dashboard, `http://localhost:3001` for the admin panel, and `http://localhost:8000/docs` for the API. Stop the stack with `docker compose -f docker/docker-compose.yml down`.

The backend image includes Nmap, Whois, and DNS utilities. The WhatWeb and Subfinder executables and theHarvester are not bundled; active scans that require a missing tool now fail with an explicit error instead of being marked complete with partial results.

### 5. Production deployment with Docker Compose

The production Compose file runs both Next.js apps in production mode behind Caddy, obtains HTTPS certificates automatically, and does not publish the backend port. The primary URLs are `app.zecuron.com` and `admin.zecuron.com`; the `zecuron.in` hostnames redirect to the matching `.com` URL. Supabase session cookies are shared across the dashboard and admin subdomains.

Before deployment:

1. Create DNS `A`/`AAAA` records for `app.zecuron.com` and `admin.zecuron.com` pointing to the deployment host. Point `zecuron.com`, `www.zecuron.com`, `zecuron.in`, `www.zecuron.in`, `app.zecuron.in`, and `admin.zecuron.in` there too if you want all configured aliases to redirect. Allow inbound TCP ports 80 and 443 (and optionally UDP 443 for HTTP/3).
2. Copy `.env.production.example` to `.env.production`; set `DOMAIN=zecuron.com`.
3. Copy `backend/.env.production.example` to `backend/.env.production`. Set the production database URL, the Supabase project URL and publishable key, the intended `ADMIN_EMAIL`, and any provider keys you use. URL-encode reserved characters in the database password.

   In Supabase Dashboard → Authentication → URL Configuration, set the Site URL to `https://app.zecuron.com` and allow `https://app.zecuron.com/auth/callback` plus `http://localhost:3000/auth/callback` for local development. Keep email confirmation enabled. Set your production SMTP sender under Supabase Authentication → SMTP Settings so confirmation and password-recovery emails use your working mail provider. Backend SMTP settings remain for scan notification emails.
4. Set `SCAN_ALLOWED_TARGETS=zecuron.com,zecuron.in` only if scans should be limited to assets on these domains. The production backend refuses to start without an explicit allowlist. Configure network egress controls at your host/cloud provider before enabling scanning.
5. In the Supabase SQL Editor, first check whether migration history is present:

   ```sql
   SELECT to_regclass('public.alembic_version') AS migration_table;
   ```

   If this returns a table, inspect its recorded revision:

   ```sql
   SELECT version_num FROM public.alembic_version;
   ```

   A matching revision number alone does not prove that the schema is current:
   compare live columns with the SQLAlchemy models as well. The configured
   Supabase database had schema drift, so its disposable app tables were
   rebuilt from current models and Alembic stamped at `a1b2c3d4e5f6`. The auth
   migration was then applied; the configured database is now at
   `b7c8d9e0f1a2`. The rebuild cleared the previous app-table data.
   The repository has no core-schema baseline and its oldest revision includes
   test-table cleanup. For a different disposable database, use the guarded
   `backend/scripts/rebuild_disposable_database.py` procedure documented in
   `backend/DB_MIGRATIONS.md`. For a database whose data must be preserved,
   prepare a reviewed schema reconciliation migration instead.

   The Supabase Auth migration is
   [b7c8d9e0f1a2_move_auth_identity_to_supabase.py](<backend/alembic/versions/b7c8d9e0f1a2_move_auth_identity_to_supabase.py>).
   The configured database already has this migration. For another database
   that has been verified at `a1b2c3d4e5f6` and matches the expected schema,
   apply it from the repository root with:

   ```bash
   docker compose --env-file .env.production -f docker/docker-compose.production.yml run --rm backend alembic upgrade head
   ```

   It adds a Supabase user ID link, makes legacy password hashes nullable, and
   removes obsolete OTP fields and the custom refresh-token table while
   preserving profiles, roles, credits, scans, and targets. Confirm the new
   revision in SQL Editor before starting the app. The older
   [227e2b14d0fd_add_is_admin_to_users.py](<backend/alembic/versions/227e2b14d0fd_add_is_admin_to_users.py>)
   introduces the role column. You do not need a separate admin table.

   For a different database, verify its schema and migration history first.
   Never run the disposable rebuild script against data you need to keep.

6. Build and start the production stack:

   ```bash
   docker compose --env-file .env.production -f docker/docker-compose.production.yml up --build -d
   ```

   Caddy serves the apps at `https://app.zecuron.com` and `https://admin.zecuron.com`. Check logs with `docker compose --env-file .env.production -f docker/docker-compose.production.yml logs -f`.

7. Register the account whose email matches `ADMIN_EMAIL` and open the Supabase confirmation link. That signs the user into the app and creates the local profile; if it does not, sign in once before promotion. Then grant its stored admin role with:

   ```bash
   docker compose --env-file .env.production -f docker/docker-compose.production.yml run --rm backend python scripts/promote_admin.py admin@example.com
   ```

   Replace the example argument with the configured address. Admin access is granted only by the database `is_admin` role; matching an email alone does not grant privileges.

The example assumes one backend replica because its rate limits use in-memory storage. Use a shared rate-limit store or edge limits before scaling the API horizontally. The scanner still runs as an in-process background task; see the P1 durable-job item in [GO_LIVE_REMEDIATION_PLAN.md](GO_LIVE_REMEDIATION_PLAN.md).

Supabase Auth owns passwords, email confirmation, password recovery, and browser sessions. The FastAPI backend validates Supabase access tokens and continues to enforce application roles from the `users.is_admin` database field. Supabase access tokens are JWTs internally; the app no longer issues its own JWTs or email OTP codes. The publishable key may be used in the browser; never expose the database URL, SMTP credentials, provider secrets, or a Supabase secret/service-role key through a `NEXT_PUBLIC_*` variable.

### User credits

New users receive 50 credits by default. Passive and active scans cost 1 credit; full scans cost 2. Automatic daily resets are disabled, so usage remains charged until an admin resets the counters. Existing users keep their stored limit and usage values. Admins can set an individual user's limit; the admin page's global “default limit” action currently reports success without persisting a new default.

### Backend smoke tests
From the `backend` directory, run `python -m unittest discover -s tests -v` after installing backend requirements.

---

## 🛠️ Tech Stack

- **Backend:** FastAPI, Uvicorn, SQLAlchemy, Alembic, Pydantic
- **Frontend:** Next.js (App Router), React 19, Tailwind CSS, Radix UI, Recharts, GSAP
- **Database:** PostgreSQL (Cloud Supabase / Local PostgreSQL)
- **Bundled Security Tools:** Nmap, Whois, DNS utilities (`dnsutils`)
- **AI Intelligence:** Google Gemini (`google-genai`), OpenRouter (Llama 3.3, DeepSeek R1), Ollama
- **Deployment:** Docker, Docker Compose

---

## 🏗️ Architecture

The multi-tier architecture cleanly separates user presentation, API routing, asynchronous tool workers, data persistence, and intelligence aggregation:

**Client (Next.js) → FastAPI Gateway → Asynchronous Scan Engine → Security Tools / OSINT APIs → Supabase / PostgreSQL → AI Synthesis & PDF Export**

<div align="center">
&nbsp; <img src="images/architecture.png" width="80%" alt="ReconXplorer Architecture">
</div>

---

## 💻 Usage
1. Open your browser and navigate to `http://localhost:3000` for the user dashboard.
2. Sign in or create an account. New accounts use a Supabase email confirmation link; password recovery is available from the login page.
3. Enter your target domain or IP in the "Autonomous Scan" interface.
4. Select your scanning depth (Passive OSINT, Active Probe, or Full Intelligence) and initiate the operation.
5. Watch the real-time radar scan progress and multi-stage status updates.
6. Once complete, explore the detailed breakdown tabs (Risk Overview, AI Report, Passive Recon, Threat Intel, Active Scan) or export a PDF report.

---

## ⚠️ Disclaimer

**This project is created for educational and authorized security testing only.**
Do not scan systems, networks, or applications for which you do not have explicit, written permission. The developers assume no liability and are not responsible for any misuse or damage caused by this program.
