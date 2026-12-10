-- Migration 001: Non-destructively extend existing public tables (users, otp_codes, domains)
-- Does NOT drop any tables or delete any rows.

CREATE TABLE IF NOT EXISTS domains (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  domain_id INTEGER REFERENCES domains(id)
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extend users (existing column changes: email -> DROP NOT NULL for mobile-only signups; name -> VARCHAR(120))
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ALTER COLUMN name TYPE VARCHAR(120);

ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS auid VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS active_session_id VARCHAR(128);
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_mobile_key') THEN
    ALTER TABLE users ADD CONSTRAINT users_mobile_key UNIQUE (mobile);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_contact_required') THEN
    ALTER TABLE users ADD CONSTRAINT users_contact_required CHECK (email IS NOT NULL OR mobile IS NOT NULL);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_mobile ON users (mobile);

-- Extend otp_codes (no existing columns altered or dropped)
ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS channel VARCHAR(16) NOT NULL DEFAULT 'email';
ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS target VARCHAR(255) NOT NULL DEFAULT '';
ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS purpose VARCHAR(32) NOT NULL DEFAULT 'signup';
ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS max_attempts INTEGER NOT NULL DEFAULT 5;
ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'otp_codes_channel_check') THEN
    ALTER TABLE otp_codes ADD CONSTRAINT otp_codes_channel_check CHECK (channel IN ('email', 'mobile'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'otp_codes_purpose_check') THEN
    ALTER TABLE otp_codes ADD CONSTRAINT otp_codes_purpose_check CHECK (purpose IN ('signup', 'password_reset'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_otp_codes_user_purpose ON otp_codes (user_id, purpose, created_at DESC);

-- Extend domains (no existing columns altered or dropped; preserves all existing rows)
ALTER TABLE domains ADD COLUMN IF NOT EXISTS slug VARCHAR(64);
ALTER TABLE domains ADD COLUMN IF NOT EXISTS category VARCHAR(32) NOT NULL DEFAULT 'domain';
ALTER TABLE domains ADD COLUMN IF NOT EXISTS icon VARCHAR(64);
ALTER TABLE domains ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE domains ADD COLUMN IF NOT EXISTS is_available BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE domains ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE domains
SET slug = CASE LOWER(TRIM(name))
  WHEN 'python' THEN 'python'
  WHEN 'java' THEN 'java'
  WHEN 'ai/ml' THEN 'ai-ml'
  WHEN 'full stack' THEN 'full-stack'
  WHEN 'cloud' THEN 'cloud'
  WHEN 'cybersecurity' THEN 'cyber-security'
  WHEN 'cyber security' THEN 'cyber-security'
  ELSE TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(name), '[^a-z0-9]+', '-', 'g'))
END
WHERE slug IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'domains_slug_key') THEN
    ALTER TABLE domains ADD CONSTRAINT domains_slug_key UNIQUE (slug);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'domains_category_check') THEN
    ALTER TABLE domains ADD CONSTRAINT domains_category_check CHECK (category IN ('domain', 'core_subject'));
  END IF;
END $$;
