-- ============================================
-- FIX: Add Missing RLS Policies
-- ============================================
-- Run this if your diagnostic shows missing policies
-- This is safe to run - it will only add policies that don't exist

-- Enable RLS (safe to run even if already enabled)
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

-- ============================================
-- TENANTS POLICIES
-- ============================================

-- Drop existing policies first (in case they're incomplete)
DROP POLICY IF EXISTS "Users can view their own tenant" ON tenants;
DROP POLICY IF EXISTS "Users can create their own tenant" ON tenants;
DROP POLICY IF EXISTS "Users can update their own tenant" ON tenants;

-- Recreate policies
CREATE POLICY "Users can view their own tenant"
  ON tenants FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tenant"
  ON tenants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tenant"
  ON tenants FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- QR_CODES POLICIES
-- ============================================

DROP POLICY IF EXISTS "Users can view their tenant's QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can create QR codes for their tenant" ON qr_codes;
DROP POLICY IF EXISTS "Users can update their tenant's QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can delete their tenant's QR codes" ON qr_codes;

CREATE POLICY "Users can view their tenant's QR codes"
  ON qr_codes FOR SELECT
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create QR codes for their tenant"
  ON qr_codes FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their tenant's QR codes"
  ON qr_codes FOR UPDATE
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their tenant's QR codes"
  ON qr_codes FOR DELETE
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- SCANS POLICIES
-- ============================================

DROP POLICY IF EXISTS "Users can view scans for their QR codes" ON scans;
DROP POLICY IF EXISTS "Anyone can create scans" ON scans;

CREATE POLICY "Users can view scans for their QR codes"
  ON scans FOR SELECT
  USING (
    qr_code_id IN (
      SELECT qr.id FROM qr_codes qr
      JOIN tenants t ON qr.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can create scans"
  ON scans FOR INSERT
  WITH CHECK (true);

-- ============================================
-- VERIFY POLICIES
-- ============================================

-- Check that all policies are now in place
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename IN ('tenants', 'qr_codes', 'scans')
ORDER BY tablename, policyname;
