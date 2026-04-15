-- ═══════════════════════════════════════════════════
-- STAFF SEED — 2 per department (14 total)
-- Run in Supabase SQL Editor after setup_profiles.sql
-- ═══════════════════════════════════════════════════

-- Staff accounts table (if not exists)
CREATE TABLE IF NOT EXISTS public.staff_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department TEXT NOT NULL,
  role TEXT,
  shift_start TIME DEFAULT '08:00',
  shift_end TIME DEFAULT '16:00',
  is_available BOOLEAN DEFAULT TRUE,
  unavailable_reason TEXT,
  phone TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.staff_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view staff" ON public.staff_accounts;
DROP POLICY IF EXISTS "Service role manages staff" ON public.staff_accounts;

CREATE POLICY "Public view staff" ON public.staff_accounts FOR SELECT USING (true);
CREATE POLICY "Service role manages staff" ON public.staff_accounts FOR ALL USING (auth.role() = 'service_role');

-- ═══ FRONT DESK ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Hana Bekele', 'hana.bekele@kuriftu.com', 'front-desk', 'Senior Receptionist', '07:00', '15:00', '+251 911 100001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'hana.bekele@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Dawit Tadesse', 'dawit.tadesse@kuriftu.com', 'front-desk', 'Receptionist', '15:00', '23:00', '+251 911 100002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'dawit.tadesse@kuriftu.com');

-- ═══ SPA ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Selam Alemu', 'selam.alemu@kuriftu.com', 'spa', 'Lead Therapist', '08:00', '16:00', '+251 911 200001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'selam.alemu@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Yonas Gebre', 'yonas.gebre@kuriftu.com', 'spa', 'Massage Therapist', '10:00', '18:00', '+251 911 200002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'yonas.gebre@kuriftu.com');

-- ═══ RESTAURANT ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Tigist Haile', 'tigist.haile@kuriftu.com', 'restaurant', 'Head Chef', '06:00', '14:00', '+251 911 300001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'tigist.haile@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Abel Mekonnen', 'abel.mekonnen@kuriftu.com', 'restaurant', 'Waiter', '11:00', '19:00', '+251 911 300002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'abel.mekonnen@kuriftu.com');

-- ═══ HOUSEKEEPING ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Meron Assefa', 'meron.assefa@kuriftu.com', 'housekeeping', 'Head Housekeeper', '07:00', '15:00', '+251 911 400001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'meron.assefa@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Kidus Wondimu', 'kidus.wondimu@kuriftu.com', 'housekeeping', 'Housekeeper', '15:00', '23:00', '+251 911 400002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'kidus.wondimu@kuriftu.com');

-- ═══ MAINTENANCE ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Daniel Tesfaye', 'daniel.tesfaye@kuriftu.com', 'maintenance', 'Lead Technician', '08:00', '16:00', '+251 911 500001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'daniel.tesfaye@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Rahel Desta', 'rahel.desta@kuriftu.com', 'maintenance', 'Technician', '16:00', '00:00', '+251 911 500002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'rahel.desta@kuriftu.com');

-- ═══ SECURITY ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Solomon Kebede', 'solomon.kebede@kuriftu.com', 'security', 'Security Lead', '06:00', '14:00', '+251 911 600001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'solomon.kebede@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Bethlehem Girma', 'bethlehem.girma@kuriftu.com', 'security', 'Security Guard', '14:00', '22:00', '+251 911 600002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'bethlehem.girma@kuriftu.com');

-- ═══ RECREATION ═══
INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Nathnael Yohannes', 'nathnael.yohannes@kuriftu.com', 'recreation', 'Activities Coordinator', '09:00', '17:00', '+251 911 700001'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'nathnael.yohannes@kuriftu.com');

INSERT INTO public.staff_accounts (name, email, department, role, shift_start, shift_end, phone)
SELECT 'Lulit Bezuayehu', 'lulit.bezuayehu@kuriftu.com', 'recreation', 'Tour Guide', '10:00', '18:00', '+251 911 700002'
WHERE NOT EXISTS (SELECT 1 FROM public.staff_accounts WHERE email = 'lulit.bezuayehu@kuriftu.com');

-- ═══════════════════════════════════════════════════
-- AUTH ACCOUNTS — Create these in Supabase Auth
-- Email: each email below, Password: kuriftu2026
-- Then approve each in Supabase Dashboard > Authentication
-- ═══════════════════════════════════════════════════

-- SUMMARY OF ALL STAFF (password for all: kuriftu2026)
--
-- FRONT DESK
--   hana.bekele@kuriftu.com      — Senior Receptionist — Morning (07-15)
--   dawit.tadesse@kuriftu.com    — Receptionist — Afternoon (15-23)
--
-- SPA
--   selam.alemu@kuriftu.com      — Lead Therapist — Morning (08-16)
--   yonas.gebre@kuriftu.com      — Massage Therapist — Mid (10-18)
--
-- RESTAURANT
--   tigist.haile@kuriftu.com     — Head Chef — Morning (06-14)
--   abel.mekonnen@kuriftu.com    — Waiter — Mid (11-19)
--
-- HOUSEKEEPING
--   meron.assefa@kuriftu.com     — Head Housekeeper — Morning (07-15)
--   kidus.wondimu@kuriftu.com    — Housekeeper — Afternoon (15-23)
--
-- MAINTENANCE
--   daniel.tesfaye@kuriftu.com   — Lead Technician — Morning (08-16)
--   rahel.desta@kuriftu.com      — Technician — Afternoon (16-00)
--
-- SECURITY
--   solomon.kebede@kuriftu.com   — Security Lead — Morning (06-14)
--   bethlehem.girma@kuriftu.com  — Security Guard — Afternoon (14-22)
--
-- RECREATION
--   nathnael.yohannes@kuriftu.com — Activities Coordinator — Mid (09-17)
--   lulit.bezuayehu@kuriftu.com   — Tour Guide — Mid (10-18)
