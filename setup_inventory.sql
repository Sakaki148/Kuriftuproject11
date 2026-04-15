-- ═══════════════════════════════════════════════════
-- INVENTORY TABLE
-- ═══════════════════════════════════════════════════

-- Drop existing table if it exists (to fix id issue)
DROP TABLE IF EXISTS public.inventory;

-- Create inventory table fresh
CREATE TABLE public.inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item TEXT NOT NULL,
  category TEXT NOT NULL,
  current_stock INTEGER DEFAULT 0,
  minimum_stock INTEGER DEFAULT 10,
  unit TEXT DEFAULT 'pieces',
  status TEXT DEFAULT 'adequate' CHECK (status IN ('critical', 'low', 'adequate')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public view inventory" ON public.inventory;
DROP POLICY IF EXISTS "Service role manages inventory" ON public.inventory;
DROP POLICY IF EXISTS "Staff can update inventory" ON public.inventory;

-- Policies
CREATE POLICY "Public view inventory" ON public.inventory
  FOR SELECT USING (true);

CREATE POLICY "Service role manages inventory" ON public.inventory
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Staff can update inventory" ON public.inventory
  FOR UPDATE USING (auth.role() IN ('authenticated', 'service_role'));

-- Index for faster department queries
DROP INDEX IF EXISTS idx_inventory_category;
CREATE INDEX idx_inventory_category ON public.inventory(category);

-- Seed inventory items
INSERT INTO public.inventory (item, category, current_stock, minimum_stock, unit, status) VALUES
-- Front Desk
('Printer Paper', 'front-desk', 15, 10, 'reams', 'adequate'),
('Guest Notepads', 'front-desk', 20, 15, 'pads', 'adequate'),
('Pens', 'front-desk', 50, 20, 'pieces', 'adequate'),
('Key Cards', 'front-desk', 30, 25, 'pieces', 'adequate'),
('Registration Forms', 'front-desk', 100, 50, 'pieces', 'adequate'),
('Hand Sanitizer', 'front-desk', 10, 8, 'bottles', 'adequate'),
-- Spa
('Massage Oil', 'spa', 8, 5, 'liters', 'adequate'),
('Towels', 'spa', 25, 20, 'pieces', 'adequate'),
('Scented Candles', 'spa', 15, 10, 'pieces', 'adequate'),
('Clean Sheets', 'spa', 20, 15, 'pieces', 'adequate'),
('Essential Oils', 'spa', 6, 5, 'bottles', 'low'),
('Spa Robes', 'spa', 12, 10, 'pieces', 'adequate'),
-- Restaurant
('Coffee Beans', 'restaurant', 12, 10, 'kg', 'adequate'),
('Tea Bags', 'restaurant', 200, 100, 'pieces', 'adequate'),
('Sugar', 'restaurant', 15, 10, 'kg', 'adequate'),
('Milk', 'restaurant', 20, 15, 'liters', 'adequate'),
('Napkins', 'restaurant', 150, 100, 'pieces', 'adequate'),
('Table Cloths', 'restaurant', 30, 20, 'pieces', 'adequate'),
('Candles', 'restaurant', 20, 15, 'pieces', 'adequate'),
-- Housekeeping
('Bed Sheets', 'housekeeping', 45, 30, 'sets', 'adequate'),
('Pillowcases', 'housekeeping', 60, 40, 'pieces', 'adequate'),
('Bath Towels', 'housekeeping', 80, 50, 'pieces', 'adequate'),
('Hand Soaps', 'housekeeping', 40, 30, 'bottles', 'adequate'),
('Shampoo', 'housekeeping', 35, 25, 'bottles', 'adequate'),
('Toilet Paper', 'housekeeping', 50, 40, 'rolls', 'adequate'),
('Cleaning Supplies', 'housekeeping', 15, 10, 'kits', 'adequate'),
-- Maintenance
('Light Bulbs', 'maintenance', 25, 20, 'pieces', 'adequate'),
('Pool Chemicals', 'maintenance', 8, 10, 'kg', 'low'),
('Batteries', 'maintenance', 30, 20, 'packs', 'adequate'),
('Tools', 'maintenance', 10, 5, 'kits', 'adequate'),
('Paint', 'maintenance', 8, 5, 'cans', 'adequate'),
('Plumbing Supplies', 'maintenance', 12, 8, 'kits', 'adequate'),
-- Security
('Flashlights', 'security', 6, 4, 'pieces', 'adequate'),
('Radio Batteries', 'security', 15, 10, 'packs', 'adequate'),
('Visitor Logs', 'security', 20, 15, 'books', 'adequate'),
-- Recreation
('Pool Towels', 'recreation', 40, 30, 'pieces', 'adequate'),
('Game Equipment', 'recreation', 10, 5, 'sets', 'adequate'),
('Activity Supplies', 'recreation', 20, 15, 'kits', 'adequate'),
('First Aid Supplies', 'recreation', 8, 5, 'kits', 'adequate');