-- ═══════════════════════════════════════════════════════════════════
-- USER LOYALTY (tier points + redeemable balance) — Supabase SQL Editor
-- Tier points never decrease; balance points are spent on rewards.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.user_loyalty (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tier_points INTEGER NOT NULL DEFAULT 0,
  balance_points INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_loyalty_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('purchase', 'booking', 'redemption')),
  item_name TEXT NOT NULL,
  amount_spent NUMERIC(12,2),
  points_change INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_loyalty_tx_user ON public.user_loyalty_transactions(user_id);

ALTER TABLE public.user_loyalty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_loyalty_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own loyalty" ON public.user_loyalty;
DROP POLICY IF EXISTS "Users upsert own loyalty" ON public.user_loyalty;
DROP POLICY IF EXISTS "Users update own loyalty" ON public.user_loyalty;
DROP POLICY IF EXISTS "Users read own loyalty tx" ON public.user_loyalty_transactions;
DROP POLICY IF EXISTS "Users insert own loyalty tx" ON public.user_loyalty_transactions;

CREATE POLICY "Users read own loyalty" ON public.user_loyalty
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users upsert own loyalty" ON public.user_loyalty
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own loyalty" ON public.user_loyalty
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users read own loyalty tx" ON public.user_loyalty_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own loyalty tx" ON public.user_loyalty_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
