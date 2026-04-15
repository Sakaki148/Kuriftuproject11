-- KURIFTU FEEDBACK & DATABASE FIXES
-- Run this in Supabase SQL Editor

-- =============================================
-- FEEDBACKS TABLE FIXES
-- =============================================

-- Add missing columns to feedbacks table
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS emotion VARCHAR(20);
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS feedback_summary TEXT;
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS issue VARCHAR(255);
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS recommendation TEXT;

-- =============================================
-- FIX RLS POLICIES FOR FEEDBACKS
-- =============================================

-- Drop existing policies (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Users can view own feedback" ON feedbacks;
DROP POLICY IF EXISTS "Users can insert own feedback" ON feedbacks;
DROP POLICY IF EXISTS "Admins can view all feedback" ON feedbacks;
DROP POLICY IF EXISTS "Allow all inserts" ON feedbacks;
DROP POLICY IF EXISTS "Allow all selects" ON feedbacks;

-- Create new policies that allow anonymous inserts and public read for service role
CREATE POLICY "feedback_insert_policy" ON feedbacks FOR INSERT WITH CHECK (true);
CREATE POLICY "feedback_select_policy" ON feedbacks FOR SELECT USING (true);
CREATE POLICY "feedback_update_policy" ON feedbacks FOR UPDATE USING (true);

-- =============================================
-- CHORES TABLE (for housekeeping tasks)
-- =============================================

CREATE TABLE IF NOT EXISTS chores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  department TEXT NOT NULL,
  assigned_to TEXT,
  assigned_name TEXT,
  room TEXT,
  priority TEXT DEFAULT 'normal',
  status TEXT DEFAULT 'pending',
  created_by TEXT DEFAULT 'system',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_chores_department ON chores(department);
CREATE INDEX IF NOT EXISTS idx_chores_status ON chores(status);

-- Chores RLS
DROP POLICY IF EXISTS "chores_insert_policy" ON chores;
DROP POLICY IF EXISTS "chores_select_policy" ON chores;
CREATE POLICY "chores_insert_policy" ON chores FOR INSERT WITH CHECK (true);
CREATE POLICY "chores_select_policy" ON chores FOR SELECT USING (true);
CREATE POLICY "chores_update_policy" ON chores FOR UPDATE USING (true);

-- =============================================
-- STAFF NOTIFICATIONS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS staff_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  department TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  title TEXT,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_notifs_department ON staff_notifications(department);

-- Staff notifications RLS
DROP POLICY IF EXISTS "notifs_insert_policy" ON staff_notifications;
DROP POLICY IF EXISTS "notifs_select_policy" ON staff_notifications;
CREATE POLICY "notifs_insert_policy" ON staff_notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "notifs_select_policy" ON staff_notifications FOR SELECT USING (true);
CREATE POLICY "notifs_update_policy" ON staff_notifications FOR UPDATE USING (true);

-- =============================================
-- SPA BOOKINGS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS spa_bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_phone TEXT,
  treatment TEXT NOT NULL,
  treatment_type TEXT,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER DEFAULT 60,
  guests INTEGER DEFAULT 1,
  status TEXT DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_spa_bookings_date ON spa_bookings(date);

-- Spa bookings RLS
DROP POLICY IF EXISTS "spa_insert_policy" ON spa_bookings;
DROP POLICY IF EXISTS "spa_select_policy" ON spa_bookings;
CREATE POLICY "spa_insert_policy" ON spa_bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "spa_select_policy" ON spa_bookings FOR SELECT USING (true);
CREATE POLICY "spa_update_policy" ON spa_bookings FOR UPDATE USING (true);

-- =============================================
-- STAFF ACCOUNTS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS staff_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department TEXT NOT NULL,
  role TEXT DEFAULT 'staff',
  shift_start TEXT DEFAULT '08:00',
  shift_end TEXT DEFAULT '16:00',
  phone TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  unavailable_reason TEXT,
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_department ON staff_accounts(department);
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff_accounts(email);

-- Staff accounts RLS
DROP POLICY IF EXISTS "staff_insert_policy" ON staff_accounts;
DROP POLICY IF EXISTS "staff_select_policy" ON staff_accounts;
CREATE POLICY "staff_insert_policy" ON staff_accounts FOR INSERT WITH CHECK (true);
CREATE POLICY "staff_select_policy" ON staff_accounts FOR SELECT USING (true);
CREATE POLICY "staff_update_policy" ON staff_accounts FOR UPDATE USING (true);

-- Seed staff accounts
INSERT INTO staff_accounts (name, email, department, role, shift_start, shift_end, is_available) VALUES
  ('Hana Bekele', 'hana.bekele@kuriftu.com', 'front-desk', 'Senior Receptionist', '07:00', '15:00', true),
  ('Dawit Tadesse', 'dawit.tadesse@kuriftu.com', 'front-desk', 'Receptionist', '15:00', '23:00', true),
  ('Selam Alemu', 'selam.alemu@kuriftu.com', 'spa', 'Lead Therapist', '08:00', '16:00', true),
  ('Yonas Gebre', 'yonas.gebre@kuriftu.com', 'spa', 'Massage Therapist', '10:00', '18:00', true),
  ('Tigist Haile', 'tigist.haile@kuriftu.com', 'restaurant', 'Head Chef', '06:00', '14:00', true),
  ('Abel Mekonnen', 'abel.mekonnen@kuriftu.com', 'restaurant', 'Waiter', '11:00', '19:00', true),
  ('Meron Assefa', 'meron.assefa@kuriftu.com', 'housekeeping', 'Head Housekeeper', '07:00', '15:00', true),
  ('Kidus Wondimu', 'kidus.wondimu@kuriftu.com', 'housekeeping', 'Housekeeper', '15:00', '23:00', true),
  ('Daniel Tesfaye', 'daniel.tesfaye@kuriftu.com', 'maintenance', 'Lead Technician', '08:00', '16:00', true),
  ('Rahel Desta', 'rahel.desta@kuriftu.com', 'maintenance', 'Technician', '16:00', '00:00', true),
  ('Solomon Kebede', 'solomon.kebede@kuriftu.com', 'security', 'Security Lead', '06:00', '14:00', true),
  ('Bethlehem Girma', 'bethlehem.girma@kuriftu.com', 'security', 'Security Guard', '14:00', '22:00', true),
  ('Nathnael Yohannes', 'nathnael.yohannes@kuriftu.com', 'recreation', 'Activities Coordinator', '09:00', '17:00', true),
  ('Lulit Bezuayehu', 'lulit.bezuayehu@kuriftu.com', 'recreation', 'Tour Guide', '10:00', '18:00', true)
ON CONFLICT (email) DO NOTHING;

-- =============================================
-- VERIFY TABLES
-- =============================================

-- Check feedbacks table
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'feedbacks' 
ORDER BY ordinal_position;

-- Check RLS status
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('feedbacks', 'chores', 'staff_notifications', 'spa_bookings', 'staff_accounts');
