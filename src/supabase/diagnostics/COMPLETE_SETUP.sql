-- ============================================
-- COMPLETE CLOUDQR DATABASE SETUP
-- ============================================
-- Run this ONCE to set up everything needed for CloudQR
-- Safe to run even if some parts already exist

-- ============================================
-- ENABLE EXTENSIONS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE IF EXISTS tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS scans ENABLE ROW LEVEL SECURITY;

-- ============================================
-- TENANTS RLS POLICIES
-- ============================================

DROP POLICY IF EXISTS "Users can view their own tenant" ON tenants;
DROP POLICY IF EXISTS "Users can create their own tenant" ON tenants;
DROP POLICY IF EXISTS "Users can update their own tenant" ON tenants;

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
-- QR_CODES RLS POLICIES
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
-- SCANS RLS POLICIES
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
-- FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to increment scan count
CREATE OR REPLACE FUNCTION increment_scan_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE qr_codes
  SET scan_count = scan_count + 1
  WHERE id = NEW.qr_code_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_tenants_updated_at ON tenants;
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_qr_codes_updated_at ON qr_codes;
CREATE TRIGGER update_qr_codes_updated_at
  BEFORE UPDATE ON qr_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger to auto-increment scan count
DROP TRIGGER IF EXISTS increment_qr_scan_count ON scans;
CREATE TRIGGER increment_qr_scan_count
  AFTER INSERT ON scans
  FOR EACH ROW
  EXECUTE FUNCTION increment_scan_count();

-- ============================================
-- VERIFICATION
-- ============================================

-- Show all RLS policies
SELECT 
  '✅ RLS POLICIES' as status,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename IN ('tenants', 'qr_codes', 'scans')
ORDER BY tablename, policyname;

-- Show all triggers
SELECT 
  '✅ TRIGGERS' as status,
  trigger_name,
  event_object_table,
  action_timing,
  event_manipulation
FROM information_schema.triggers
WHERE event_object_table IN ('tenants', 'qr_codes', 'scans')
ORDER BY event_object_table, trigger_name;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT '🎉 DATABASE SETUP COMPLETE!' as message;
SELECT '✅ RLS policies configured' as step_1;
SELECT '✅ Functions and triggers created' as step_2;
SELECT '✅ Ready to sign up users' as step_3;
