-- Migration 002: Create missing Phase 1 learning, question bank, progress, and test tables
-- Does NOT drop any tables or delete any rows.

-- 1. Levels (Basic, Intermediate, Advanced) per domain/subject
CREATE TABLE IF NOT EXISTS levels (
  id SERIAL PRIMARY KEY,
  domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  name VARCHAR(32) NOT NULL CHECK (name IN ('Basic', 'Intermediate', 'Advanced')),
  level_order INTEGER NOT NULL CHECK (level_order IN (1, 2, 3)),
  description TEXT NOT NULL DEFAULT '',
  UNIQUE (domain_id, level_order)
);

-- 2. Chapters (with 2-3 YouTube references & study notes)
CREATE TABLE IF NOT EXISTS chapters (
  id SERIAL PRIMARY KEY,
  domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_chapters_domain ON chapters (domain_id);

-- 3. Question Bank (Chapter tests + Maths Aptitude test)
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  test_type VARCHAR(24) NOT NULL CHECK (test_type IN ('chapter', 'aptitude')),
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE CASCADE,
  topic VARCHAR(120) NOT NULL,
  prompt TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option_index INTEGER NOT NULL CHECK (correct_option_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL DEFAULT '',
  difficulty VARCHAR(24) NOT NULL DEFAULT 'medium'
);

CREATE INDEX IF NOT EXISTS idx_questions_chapter ON questions (chapter_id);
CREATE INDEX IF NOT EXISTS idx_questions_test_type ON questions (test_type);

-- 4. Per-student chapter unlock & pass progress
CREATE TABLE IF NOT EXISTS user_chapter_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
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

-- 5. Test Attempts (chapter gate tests & maths aptitude tests + proctoring logs)
CREATE TABLE IF NOT EXISTS test_attempts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_type VARCHAR(24) NOT NULL CHECK (test_type IN ('chapter', 'aptitude')),
  domain_id INTEGER REFERENCES domains(id) ON DELETE SET NULL,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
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
