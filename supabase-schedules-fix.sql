-- Run this SQL in your Supabase SQL Editor to fix schedules table

-- Add missing columns if they don't exist
ALTER TABLE schedules ADD COLUMN IF NOT EXISTS shift_type TEXT;
ALTER TABLE schedules ADD COLUMN IF NOT EXISTS shift_start TEXT;
ALTER TABLE schedules ADD COLUMN IF NOT EXISTS shift_end TEXT;

-- Delete ALL schedules to clean up duplicates
DELETE FROM schedules;

-- Drop old constraints if they exist
ALTER TABLE schedules DROP CONSTRAINT IF EXISTS schedules_department_date_key;
ALTER TABLE schedules DROP CONSTRAINT IF EXISTS schedules_department_date_shift_type_key;
ALTER TABLE schedules DROP CONSTRAINT IF EXISTS schedules_dept_date_shift;

-- Add new unique constraint
ALTER TABLE schedules ADD CONSTRAINT schedules_dept_date_shift UNIQUE (department, date, shift_type);