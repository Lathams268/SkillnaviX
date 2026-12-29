import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_ENV_PATH = path.resolve(__dirname, '../../.env');
const SERVER_ENV_PATH = path.resolve(__dirname, '../.env');
const BACKEND_ENV_PATH = path.resolve(__dirname, '../../backend/.env');

// In non-production (development/test), load local .env files if present.
// In production (Render / Docker), read PORT, DATABASE_URL, JWT_SECRET, and all keys ONLY from environment variables.
const TEST_SKIP_LIVE_KEYS = new Set([
  'GEMINI_API_KEY',
  'YOUTUBE_API_KEY',
  'LLM_API_KEY',
  'TEXTBEE_API_KEY'
]);

if (process.env.NODE_ENV !== 'production') {
  for (const envPath of [BACKEND_ENV_PATH, SERVER_ENV_PATH, ROOT_ENV_PATH]) {
    if (!fs.existsSync(envPath)) continue;
    const parsed = dotenv.parse(fs.readFileSync(envPath, 'utf8'));
    for (const [key, value] of Object.entries(parsed)) {
      if (!value) continue;
      if (process.env.NODE_ENV === 'test' && TEST_SKIP_LIVE_KEYS.has(key)) continue;
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

const INSECURE_DEFAULT_SECRETS = new Set([
  'skillnavix-dev-secret-change-in-production',
  'change-this-to-a-long-random-secret-in-production',
  'dev-secret',
  'secret'
]);

export function validateProductionConfig(env = process.env) {
  if (String(env.NODE_ENV || '').trim().toLowerCase() !== 'production') {
    return;
  }

  const errors = [];
  if (!String(env.DATABASE_URL || '').trim()) {
    errors.push('DATABASE_URL is required in production (Neon PostgreSQL connection string).');
  }
  if (String(env.DB_DRIVER || '').trim().toLowerCase() === 'pglite') {
    errors.push('DB_DRIVER=pglite is forbidden in production. Use PostgreSQL via DATABASE_URL.');
  }
  const jwtSecret = String(env.JWT_SECRET || '').trim();
  if (!jwtSecret || INSECURE_DEFAULT_SECRETS.has(jwtSecret) || jwtSecret.length < 16) {
    errors.push('JWT_SECRET must be set to a strong random value (at least 16 characters) in production.');
  }
  if (String(env.OTP_MODE || '').trim().toLowerCase() === 'console') {
    errors.push('OTP_MODE=console is forbidden in production.');
  }
  if (String(env.EXPOSE_DEV_OTP || '').trim().toLowerCase() === 'true') {
    errors.push('EXPOSE_DEV_OTP=true is forbidden in production.');
  }

  if (errors.length > 0) {
    throw new Error(`Invalid production configuration:\n- ${errors.join('\n- ')}`);
  }
}

const llmApiKey = (process.env.LLM_API_KEY || '').trim();
const llmProvider = (
  process.env.LLM_PROVIDER || (llmApiKey.startsWith('AIza') ? 'gemini' : 'openai')
).toLowerCase();

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'skillnavix-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  clientOrigin: (
    process.env.CLIENT_ORIGIN ||
    (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173')
  ).trim(),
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
  serveClient:
    process.env.SERVE_CLIENT !== 'false' &&
    (process.env.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true'),
  privacyPolicyVersion: process.env.PRIVACY_POLICY_VERSION || '2026-12-v1',
  // AI Study Notes & AI Aptitude (Gemini API — server-only key from .env)
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  // YouTube Data API v3 (server-only key from .env)
  youtubeApiKey: (process.env.YOUTUBE_API_KEY || '').trim()
};
