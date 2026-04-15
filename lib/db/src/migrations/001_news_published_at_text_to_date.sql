-- Migration 001: Convert news.published_at from TEXT to DATE
-- Why: TEXT column causes alphabetical sorting (broken order) instead of
--      chronological sorting. DATE type fixes ORDER BY published_at DESC.
--
-- This migration is idempotent: safe to run multiple times.
-- Pre-validates malformed rows and converts using explicit USING cast.
--
-- Run with: psql "$DATABASE_URL" -f lib/db/src/migrations/001_news_published_at_text_to_date.sql

DO $$
DECLARE
  col_type text;
  invalid_count integer;
BEGIN
  -- Check if migration is already applied
  SELECT data_type INTO col_type
  FROM information_schema.columns
  WHERE table_name = 'news' AND column_name = 'published_at';

  IF col_type = 'date' THEN
    RAISE NOTICE 'Migration 001: news.published_at is already date type. No-op.';
    RETURN;
  END IF;

  -- Pre-validate: find rows with non-YYYY-MM-DD format
  SELECT COUNT(*) INTO invalid_count
  FROM news
  WHERE published_at !~ '^\d{4}-\d{2}-\d{2}$';

  IF invalid_count > 0 THEN
    RAISE NOTICE 'Migration 001: Found % malformed published_at value(s). Setting to current date.', invalid_count;
    UPDATE news
    SET published_at = to_char(NOW(), 'YYYY-MM-DD')
    WHERE published_at !~ '^\d{4}-\d{2}-\d{2}$';
  END IF;

  -- Convert column type using USING cast
  ALTER TABLE news
    ALTER COLUMN published_at TYPE date USING published_at::date;

  RAISE NOTICE 'Migration 001: news.published_at converted from text to date successfully.';
END;
$$;
