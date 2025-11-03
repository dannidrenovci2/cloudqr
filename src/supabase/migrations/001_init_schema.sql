-- CloudQR Database Schema
-- Clean, optimized multi-tenant architecture

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TENANTS TABLE
-- ============================================
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subdomain TEXT NOT NULL UNIQUE,
  company_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CONSTRAINT subdomain_format CHECK (subdomain ~ '^[a-z0-9-]{3,20}$')
);

-- Index for fast lookups
CREATE INDEX idx_tenants_user_id ON tenants(user_id);
CREATE INDEX idx_tenants_subdomain ON tenants(subdomain);

-- ============================================
-- QR_CODES TABLE
-- ============================================
CREATE TABLE qr_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  short_code TEXT NOT NULL,
  name TEXT NOT NULL,
  target_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  scan_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CONSTRAINT unique_tenant_short_code UNIQUE (tenant_id, short_code)
);

-- Indexes for performance
CREATE INDEX idx_qr_codes_tenant_id ON qr_codes(tenant_id);
CREATE INDEX idx_qr_codes_short_code ON qr_codes(short_code);
CREATE INDEX idx_qr_codes_tenant_short ON qr_codes(tenant_id, short_code);

-- ============================================
-- SCANS TABLE (Analytics)
-- ============================================
CREATE TABLE scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  qr_code_id UUID NOT NULL REFERENCES qr_codes(id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_agent TEXT,
  referrer TEXT,
  country TEXT,
  city TEXT
);

-- Indexes for analytics queries
CREATE INDEX idx_scans_qr_code_id ON scans(qr_code_id);
CREATE INDEX idx_scans_scanned_at ON scans(scanned_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

-- Tenants policies
CREATE POLICY "Users can view their own tenant"
  ON tenants FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tenant"
  ON tenants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tenant"
  ON tenants FOR UPDATE
  USING (auth.uid() = user_id);

-- QR Codes policies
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

-- Scans policies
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
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qr_codes_updated_at
  BEFORE UPDATE ON qr_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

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

-- Trigger to auto-increment scan count
CREATE TRIGGER increment_qr_scan_count
  AFTER INSERT ON scans
  FOR EACH ROW
  EXECUTE FUNCTION increment_scan_count();

-- ============================================
-- HELPER VIEWS (Optional)
-- ============================================

-- View for QR codes with scan stats
CREATE VIEW qr_codes_with_stats AS
SELECT 
  qr.*,
  t.subdomain,
  t.company_name,
  COUNT(s.id) as total_scans,
  MAX(s.scanned_at) as last_scan_at
FROM qr_codes qr
LEFT JOIN tenants t ON qr.tenant_id = t.id
LEFT JOIN scans s ON qr.id = s.qr_code_id
GROUP BY qr.id, t.subdomain, t.company_name;

-- ============================================
-- SAMPLE DATA (Optional - remove in production)
-- ============================================

-- Uncomment to add sample data for testing
-- INSERT INTO tenants (user_id, subdomain, company_name) VALUES
--   ('YOUR_USER_ID', 'acme', 'Acme Corporation');
