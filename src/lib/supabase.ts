import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from '../utils/supabase/info'

// Use Figma Make configured credentials
const supabaseUrl = `https://${projectId}.supabase.co`
const supabaseAnonKey = publicAnonKey

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types
export interface Tenant {
  id: string
  user_id: string
  subdomain: string
  company_name: string | null
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  tenant_id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface QRCode {
  id: string
  tenant_id: string
  campaign_id: string | null
  short_code: string
  name: string
  target_url: string
  is_active: boolean
  created_at: string
  updated_at: string
  scan_count: number
  qr_color: string
  qr_dot_style: string
  qr_corner_style: string
}

export interface Scan {
  id: string
  qr_code_id: string
  scanned_at: string
  user_agent: string | null
  referrer: string | null
  country: string | null
  city: string | null
}

export interface User {
  id: string
  email: string
  created_at: string
}
