-- Migration 001: Convert news.published_at from TEXT to DATE
-- Why: TEXT column causes alphabetical sorting (broken order) instead of
--      chronological sorting. DATE type fixes ORDER BY published_at DESC.
--
-- This migration is idempotent: safe to run multiple times.
-- Aborts with an error if any row has a malformed date value (does NOT
-- silently overwrite data — fix the data manually before re-running).
--
-- Run with: psql "$DATABASE_URL" -f lib/db/src/migrations/001_news_published_at_text_to_date.sql

DO $$
DECLARE
  col_type text;
  invalid_count integer;
  invalid_sample text;
BEGIN
  -- Check if migration is already applied
  SELECT data_type INTO col_type
  FROM information_schema.columns
  WHERE table_name = 'news' AND column_name = 'published_at';

  IF col_type = 'date' THEN
    RAISE NOTICE 'Migration 001: news.published_at is already date type. No-op.';
    RETURN;
  END IF;

  -- Pre-validate: detect rows with non-YYYY-MM-DD format before any change
  SELECT COUNT(*), MIN(published_at) INTO invalid_count, invalid_sample
  FROM news
  WHERE published_at !~ '^\d{4}-\d{2}-\d{2}$';

  IF invalid_count > 0 THEN
    RAISE EXCEPTION
      'Migration 001 aborted: % row(s) have malformed published_at values (sample: "%"). '
      'Fix the data manually before re-running this migration.',
      invalid_count, invalid_sample;
  END IF;

  -- Convert column type using USING cast (all values are valid YYYY-MM-DD at this point)
  ALTER TABLE news
    ALTER COLUMN published_at TYPE date USING published_at::date;

  RAISE NOTICE 'Migration 001 complete: news.published_at converted from text to date.';
END;
$$;
