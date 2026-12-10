-- Migration 005: Phase 4 (Ecosystem) tables & non-destructive extensions
-- Does NOT drop any tables or delete any rows.

-- 1. Extend users table: add TPO role, study_year for job eligibility, and tpo_consent for privacy
ALTER TABLE users ADD COLUMN IF NOT EXISTS study_year INTEGER;
ALTER TABLE users ADD COLUMN IF NOT EXISTS tpo_consent BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS tpo_consent_updated_at TIMESTAMPTZ;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_role_check') THEN
    ALTER TABLE users DROP CONSTRAINT users_role_check;
  END IF;
  ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('student', 'mentor', 'tpo', 'admin'));

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_study_year_check') THEN
    ALTER TABLE users ADD CONSTRAINT users_study_year_check CHECK (study_year IS NULL OR study_year BETWEEN 1 AND 5);
  END IF;
END $$;

-- 2. Manually curated list of 15-20 top recruiters (official career portals only)
CREATE TABLE IF NOT EXISTS curated_recruiters (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(80) UNIQUE NOT NULL,
  name VARCHAR(140) NOT NULL,
  industry VARCHAR(100) NOT NULL,
  careers_url TEXT NOT NULL,
  primary_domain_slug VARCHAR(64),
  eligible_years JSONB NOT NULL DEFAULT '[3,4]'::jsonb,
  default_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Job & internship listings (official APIs: Adzuna, Jooble, NCS + curated recruiters only)
CREATE TABLE IF NOT EXISTS job_listings (
  id SERIAL PRIMARY KEY,
  source VARCHAR(24) NOT NULL CHECK (source IN ('adzuna', 'jooble', 'ncs', 'curated')),
  external_id VARCHAR(180),
  dedupe_key VARCHAR(255) UNIQUE NOT NULL,
  company_name VARCHAR(160) NOT NULL,
  title VARCHAR(200) NOT NULL,
  listing_type VARCHAR(24) NOT NULL DEFAULT 'job' CHECK (listing_type IN ('job', 'internship')),
  location VARCHAR(160) NOT NULL DEFAULT 'India / Remote',
  description TEXT NOT NULL DEFAULT '',
  apply_url TEXT NOT NULL,
  domain_id INTEGER REFERENCES domains(id) ON DELETE SET NULL,
  domain_slug VARCHAR(64),
  eligible_years JSONB NOT NULL DEFAULT '[2,3,4]'::jsonb,
  raw_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_job_listings_active_posted ON job_listings (is_active, posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_job_listings_source ON job_listings (source);
CREATE INDEX IF NOT EXISTS idx_job_listings_domain ON job_listings (domain_id);

-- 4. Canonical skills extracted from each listing via master skill & synonym table
CREATE TABLE IF NOT EXISTS job_listing_skills (
  id SERIAL PRIMARY KEY,
  job_listing_id INTEGER NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  matched_term VARCHAR(120) NOT NULL DEFAULT '',
  UNIQUE (job_listing_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_job_listing_skills_listing ON job_listing_skills (job_listing_id);
CREATE INDEX IF NOT EXISTS idx_job_listing_skills_skill ON job_listing_skills (skill_id);

-- 5. Scheduled job sync audit log
CREATE TABLE IF NOT EXISTS job_sync_runs (
  id SERIAL PRIMARY KEY,
  trigger_type VARCHAR(32) NOT NULL DEFAULT 'scheduled',
  sources_checked JSONB NOT NULL DEFAULT '[]'::jsonb,
  fetched_count INTEGER NOT NULL DEFAULT 0,
  inserted_count INTEGER NOT NULL DEFAULT 0,
  deduped_count INTEGER NOT NULL DEFAULT 0,
  alerts_created INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'completed',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Extend notifications to support job alerts (role, company, apply link, missing skills)
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS job_listing_id INTEGER REFERENCES job_listings(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

DO $$
DECLARE
  con_name TEXT;
BEGIN
  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON t.oid = c.conrelid
  WHERE t.relname = 'notifications'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) LIKE '%inactivity_alert%'
  LIMIT 1;

  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE notifications DROP CONSTRAINT %I', con_name);
  END IF;

  ALTER TABLE notifications ADD CONSTRAINT notifications_type_check
    CHECK (type IN ('inactivity_alert', 'mentor_reminder', 'job_alert'));
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_user_job_alert
  ON notifications (user_id, job_listing_id)
  WHERE type = 'job_alert' AND job_listing_id IS NOT NULL;

-- 7. 24/7 Scoped AI Doubt Chat history
CREATE TABLE IF NOT EXISTS doubt_chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES domains(id) ON DELETE SET NULL,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
  role VARCHAR(16) NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  ai_mode VARCHAR(16) NOT NULL DEFAULT 'mock',
  is_demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  is_fallback BOOLEAN NOT NULL DEFAULT FALSE,
  in_scope BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doubt_chat_user_created ON doubt_chat_messages (user_id, created_at ASC, id ASC);
