-- Migration 003: Phase 2 (Tracking & Mentor) tables and non-destructive extensions
-- Does NOT drop any tables or delete any rows.

-- 1. Target Roles created BEFORE users.target_role_id FK
CREATE TABLE IF NOT EXISTS target_roles (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Extend existing users table (role check includes student, mentor, admin; target_role_id FK)
ALTER TABLE users ADD COLUMN IF NOT EXISTS target_role_id INTEGER REFERENCES target_roles(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_role_check') THEN
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('student', 'mentor', 'admin'));
  END IF;
END $$;

-- 3. Extend existing skills table (present in initial public schema)
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(100),
  description TEXT
);

ALTER TABLE skills ADD COLUMN IF NOT EXISTS slug VARCHAR(64);
ALTER TABLE skills ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE skills
SET slug = TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(name), '[^a-z0-9]+', '-', 'g'))
WHERE slug IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'skills_slug_key') THEN
    ALTER TABLE skills ADD CONSTRAINT skills_slug_key UNIQUE (slug);
  END IF;
END $$;

-- 4. Extend existing user_skills table with 0-100 score tracking
CREATE TABLE IF NOT EXISTS user_skills (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'not_started',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, skill_id)
);

ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS attempts_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS last_assessed_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_skills_score_check') THEN
    ALTER TABLE user_skills ADD CONSTRAINT user_skills_score_check CHECK (score BETWEEN 0 AND 100);
  END IF;
END $$;

-- 5. Link chapters & questions to canonical skills, and mark sample test attempts
ALTER TABLE chapters ADD COLUMN IF NOT EXISTS skill_id INTEGER REFERENCES skills(id) ON DELETE SET NULL;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS skill_id INTEGER REFERENCES skills(id) ON DELETE SET NULL;
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;

-- 6. Master Skill Synonym Mapping (e.g. JS = JavaScript = ES6 -> one skill_id)
CREATE TABLE IF NOT EXISTS skill_synonyms (
  id SERIAL PRIMARY KEY,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  synonym VARCHAR(120) NOT NULL,
  normalized_synonym VARCHAR(120) UNIQUE NOT NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_synonyms_skill ON skill_synonyms (skill_id);

-- 7. Role Skill Requirements (sample benchmark scores per target role)
CREATE TABLE IF NOT EXISTS role_skill_requirements (
  id SERIAL PRIMARY KEY,
  target_role_id INTEGER NOT NULL REFERENCES target_roles(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  required_score INTEGER NOT NULL CHECK (required_score BETWEEN 0 AND 100),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (target_role_id, skill_id)
);

-- 8. Mentor-Student Assignments (enforces mentor isolation server-side)
CREATE TABLE IF NOT EXISTS mentor_students (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (mentor_id, student_id),
  CHECK (mentor_id <> student_id)
);

CREATE INDEX IF NOT EXISTS idx_mentor_students_mentor ON mentor_students (mentor_id);

-- 9. In-app Smart Notifications (10-day inactivity alerts & mentor reminders)
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  type VARCHAR(32) NOT NULL CHECK (type IN ('inactivity_alert', 'mentor_reminder')),
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
  skill_id INTEGER REFERENCES skills(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications (user_id, is_read, created_at DESC);
