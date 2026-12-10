-- Migration 009: Distinguish hand-written full lessons from future AI-generated notes
-- Does NOT drop any tables or delete any rows.

ALTER TABLE study_notes
  ADD COLUMN IF NOT EXISTS source_type VARCHAR(24) NOT NULL DEFAULT 'ai'
    CHECK (source_type IN ('handwritten', 'ai'));

ALTER TABLE study_notes
  ADD COLUMN IF NOT EXISTS lesson_format VARCHAR(32) NOT NULL DEFAULT 'full_lesson';
