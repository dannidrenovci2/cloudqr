-- Create campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add campaign_id to qr_codes table
ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_qr_codes_campaign_id ON qr_codes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_tenant_id ON campaigns(tenant_id);

-- Enable RLS on campaigns
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

-- RLS policies for campaigns
CREATE POLICY "Users can view their own campaigns"
  ON campaigns FOR SELECT
  USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can create campaigns for their tenant"
  ON campaigns FOR INSERT
  WITH CHECK (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can update their own campaigns"
  ON campaigns FOR UPDATE
  USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can delete their own campaigns"
  ON campaigns FOR DELETE
  USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));
