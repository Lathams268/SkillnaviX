-- Migration 011: YouTube Data API v3 video cache per topic+language & AI aptitude question metadata
-- Non-destructive: creates new table and adds nullable/defaulted columns only.

CREATE TABLE IF NOT EXISTS topic_youtube_videos (
  id SERIAL PRIMARY KEY,
  topic_key VARCHAR(160) NOT NULL,
  language VARCHAR(24) NOT NULL DEFAULT 'en',
  video_id VARCHAR(32) NOT NULL,
  title VARCHAR(300) NOT NULL,
  channel_title VARCHAR(200) NOT NULL,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  position INTEGER NOT NULL DEFAULT 0,
  source VARCHAR(24) NOT NULL DEFAULT 'youtube_api',
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_key, language, video_id)
);

CREATE INDEX IF NOT EXISTS idx_topic_yt_lookup
  ON topic_youtube_videos (topic_key, language, position);

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS source VARCHAR(24) NOT NULL DEFAULT 'seeded';

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
