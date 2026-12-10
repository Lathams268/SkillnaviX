-- Migration 006: Phase 5 (Growth) tables & non-destructive extensions
-- Does NOT drop any tables or delete any rows.

-- 1. Extend users table: add 'company' role, company_name, and student company_opt_in consent
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name VARCHAR(160);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_opt_in BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_opt_in_updated_at TIMESTAMPTZ;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_role_check') THEN
    ALTER TABLE users DROP CONSTRAINT users_role_check;
  END IF;
  ALTER TABLE users ADD CONSTRAINT users_role_check
    CHECK (role IN ('student', 'mentor', 'tpo', 'company', 'admin'));
END $$;

-- 2. Extend user_skills with verification flag & source (resume/GitHub pre-fills stay unverified until test pass)
ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS source VARCHAR(32) NOT NULL DEFAULT 'assessment';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_skills_source_check') THEN
    ALTER TABLE user_skills ADD CONSTRAINT user_skills_source_check
      CHECK (source IN ('assessment', 'resume', 'github', 'resume_github'));
  END IF;
END $$;

-- 3. Curated courses catalog (free resources + paid certificate options with official URLs)
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) UNIQUE NOT NULL,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  provider VARCHAR(80) NOT NULL,
  official_url TEXT NOT NULL,
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  has_certificate BOOLEAN NOT NULL DEFAULT FALSE,
  cost_inr INTEGER NOT NULL DEFAULT 0 CHECK (cost_inr >= 0),
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.50 CHECK (rating >= 0 AND rating <= 5),
  level VARCHAR(24) NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  level_order INTEGER NOT NULL DEFAULT 1 CHECK (level_order IN (1, 2, 3)),
  duration_hours INTEGER NOT NULL DEFAULT 10,
  description TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_skill_level ON courses (skill_id, level_order, is_free DESC, rating DESC);

-- 4. Student course completions (powers next-level course suggestions)
CREATE TABLE IF NOT EXISTS user_course_completions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_course_completions_user ON user_course_completions (user_id, completed_at DESC);

-- 5. Encrypted student resumes & GitHub analysis snapshots (consent-gated & deletable)
CREATE TABLE IF NOT EXISTS student_resumes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL DEFAULT 'text/plain',
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at TIMESTAMPTZ,
  github_username VARCHAR(100),
  encrypted_file TEXT NOT NULL,
  encrypted_analysis TEXT NOT NULL,
  extracted_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_resumes_user ON student_resumes (user_id, created_at DESC);

-- 6. Company Portal contact requests (contact details shared ONLY after student agrees)
CREATE TABLE IF NOT EXISTS company_contact_requests (
  id SERIAL PRIMARY KEY,
  company_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  UNIQUE (company_user_id, student_user_id)
);

CREATE INDEX IF NOT EXISTS idx_company_contact_student ON company_contact_requests (student_user_id, status);
CREATE INDEX IF NOT EXISTS idx_company_contact_company ON company_contact_requests (company_user_id, status);

-- 7. Extend notifications type check to allow company_contact_request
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
    CHECK (type IN ('inactivity_alert', 'mentor_reminder', 'job_alert', 'company_contact_request'));
END $$;
