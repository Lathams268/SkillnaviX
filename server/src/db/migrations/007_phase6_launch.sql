-- Migration 007: Phase 6 (Launch) tables & non-destructive extensions
-- Does NOT drop any tables or delete any rows.

-- 1. Extend users with privacy policy acceptance metadata
ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_policy_accepted_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_policy_version VARCHAR(32);

-- 2. Extend test_attempts with explicit screenshot flagging (iOS detection & PrintScreen)
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS screenshot_flagged BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS screenshot_flag_count INTEGER NOT NULL DEFAULT 0;

-- 3. In-app pilot feedback form submissions
CREATE TABLE IF NOT EXISTS pilot_feedback (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  role VARCHAR(24) NOT NULL DEFAULT 'student',
  category VARCHAR(32) NOT NULL CHECK (category IN ('bug', 'ux', 'content', 'performance', 'feature')),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  page_path VARCHAR(160) NOT NULL DEFAULT '/',
  message TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pilot_feedback_created ON pilot_feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pilot_feedback_user ON pilot_feedback (user_id, created_at DESC);

-- 4. Strictly anonymous usage analytics (NO user_id, NO email, NO IP, NO PII columns)
CREATE TABLE IF NOT EXISTS anonymous_usage_events (
  id SERIAL PRIMARY KEY,
  event_type VARCHAR(64) NOT NULL,
  role_bucket VARCHAR(24) NOT NULL DEFAULT 'student',
  subject_slug VARCHAR(64),
  chapter_order INTEGER,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anon_events_type_date ON anonymous_usage_events (event_type, created_at DESC);
