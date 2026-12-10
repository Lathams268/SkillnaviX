-- Migration 004: Phase 3 (AI Core) tables
-- Does NOT drop any tables or delete any rows.

-- 1. Curated sample companies (top recruiters)
CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  industry VARCHAR(100) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Company roles linked optionally to Phase 2 target_roles
CREATE TABLE IF NOT EXISTS company_roles (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  target_role_id INTEGER REFERENCES target_roles(id) ON DELETE SET NULL,
  slug VARCHAR(80) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  min_avg_score INTEGER NOT NULL DEFAULT 60 CHECK (min_avg_score BETWEEN 0 AND 100),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (company_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_company_roles_company ON company_roles (company_id);

-- 3. Required Phase 2 skills and scores per company role
CREATE TABLE IF NOT EXISTS company_role_skills (
  id SERIAL PRIMARY KEY,
  company_role_id INTEGER NOT NULL REFERENCES company_roles(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  required_score INTEGER NOT NULL CHECK (required_score BETWEEN 0 AND 100),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (company_role_id, skill_id)
);

-- 4. Mock interview sessions (text-only; answers encrypted at rest; demo mode clearly labelled)
CREATE TABLE IF NOT EXISTS mock_interviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  company_role_id INTEGER NOT NULL REFERENCES company_roles(id) ON DELETE CASCADE,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at TIMESTAMPTZ,
  level_check_passed BOOLEAN NOT NULL DEFAULT TRUE,
  avg_skill_score INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'fallback_error')),
  ai_mode VARCHAR(16) NOT NULL DEFAULT 'mock',
  is_demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  mode_label VARCHAR(80) NOT NULL DEFAULT 'Demo mode - sample scores',
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  encrypted_answers TEXT,
  evaluations JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_mock_interviews_user_date ON mock_interviews (user_id, created_at DESC);

-- 5. Real interview failure reviews (encrypted student report + AI estimate & fix plan)
CREATE TABLE IF NOT EXISTS interview_failure_reviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(120) NOT NULL,
  role_name VARCHAR(120) NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_at TIMESTAMPTZ,
  encrypted_report TEXT NOT NULL,
  weak_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  fix_plan JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimate_label VARCHAR(160) NOT NULL DEFAULT 'Estimate based on what the student reported',
  ai_mode VARCHAR(16) NOT NULL DEFAULT 'mock',
  is_demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  mode_label VARCHAR(80) NOT NULL DEFAULT 'Demo mode - sample scores',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_failure_reviews_user_date ON interview_failure_reviews (user_id, created_at DESC);
