# SkillnaviX Cloud Deployment, Mobile & Pilot Guide

This guide covers deploying **SkillnaviX (Phases 1–6)** to a cloud environment with HTTPS, environment-based secrets, scheduled jobs, backups, monitoring, mobile screenshot protection, and pilot rollout.

---

## 1. Environment-Based Secrets (Never Commit `.env`)

Configure all secrets as environment variables in your cloud platform (Cloud Run, Render, Railway, AWS ECS, or Linux VM with systemd):

| Variable | Required in Prod | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables HSTS, HTTPS enforcement, and production optimizations |
| `ENFORCE_HTTPS` | `true` | Rejects plain HTTP `/api/*` calls (`403 HTTPS_REQUIRED`) and redirects web requests to HTTPS |
| `SERVE_CLIENT` | `true` | Serves the compiled React PWA from Express when using the single-container `Dockerfile` |
| `DATABASE_URL` | Yes | Managed PostgreSQL connection string (`?sslmode=require` recommended) |
| `JWT_SECRET` | Yes | 64+ char random secret for JWT signing |
| `ENCRYPTION_KEY` | Yes | 32-byte hex or base64 key for AES-256-GCM encryption (resumes, mock interview answers, failure reports) |
| `CLIENT_ORIGIN` | Yes | Exact HTTPS origin (e.g. `https://app.skillnavix.edu`) |
| `EXPOSE_DEV_OTP` | `false` | Must be `false` in production |
| `LLM_API_KEY` | Optional | Backend-only Gemini or OpenAI key for AI interviews, Doubt Chat, and Voice STT |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | Optional | Backend-only official Adzuna Jobs API credentials |
| `JOOBLE_API_KEY` | Optional | Backend-only official Jooble Jobs API key |
| `NCS_API_KEY`, `NCS_API_URL` | Optional | Backend-only official National Career Service API credentials |
| `EMAIL_SERVICE_ENABLED`, `EMAIL_WEBHOOK_URL` / `SMTP_HOST` | Optional | Enables email delivery for job alerts alongside in-app alerts |

---

## 2. Cloud Deployment Steps (Docker / Managed Platform)

1. **Provision Managed PostgreSQL** (PostgreSQL 16+ with TLS enabled and automated daily snapshots).
2. **Build & Run Container**:
   ```bash
   docker build -t skillnavix:latest .
   docker run -d --name skillnavix -p 4000:4000 --env-file .env.production skillnavix:latest
   ```
3. **Terminate TLS (HTTPS Everywhere)**:
   - Place behind Cloudflare, Nginx + Let's Encrypt, AWS ALB, or Google Cloud Run managed HTTPS.
   - Ensure the reverse proxy forwards `X-Forwarded-Proto: https`. Express sets `trust proxy = 1`, enables HSTS (`max-age=31536000; includeSubDomains; preload`), and enforces HTTPS.
4. **Run Non-Destructive Migrations & Seed**:
   ```bash
   npm --prefix server run migrate
   npm --prefix server run seed
   ```
   *(Never pass `--reset` in production!)*

---

## 3. Scheduled Jobs & Regular Backups

- **In-Process Scheduled Jobs** (auto-started by `server/src/index.js` when `NODE_ENV !== 'test'`):
  - **Daily 10-day Inactivity Smart Alerts** (`startInactivityScheduler()`)
  - **Official Job Feed Sync + Deduplication + Job Alerts** (`startJobSyncScheduler()`, interval controlled by `JOB_SYNC_INTERVAL_HOURS`, default 12h)
- **Automated Daily Database Backups**:
  Schedule via system cron or cloud scheduler:
  ```cron
  0 2 * * * cd /app && npm --prefix server run backup
  ```
  `server/scripts/backup-db.js` runs `pg_dump` into `backups/` and automatically prunes files older than `BACKUP_RETENTION_DAYS` (default 14 days). Upload encrypted backups to off-server object storage (S3/GCS).

---

## 4. Logging & Monitoring

- **Structured JSON Logs**: Every HTTP request logs `{ ts, level, requestId, method, path, status, durationMs }` without logging tokens, passwords, emails, or request bodies.
- **Health Probe**: `GET /api/health` returns `{ status, service, phase, dbDriver, uptimeSeconds, timestamp }`.
- **Protected Metrics**: `GET /api/health/metrics` (TPO/Admin JWT required) reports request totals, 4xx/5xx error counts, average latency, and memory RSS.

---

## 5. Mobile App Wrapper (PWA + Android `FLAG_SECURE` + iOS Screenshot Detection)

SkillnaviX ships as an installable **PWA** (`client/public/manifest.webmanifest` + `client/public/sw.js`) and includes a ready-to-use native mobile bridge (`client/src/utils/mobileSecurity.js`):

- **Android (Capacitor / React Native WebView)**:
  When a student opens `/test/:attemptId`, `TestPage` calls `enableAndroidSecureWindow()`. In your Android native wrapper, listen for `SET_FLAG_SECURE` (or install `@capacitor-community/privacy-screen`):
  ```kotlin
  // Native Android Activity
  if (enabled) {
      window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
  } else {
      window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
  }
  ```
- **iOS (Capacitor / React Native WebView)**:
  iOS does not allow blocking OS screenshots, so register `UIApplication.userDidTakeScreenshotNotification` in native Swift and dispatch `window.dispatchEvent(new CustomEvent('skillnavix:ios-screenshot', { detail: { reason: 'iOS screenshot' } }))` into the WebView. `TestPage` immediately flags the attempt (`screenshot_flagged = TRUE`) on the backend and warns the student.

---

## 6. Pilot Rollout Protocol

1. Run full automated suite (`npm --prefix server test` — covers test gates, scoring, alerts, AI fallbacks, consent, and analytics).
2. Onboard one pilot batch of 25–50 engineering students (1 mentor, 1 TPO, 1 demo company).
3. Collect issues via the built-in `/feedback` screen and monitor `/analytics` (active students, test pass rates, chapter drop-off funnel).
4. Fix top friction points, re-verify tests, and repeat pilot if needed before college-wide launch.
