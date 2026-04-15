-- ═══════════════════════════════════════════════════
-- HOUSEKEEPING TASKS TABLE
-- ═══════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.housekeeping_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id TEXT NOT NULL,
  room_name TEXT,
  task_type TEXT NOT NULL CHECK (task_type IN ('checkout-clean', 'turn-down', 'deep-clean', 'maintenance', 'inspection')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed', 'skipped')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_to TEXT,
  notes TEXT,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.housekeeping_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view housekeeping" ON public.housekeeping_tasks;
DROP POLICY IF EXISTS "Service role manages housekeeping" ON public.housekeeping_tasks;

CREATE POLICY "Public view housekeeping" ON public.housekeeping_tasks
  FOR SELECT USING (true);

CREATE POLICY "Service role manages housekeeping" ON public.housekeeping_tasks
  FOR ALL USING (auth.role() = 'service_role');

-- ═══════════════════════════════════════════════════
-- NOTIFICATIONS TABLE
-- ═══════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error', 'booking', 'housekeeping')),
  message TEXT NOT NULL,
  time TEXT DEFAULT 'Just now',
  read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view notifications" ON public.notifications;
DROP POLICY IF EXISTS "Service role manages notifications" ON public.notifications;

CREATE POLICY "Public view notifications" ON public.notifications
  FOR SELECT USING (true);

CREATE POLICY "Service role manages notifications" ON public.notifications
  FOR ALL USING (auth.role() = 'service_role');
