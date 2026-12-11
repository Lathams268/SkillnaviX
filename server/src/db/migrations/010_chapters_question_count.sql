-- Migration 010: Allow 5-15 questions per chapter test so all 12 domain & core subject courses support live gate tests
-- Non-destructive: widens the existing CHECK constraint without deleting any rows.

ALTER TABLE chapters DROP CONSTRAINT IF EXISTS chapters_question_count_check;
ALTER TABLE chapters ADD CONSTRAINT chapters_question_count_check CHECK (question_count BETWEEN 5 AND 15);
