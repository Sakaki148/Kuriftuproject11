-- =============================================
-- Sample Bookings for Personalized Offers Testing
-- Run this SQL to add test bookings to your Supabase database
-- =============================================

-- Insert sample bookings for demo users
-- These will be used by the personalized offers system to generate offers

INSERT INTO public.bookings (guest_name, guest_email, room, room_name, check_in, check_out, status, guests, total_amount, occasion)
VALUES 
  -- Mekdes' bookings (Gold tier)
  ('Mekdes Haile', 'mekdes@kuriftu.com', 'V-102', 'Kuriftu Deluxe Suite', '2026-01-15', '2026-01-18', 'checked-out', 2, 25500, 'honeymoon'),
  ('Mekdes Haile', 'mekdes@kuriftu.com', 'V-103', 'Kuriftu Premium Panorama', '2026-02-20', '2026-02-23', 'checked-out', 2, 27000, 'anniversary'),
  ('Mekdes Haile', 'mekdes@kuriftu.com', 'V-201', 'Kuriftu Family Suite', '2026-03-10', '2026-03-14', 'confirmed', 4, 48000, 'family'),

  -- Tadesse's bookings (Silver tier)
  ('Tadesse Bekele', 'tadesse@kuriftu.com', 'V-101', 'Kuriftu Deluxe Suite', '2026-02-01', '2026-02-03', 'checked-out', 2, 17000, 'vacation'),
  ('Tadesse Bekele', 'tadesse@kuriftu.com', 'V-104', 'Kuriftu Deluxe Suite', '2026-03-15', '2026-03-17', 'checked-out', 2, 17000, 'weekend'),

  -- Selam's bookings (Gold tier)
  ('Selam Girma', 'selam@kuriftu.com', 'V-103', 'Kuriftu Premium Panorama', '2026-01-05', '2026-01-08', 'checked-out', 2, 27000, 'business'),
  ('Selam Girma', 'selam@kuriftu.com', 'V-201', 'Kuriftu Family Suite', '2026-02-14', '2026-02-17', 'checked-out', 4, 48000, 'family'),
  ('Selam Girma', 'selam@kuriftu.com', 'V-102', 'Kuriftu Deluxe Suite', '2026-03-01', '2026-03-03', 'checked-out', 2, 17000, 'spa'),

  -- Dawit's bookings (Bronze tier)
  ('Dawit Mengistu', 'dawit@kuriftu.com', 'V-101', 'Kuriftu Deluxe Suite', '2026-03-20', '2026-03-22', 'confirmed', 2, 17000, 'first-time'),

  -- Aster's bookings (Platinum tier)
  ('Aster Yohannes', 'aster@kuriftu.com', 'V-103', 'Kuriftu Premium Panorama', '2025-12-20', '2025-12-27', 'checked-out', 2, 63000, 'christmas'),
  ('Aster Yohannes', 'aster@kuriftu.com', 'V-201', 'Kuriftu Family Suite', '2026-01-10', '2026-01-14', 'checked-out', 4, 48000, 'family'),
  ('Aster Yohannes', 'aster@kuriftu.com', 'V-202', 'Kuriftu Family Suite', '2026-02-28', '2026-03-03', 'checked-out', 3, 37500, 'anniversary'),
  ('Aster Yohannes', 'aster@kuriftu.com', 'V-104', 'Kuriftu Deluxe Suite', '2026-03-25', '2026-03-27', 'confirmed', 2, 17000, 'weekend')
ON CONFLICT DO NOTHING;

-- Verify bookings were inserted
SELECT guest_email, COUNT(*) as booking_count, SUM(total_amount) as total_spent
FROM public.bookings
GROUP BY guest_email
ORDER BY total_spent DESC;
