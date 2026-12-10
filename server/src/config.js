import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_ENV_PATH = path.resolve(__dirname, '../../../.env');
const SERVER_ENV_PATH = path.resolve(__dirname, '../../.env');

// Load project root .env first (DATABASE_URL, LLM_API_KEY, ENCRYPTION_KEY), then optional server/.env
dotenv.config({ path: ROOT_ENV_PATH });
dotenv.config({ path: SERVER_ENV_PATH });

const llmApiKey = (process.env.LLM_API_KEY || '').trim();
const llmProvider = (
  process.env.LLM_PROVIDER || (llmApiKey.startsWith('AIza') ? 'gemini' : 'openai')
).toLowerCase();

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'skillnavix-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  otpTtlMinutes: 5,
  otpMaxAttempts: 5,
  otpResendCooldownSeconds: Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 60),
  otpHourlyTargetMax: Number(process.env.OTP_HOURLY_TARGET_MAX || 5),
  loginMaxFailures: 5,
  loginLockoutMinutes: 15,
  aptitudeQuestionCount: 12,
  aptitudeTimeLimitSeconds: 900,
  aptitudePassPercentage: 70,
  // Phase 3 AI Core settings (keys read only on server from root .env)
  llmApiKey,
  llmProvider,
  llmModel:
    process.env.LLM_MODEL ||
    (llmProvider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'),
  llmBaseUrl: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
  encryptionKey: (process.env.ENCRYPTION_KEY || '').trim(),
  interviewMinAvgScore: Number(process.env.INTERVIEW_MIN_AVG_SCORE || 60),
  interviewDailyLimit: Number(process.env.INTERVIEW_DAILY_LIMIT || 5),
  // Phase 4 Ecosystem settings (all external API keys remain strictly on backend)
  adzunaAppId: (process.env.ADZUNA_APP_ID || '').trim(),
  adzunaAppKey: (process.env.ADZUNA_APP_KEY || '').trim(),
  adzunaCountry: (process.env.ADZUNA_COUNTRY || 'in').trim().toLowerCase(),
  joobleApiKey: (process.env.JOOBLE_API_KEY || '').trim(),
  ncsApiKey: (process.env.NCS_API_KEY || '').trim(),
  ncsApiUrl: (process.env.NCS_API_URL || '').trim(),
  jobSyncIntervalHours: Number(process.env.JOB_SYNC_INTERVAL_HOURS || 12),
  jobMatchThreshold: Number(process.env.JOB_MATCH_THRESHOLD || 50),
  emailServiceEnabled: process.env.EMAIL_SERVICE_ENABLED === 'true',
  smtpHost: (process.env.SMTP_HOST || '').trim(),
  emailWebhookUrl: (process.env.EMAIL_WEBHOOK_URL || '').trim(),
  emailFrom: (process.env.EMAIL_FROM || 'alerts@skillnavix.local').trim(),
  // Phase 6 Launch settings
  enforceHttps: process.env.ENFORCE_HTTPS === 'true' || process.env.NODE_ENV === 'production',
  serveClient: process.env.SERVE_CLIENT === 'true',
  privacyPolicyVersion: process.env.PRIVACY_POLICY_VERSION || '2026-12-v1',
  // AI Study Notes (Gemini API — server-only key from server/.env or root .env)
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim()
};
