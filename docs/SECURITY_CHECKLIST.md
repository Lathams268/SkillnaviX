# SkillnaviX Security & Privacy Checklist (Phase 6)

| Area | Control | Status | Implementation Reference |
|---|---|---|---|
| **Transport Security** | HTTPS everywhere + HSTS (`1 year`, `includeSubDomains`, `preload`) | Verified | `server/src/middleware/observability.js`, `server/src/app.js` |
| **Rate Limiting** | Dedicated limiters on login, OTP, AI interview/STT, Doubt Chat, Feedback, and general API | Verified | `server/src/middleware/rateLimit.js` |
| **Input Validation** | Strict `zod` schemas on every POST/PATCH/query payload; parameterized SQL (`$1, $2...`) everywhere | Verified | `server/src/utils/validation.js`, all `server/src/routes/*.js` |
| **Authentication** | bcrypt password hashing, strong password rules, 5-min OTP with attempt cap, lockout after 5 failures, single active session per user | Verified | `server/src/routes/auth.js`, `server/src/middleware/auth.js` |
| **Role-Based Access Control (RBAC)** | Server-side `requireRole(...)` for `student`, `mentor` (assigned-only check), `tpo`, `company`, `admin`; public signup locked to `student` | Verified | `server/src/middleware/auth.js`, `routes/tracking.js`, `routes/tpo.js`, `routes/company.js` |
| **Encryption at Rest** | AES-256-GCM (`v1:iv:tag:ciphertext`) for mock interview answers, failure reports, and uploaded resume files | Verified | `server/src/utils/crypto.js`, `services/interviewService.js`, `services/resumeService.js` |
| **Zero Raw Audio Storage** | Voice interview audio is transcribed in memory and wiped (`buffer.fill(0)`) in `finally`; never written to disk or DB | Verified | `server/src/services/aiService.js` (`transcribeVoiceAnswerAndPurge`) |
| **Mobile Test Proctoring** | Android `FLAG_SECURE` bridge + iOS screenshot detection/flagging + tab-switch/blur/copy-paste blocking | Verified | `client/src/utils/mobileSecurity.js`, `client/src/pages/TestPage.jsx`, `server/src/routes/tests.js` |
| **Consent & Privacy Policy** | Public `/privacy` policy + live Consent Center (`/api/auth/privacy-consent`), TPO opt-in (zero PII), Company opt-in + per-request contact approval, right to delete resumes | Verified | `client/src/pages/PrivacyPolicyPage.jsx`, `services/tpoService.js`, `services/companyPortalService.js` |
| **Anonymous Usage Analytics** | Separate `anonymous_usage_events` table with NO `user_id`, email, IP, or PII columns; metadata PII key stripper | Verified | `server/src/services/analyticsService.js`, `007_phase6_launch.sql` |
| **Secret Isolation** | All external API keys (`LLM_API_KEY`, `ADZUNA_*`, `JOOBLE_API_KEY`, `NCS_*`, `ENCRYPTION_KEY`) kept exclusively on backend | Verified | `server/src/config.js` |
| **Database Backups** | Automated `pg_dump` backup script with configurable retention (`npm --prefix server run backup`) | Verified | `server/scripts/backup-db.js` |
| **Dependency Audit** | Run `npm --prefix server audit --omit=dev` and `npm --prefix client audit --omit=dev` before every release | Audited | Client prod deps: `0` vulnerabilities. Server prod deps: 1 advisory (`zod <4.6.6`, GHSA-mrhx-c7xc-m3w5, mitigated via Express `4mb` JSON body limit & array `.max(...)` bounds; upgrade to Zod v4 planned as a major migration). |
