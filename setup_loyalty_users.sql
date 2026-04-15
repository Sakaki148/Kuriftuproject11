-- ═══════════════════════════════════════════════════════════════════
-- LOYALTY TABLES - Run in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════════

-- 1. Create loyalty_points table (standalone - no user_id required)
CREATE TABLE IF NOT EXISTS public.loyalty_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  total_points INTEGER DEFAULT 0,
  lifetime_points INTEGER DEFAULT 0,
  tier TEXT DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.loyalty_points ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public view loyalty" ON public.loyalty_points;
CREATE POLICY "Public view loyalty" ON public.loyalty_points FOR SELECT USING (true);

-- 2. Create loyalty_transactions table
CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  type TEXT CHECK (type IN ('purchase', 'booking')),
  item_name TEXT NOT NULL,
  amount_spent DECIMAL(10,2) NOT NULL,
  points_earned INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public view transactions" ON public.loyalty_transactions;
CREATE POLICY "Public view transactions" ON public.loyalty_transactions FOR SELECT USING (true);

-- 3. Seed loyalty_points for 5 users
INSERT INTO public.loyalty_points (email, total_points, lifetime_points, tier) VALUES 
('mekdes@kuriftu.com', 1850, 2200, 'gold'),
('tadesse@kuriftu.com', 650, 800, 'silver'),
('selam@kuriftu.com', 3200, 3800, 'gold'),
('dawit@kuriftu.com', 150, 200, 'bronze'),
('aster@kuriftu.com', 4200, 5000, 'platinum');

-- 4. Seed transactions
INSERT INTO public.loyalty_transactions (email, type, item_name, amount_spent, points_earned) VALUES
('mekdes@kuriftu.com', 'booking', 'Deluxe Suite', 25000, 1250),
('mekdes@kuriftu.com', 'purchase', 'Coffee Set', 1500, 150),
('mekdes@kuriftu.com', 'booking', 'Spa Package', 4000, 250),
('tadesse@kuriftu.com', 'booking', 'Standard Room', 5000, 275),
('tadesse@kuriftu.com', 'purchase', 'Dinner', 2500, 250),
('selam@kuriftu.com', 'booking', 'Presidential Suite', 45000, 2750),
('selam@kuriftu.com', 'booking', 'Honeymoon Package', 15000, 575),
('dawit@kuriftu.com', 'purchase', 'Breakfast', 600, 60),
('dawit@kuriftu.com', 'purchase', 'Coffee', 400, 40),
('aster@kuriftu.com', 'booking', 'Executive Suite', 75000, 2750),
('aster@kuriftu.com', 'booking', 'Weekend Getaway', 12000, 575),
('aster@kuriftu.com', 'purchase', 'Premium Wine', 8000, 800);