-- ============================================
-- DIAGNOSTIC: Check Current Database State
-- ============================================
-- Run this first to see what's already set up

-- 1. Check if tables exist
SELECT 
  tablename,
  schemaname
FROM pg_tables 
WHERE tablename IN ('tenants', 'qr_codes', 'scans')
ORDER BY tablename;

-- 2. Check table columns
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name IN ('tenants', 'qr_codes', 'scans')
ORDER BY table_name, ordinal_position;

-- 3. Check RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('tenants', 'qr_codes', 'scans');

-- 4. Check RLS policies (THIS IS THE CRITICAL ONE)
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename IN ('tenants', 'qr_codes', 'scans')
ORDER BY tablename, policyname;

-- 5. Check indexes
SELECT 
  tablename,
  indexname
FROM pg_indexes 
WHERE tablename IN ('tenants', 'qr_codes', 'scans')
ORDER BY tablename;

-- 6. Check triggers
SELECT 
  trigger_name,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE event_object_table IN ('tenants', 'qr_codes', 'scans')
ORDER BY event_object_table;
