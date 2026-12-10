-- Migration 008: AI Study Notes with Draft -> Review -> Approved workflow
-- Does NOT drop any tables or delete any rows.

CREATE TABLE IF NOT EXISTS study_notes (
  id SERIAL PRIMARY KEY,
  section_type VARCHAR(24) NOT NULL CHECK (section_type IN ('domain', 'core_subject', 'aptitude')),
  domain_id INTEGER REFERENCES domains(id) ON DELETE CASCADE,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE CASCADE,
  topic_key VARCHAR(160) UNIQUE NOT NULL,
  topic_title VARCHAR(200) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected')),
  content_markdown TEXT NOT NULL,
  verification_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  model_name VARCHAR(80) NOT NULL DEFAULT 'gemini-2.5-flash',
  is_original BOOLEAN NOT NULL DEFAULT TRUE,
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_notes_status ON study_notes (status, section_type);
CREATE INDEX IF NOT EXISTS idx_study_notes_chapter ON study_notes (chapter_id);
CREATE INDEX IF NOT EXISTS idx_study_notes_domain ON study_notes (domain_id);
