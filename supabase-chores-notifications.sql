-- KURIFTU COMPLETE DATABASE SETUP
-- Run this in Supabase SQL Editor

-- FEEDBACKS TABLE (update with sentiment columns)
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS sentiment_score FLOAT;
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS sentiment_label VARCHAR(20);
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS emotion VARCHAR(20);
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS feedback_summary TEXT;
ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS issue VARCHAR(255);

-- CHORES TABLE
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
CREATE INDEX IF NOT EXISTS idx_chores_created_at ON chores(created_at DESC);

-- STAFF NOTIFICATIONS TABLE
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
CREATE INDEX IF NOT EXISTS idx_staff_notifs_read ON staff_notifications(read);
CREATE INDEX IF NOT EXISTS idx_staff_notifs_created_at ON staff_notifications(created_at DESC);

-- SPA BOOKINGS TABLE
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
CREATE INDEX IF NOT EXISTS idx_spa_bookings_status ON spa_bookings(status);

-- STAFF ACCOUNTS TABLE (if not exists)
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

-- SEED STAFF ACCOUNTS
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

-- SAMPLE CHORES
INSERT INTO chores (title, description, department, priority, status, created_by) VALUES
  ('Morning Room Inspection', 'Inspect all checkout rooms for cleanliness', 'housekeeping', 'high', 'pending', 'system'),
  ('Spa Room Prep - Couples Suite', 'Prepare couples massage room with oils and candles', 'spa', 'normal', 'pending', 'system'),
  ('Restaurant Table Setup', 'Set up tables for evening service', 'restaurant', 'normal', 'pending', 'system'),
  ('Pool Area Check', 'Check pool chemicals and cleanliness', 'maintenance', 'normal', 'pending', 'system');

-- SAMPLE NOTIFICATIONS
INSERT INTO staff_notifications (department, type, title, message) VALUES
  ('housekeeping', 'info', 'Shift Starting', 'Good morning! Checkouts: Room V-101, V-102'),
  ('spa', 'task', 'New Booking', 'Couples massage booked for 2:00 PM today'),
  ('restaurant', 'info', 'Evening Service', 'Reservations confirmed for 20 guests');

-- SAMPLE SPA BOOKINGS
INSERT INTO spa_bookings (guest_name, guest_email, treatment, treatment_type, date, time, duration, guests, status) VALUES
  ('John Smith', 'john@email.com', 'Traditional Ethiopian Massage', 'massage', '2026-04-04', '14:00:00', 90, 1, 'confirmed'),
  ('Sarah Johnson', 'sarah@email.com', 'Couples Royal Bath', 'couples', '2026-04-04', '16:00:00', 120, 2, 'confirmed'),
  ('Michael Chen', 'michael@email.com', 'Deep Tissue Therapy', 'massage', '2026-04-05', '10:00:00', 60, 1, 'pending');
