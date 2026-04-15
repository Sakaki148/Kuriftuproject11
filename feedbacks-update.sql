-- FEEDBACKS TABLE UPDATE
-- Run this in Supabase SQL Editor to add sentiment analysis columns

-- Add missing columns to feedbacks table
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS emotion VARCHAR(20);
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS feedback_summary TEXT;
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS issue VARCHAR(255);

-- Verify columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'feedbacks' 
AND column_name IN ('sentiment_score', 'sentiment_label', 'emotion', 'feedback_summary', 'issue');
