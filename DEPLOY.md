# Deploying SkillnaviX on Render + Neon PostgreSQL (One-Service Setup)

SkillnaviX deploys as a **single Render Web Service**:
- The Express backend serves the compiled React app from `client/dist` and falls back to `client/dist/index.html` for all non-`/api` routes.
- All API routes live under `/api`, and the React frontend calls relative `/api/...` paths — so **no `API_URL` or CORS configuration is needed**.
- On startup, the server validates production environment variables, connects to **Neon PostgreSQL over SSL**, runs pending SQL migrations idempotently (`schema_migrations`), and safely upserts baseline course/skill seed data without deleting existing records.
- In production (`NODE_ENV=production`), `.env` files are never read from disk, `pglite` is blocked, OTP console mode is permanently disabled, and secrets/OTPs are never logged.

---

## 1. Create the Neon PostgreSQL Database

1. Sign in to [Neon](https://console.neon.tech) and click **New Project**.
2. Choose a PostgreSQL version (16+) and a region close to your Render region (for example, **Singapore** or **US East**).
3. In the Neon dashboard, open **Connection Details** and copy the **Connection string** (pooled or direct). It looks like:
   ```text
   postgresql://<user>:<password>@<endpoint>.neon.tech/<dbname>?sslmode=require
   ```
4. Keep this value ready for Render's `DATABASE_URL` environment variable. SSL is enabled automatically for Neon (`*.neon.tech` and `sslmode=require`).

---

## 2. Create the Render Web Service

Push your repository to GitHub/GitLab, then in [Render](https://dashboard.render.com):

1. Click **New +** -> **Web Service** and connect your SkillnaviX repository.
2. Choose **either** deployment runtime:

### Option A: Native Node (Recommended — Fastest Deploys)
- **Runtime:** `Node` (Node 20+; set `NODE_VERSION=20` if needed)
- **Build Command:**
  ```bash
  npm run build
  ```
- **Start Command:**
  ```bash
  npm start
  ```

### Option B: Docker
- **Runtime:** `Docker`
- **Dockerfile Path:** `./Dockerfile`
- The multi-stage `Dockerfile` builds `client/dist`, installs server production dependencies, and runs `node server/src/index.js`.

3. Under **Advanced** settings on Render:
   - **Health Check Path:** `/api/health`
   - Leave **Auto-Deploy** enabled if you want deploys on push.

---

## 3. Environment Variables to Set in Render

Configure these under **Environment -> Environment Variables** in Render (never commit real values to Git).

### Required in Production
| Variable | Description |
|---|---|
| `NODE_ENV` | Must be `production`. Enables `client/dist` static serving, blocks `pglite` and OTP console mode, and reads config strictly from environment variables. |
| `DATABASE_URL` | Full Neon PostgreSQL connection string (with `?sslmode=require`). |
| `JWT_SECRET` | Strong random secret (at least 32 characters) for signing auth tokens. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |

> **Note on `PORT`:** Render automatically injects `PORT` (typically `10000`). The server binds to `0.0.0.0` on `process.env.PORT` (default `4000` locally). Do not hardcode `PORT` on Render unless needed.

### Recommended Feature Keys (Server-Only)
| Variable | Feature Powered |
|---|---|
| `ENCRYPTION_KEY` | 32-byte hex key (64 hex chars) for encrypting resumes and mock interview records at rest. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `TEXTBEE_API_KEY` | TextBee API key for real SMS OTP delivery on sign-up, sign-in verification, and password reset. |
| `TEXTBEE_DEVICE_ID` | TextBee Android gateway device ID. |
| `GEMINI_API_KEY` | Google Gemini API key (used on the server for AI Aptitude tests, AI Study Notes, and Doubt Chat/Interviews if `LLM_API_KEY` is not set separately). |
| `GEMINI_MODEL` | Optional Gemini model override (defaults to `gemini-2.5-flash`). |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key (server-only) for language-selectable topic videos cached in PostgreSQL. |
| `OTP_MODE` | Set to `sms` (console mode is forbidden and rejected in production). |

### Optional Integrations & Tuning
| Variable | Default / Purpose |
|---|---|
| `ENFORCE_HTTPS` | Set to `true` on Render so all non-HTTPS requests behind Render's TLS proxy are redirected/blocked. |
| `SERVE_CLIENT` | Defaults to `true` in `NODE_ENV=production`. |
| `DB_SSL` | Auto-enabled for Neon (`*.neon.tech`, `sslmode=require`, and remote production hosts). Set `false` only for local non-SSL Postgres testing. |
| `DB_SSL_REJECT_UNAUTHORIZED` | Optional (`true` to enforce strict CA verification against Neon's root CA). |
| `PG_POOL_MAX` | Max Postgres pool connections (default `10`). |
| `JWT_EXPIRES_IN` | JWT session TTL (default `12h`). |
| `SMTP_USER` / `SMTP_PASS` | Optional Gmail/SMTP credentials if email OTP fallback is needed. |
| `LLM_API_KEY` / `LLM_PROVIDER` / `LLM_MODEL` | Optional separate LLM key/provider (`gemini` or `openai`) for mock interviews and doubt chat. |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` / `ADZUNA_COUNTRY` | Optional Adzuna Jobs API credentials (`in` default). |
| `JOOBLE_API_KEY` | Optional Jooble Jobs API key. |
| `NCS_API_KEY` / `NCS_API_URL` | Optional National Career Service API config. |
| `EMAIL_SERVICE_ENABLED` / `EMAIL_WEBHOOK_URL` / `EMAIL_FROM` | Optional job-alert email webhook settings. |

---

## 4. Verify the Deployment

Once Render reports **Live**, check:
1. **Health endpoint:** Open `https://<your-service>.onrender.com/api/health`
   - Expected `200 OK` JSON with `"status": "ok"`, `"db": "ok"`, `"dbDriver": "pg"`.
2. **Frontend SPA:** Open `https://<your-service>.onrender.com/` and refresh a deep route like `/courses` or `/signin` — both should render the React app cleanly with no 404.
3. **Unknown API route:** Open `https://<your-service>.onrender.com/api/does-not-exist` — should return JSON `404` (`NOT_FOUND`), not `index.html`.

---

## 5. Test Production Mode Locally (Port 4000)

1. Build the React frontend:
   ```bash
   npm run build:client
   ```
2. Start the server in production mode with environment variables (never using `.env` files in production):

   **PowerShell (Windows):**
   ```powershell
   $env:NODE_ENV = "production"
   $env:PORT = "4000"
   $env:DATABASE_URL = "postgresql://<user>:<password>@localhost:5432/skillnavix"
   $env:JWT_SECRET = "<your-32-char-random-secret>"
   $env:OTP_MODE = "sms"
   node server/src/index.js
   ```

   **Bash (macOS / Linux):**
   ```bash
   NODE_ENV=production PORT=4000 DATABASE_URL="postgresql://<user>:<password>@localhost:5432/skillnavix" JWT_SECRET="<your-32-char-random-secret>" OTP_MODE=sms node server/src/index.js
   ```

3. Verify both the site and API on port 4000:
   - `http://localhost:4000/` -> serves `client/dist/index.html`
   - `http://localhost:4000/courses` -> SPA fallback returns `client/dist/index.html`
   - `http://localhost:4000/api/health` -> returns `200 OK` with `"db": "ok"`, `"dbDriver": "pg"`
