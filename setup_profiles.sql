-- ═══════════════════════════════════════════════════
-- PROFILES TABLE — links to Supabase auth.users
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT DEFAULT 'guest' CHECK (role IN ('guest', 'staff', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies if any, then recreate
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Service role full access" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role full access" ON public.profiles
  FOR ALL USING (auth.role() = 'service_role');

-- 4. Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    'guest'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Trigger on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ═══════════════════════════════════════════════════
-- BOOKINGS TABLE — create or alter existing
-- ═══════════════════════════════════════════════════

-- Create bookings table if it does not exist
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_phone TEXT,
  room TEXT NOT NULL,
  room_name TEXT,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled')),
  guests INTEGER DEFAULT 1,
  total_amount NUMERIC DEFAULT 0,
  occasion TEXT,
  preferences TEXT,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add missing columns if bookings table already existed
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS guest_name TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS guest_email TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS guest_phone TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS room TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS room_name TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS check_in DATE;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS check_out DATE;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS guests INTEGER DEFAULT 1;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS total_amount NUMERIC DEFAULT 0;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS occasion TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS preferences TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Add foreign key on user_id if it does not already have one
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'bookings_user_id_fkey'
    AND table_name = 'bookings'
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT bookings_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Enable RLS on bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any, then recreate
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Service role manages bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public can view bookings" ON public.bookings;

CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can view bookings" ON public.bookings
  FOR SELECT USING (true);

CREATE POLICY "Service role manages bookings" ON public.bookings
  FOR ALL USING (auth.role() = 'service_role');

-- ═══════════════════════════════════════════════════
-- ROOMS TABLE
-- ═══════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.rooms (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT,
  description TEXT,
  price NUMERIC DEFAULT 0,
  max_guests INTEGER DEFAULT 2,
  amenities TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'available',
  image TEXT,
  rating NUMERIC DEFAULT 0,
  location TEXT
);

-- Add missing columns if rooms table already existed
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS id TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS number TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS max_guests INTEGER DEFAULT 2;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS amenities TEXT[] DEFAULT '{}';
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'available';
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 0;
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS location TEXT;

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view rooms" ON public.rooms;
DROP POLICY IF EXISTS "Service role manages rooms" ON public.rooms;

CREATE POLICY "Anyone can view rooms" ON public.rooms
  FOR SELECT USING (true);

CREATE POLICY "Service role manages rooms" ON public.rooms
  FOR ALL USING (auth.role() = 'service_role');

-- Seed rooms
INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r1', 'V-101', 'Kuriftu Deluxe Suite', 'deluxe', 'An intimate earth-toned villa with garden paths, city views, and a private fireplace. Perfect for couples seeking serenity.', 8500, 2, ARRAY['WiFi','Fireplace','Air Conditioning','City View','Mini Bar'], 'available', 4.8, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r1');

INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r2', 'V-102', 'Kuriftu Deluxe Suite', 'deluxe', 'A beautifully appointed villa blending traditional African heritage with modern luxury. Enjoy garden views from your private terrace.', 8500, 2, ARRAY['WiFi','Fireplace','Air Conditioning','Garden View','Mini Bar'], 'available', 4.7, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r2');

INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r3', 'V-103', 'Kuriftu Premium Panorama', 'panorama', 'A sanctuary of calm with panoramic views. Decorated with authentic African art and equipped with every modern luxury.', 9000, 2, ARRAY['WiFi','Fireplace','Air Conditioning','Panoramic View','Plunge Pool','Mini Bar','Bathtub'], 'available', 4.9, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r3');

INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r4', 'V-201', 'Kuriftu Family Suite', 'family', 'Spacious family villa with twin beds on an elevated level, perfect for families exploring the African Village experience together.', 12000, 4, ARRAY['WiFi','Fireplace','Air Conditioning','Garden View','Mini Bar','Twin Beds','Living Area'], 'available', 4.8, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r4');

INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r5', 'V-202', 'Kuriftu Family Suite', 'family', 'A premium family escape with separate living areas and garden access. Designed for unforgettable family memories.', 12500, 4, ARRAY['WiFi','Fireplace','Air Conditioning','Garden Access','Mini Bar','Twin Beds','Living Area','Bathtub'], 'available', 4.9, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r5');

INSERT INTO public.rooms (id, number, name, type, description, price, max_guests, amenities, status, rating, location)
SELECT 'r6', 'V-104', 'Kuriftu Deluxe Suite', 'deluxe', 'Nestled among lush gardens, this villa offers an intimate escape with earth-toned interiors and authentic decor.', 8500, 2, ARRAY['WiFi','Fireplace','Air Conditioning','Garden View','Mini Bar'], 'available', 4.6, 'african-village'
WHERE NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = 'r6');
