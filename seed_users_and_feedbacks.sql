-- ═══════════════════════════════════════════════════════════════
-- Seed 5 Random Users for Supabase Auth
-- Password for all users: 123456
-- ═══════════════════════════════════════════════════════════════

-- Users will be created via Supabase Auth. Run this SQL to generate 
-- the INSERT statements after creating users via the app or API.
-- These are placeholder records for reference:

-- User 1: Sarah Johnson
-- Email: sarah.johnson@kuriftu.com
-- Password: 123456

-- User 2: Michael Tadesse
-- Email: michael.tadesse@kuriftu.com
-- Password: 123456

-- User 3: Amara Okafor
-- Email: amara.okafor@kuriftu.com
-- Password: 123456

-- User 4: David Bekele
-- Email: david.bekele@kuriftu.com
-- Password: 123456

-- User 5: Lisa Petrova
-- Email: lisa.petrova@kuriftu.com
-- Password: 123456

-- ═══════════════════════════════════════════════════════════════
-- Feedbacks Table Structure
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS feedbacks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  feedback_text TEXT NOT NULL,
  page_context VARCHAR(255),
  metadata JSONB DEFAULT '{}',
  sentiment_score FLOAT,
  sentiment_label VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own feedback" ON feedbacks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own feedback" ON feedbacks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all feedback" ON feedbacks
  FOR SELECT USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE email = 'samsontefera148@gmail.com')
  );

-- Index for faster queries
CREATE INDEX idx_feedbacks_user_id ON feedbacks(user_id);
CREATE INDEX idx_feedbacks_created_at ON feedbacks(created_at DESC);
