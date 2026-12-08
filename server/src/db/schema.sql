-- SkillnaviX Phase 1 (MVP) PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users (open signup; AUID is optional with no approved-list check)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE,
  mobile VARCHAR(30) UNIQUE,
  auid VARCHAR(64),
  password_hash TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  active_session_id VARCHAR(128),
  selected_subject_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT users_contact_required CHECK (email IS NOT NULL OR mobile IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_mobile ON users (mobile);

-- 2. OTP verifications (5-minute expiry, limited attempts)
CREATE TABLE IF NOT EXISTS otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR(16) NOT NULL CHECK (channel IN ('email', 'mobile')),
  target VARCHAR(255) NOT NULL,
  purpose VARCHAR(32) NOT NULL CHECK (purpose IN ('signup', 'password_reset')),
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_user_purpose ON otp_verifications (user_id, purpose, created_at DESC);

-- 3. Subjects (Domains & Core Engineering Subjects)
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(32) NOT NULL CHECK (category IN ('domain', 'core_subject')),
  description TEXT NOT NULL,
  icon VARCHAR(64),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_users_selected_subject'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT fk_users_selected_subject
      FOREIGN KEY (selected_subject_id) REFERENCES subjects(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 4. Levels (Basic, Intermediate, Advanced)
CREATE TABLE IF NOT EXISTS levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name VARCHAR(32) NOT NULL CHECK (name IN ('Basic', 'Intermediate', 'Advanced')),
  level_order INTEGER NOT NULL CHECK (level_order IN (1, 2, 3)),
  description TEXT NOT NULL DEFAULT '',
  UNIQUE (subject_id, level_order)
);

-- 5. Chapters (with YouTube references & study notes)
CREATE TABLE IF NOT EXISTS chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  level_id UUID NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  chapter_order INTEGER NOT NULL,
  title VARCHAR(180) NOT NULL,
  topic VARCHAR(120) NOT NULL,
  summary TEXT NOT NULL,
  notes_markdown TEXT NOT NULL,
  youtube_references JSONB NOT NULL DEFAULT '[]'::jsonb,
  question_count INTEGER NOT NULL DEFAULT 10 CHECK (question_count BETWEEN 10 AND 15),
  pass_percentage INTEGER NOT NULL DEFAULT 70,
  time_limit_seconds INTEGER NOT NULL DEFAULT 600,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  UNIQUE (level_id, chapter_order)
);

CREATE INDEX IF NOT EXISTS idx_chapters_subject ON chapters (subject_id);

-- 6. Question Bank (Chapter tests + Maths Aptitude test)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_type VARCHAR(24) NOT NULL CHECK (test_type IN ('chapter', 'aptitude')),
  chapter_id UUID REFERENCES chapters(id) ON DELETE CASCADE,
  topic VARCHAR(120) NOT NULL,
  prompt TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option_index INTEGER NOT NULL CHECK (correct_option_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL DEFAULT '',
  difficulty VARCHAR(24) NOT NULL DEFAULT 'medium'
);

CREATE INDEX IF NOT EXISTS idx_questions_chapter ON questions (chapter_id);
CREATE INDEX IF NOT EXISTS idx_questions_test_type ON questions (test_type);

-- 7. Per-student chapter unlock & pass state
CREATE TABLE IF NOT EXISTS user_chapter_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  is_passed BOOLEAN NOT NULL DEFAULT FALSE,
  best_score INTEGER NOT NULL DEFAULT 0,
  attempts_used INTEGER NOT NULL DEFAULT 0,
  bonus_attempts INTEGER NOT NULL DEFAULT 0,
  unlocked_at TIMESTAMPTZ,
  passed_at TIMESTAMPTZ,
  UNIQUE (user_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_progress_user ON user_chapter_progress (user_id);

-- 8. Test Attempts (chapter gate tests & maths aptitude tests)
CREATE TABLE IF NOT EXISTS test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_type VARCHAR(24) NOT NULL CHECK (test_type IN ('chapter', 'aptitude')),
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES chapters(id) ON DELETE SET NULL,
  topic VARCHAR(180) NOT NULL,
  question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  score_percentage INTEGER NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  pass_mark INTEGER NOT NULL DEFAULT 70,
  status VARCHAR(24) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired', 'terminated')),
  time_limit_seconds INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  attempt_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tab_switch_count INTEGER NOT NULL DEFAULT 0,
  proctoring_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  screenshot_blocking_enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_date ON test_attempts (user_id, attempt_date DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_user_chapter ON test_attempts (user_id, chapter_id);
