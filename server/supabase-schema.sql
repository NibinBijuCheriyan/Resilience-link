-- ============================================
-- ResilienceLink — Supabase Schema
-- Run this in your Supabase Dashboard SQL Editor
-- ============================================

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) DEFAULT 'Anonymous',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  address TEXT DEFAULT '',
  incident_type VARCHAR(50) NOT NULL CHECK (incident_type IN ('flood', 'fire', 'earthquake', 'medical', 'accident', 'storm', 'landslide', 'other')),
  description TEXT NOT NULL,
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved')),
  source VARCHAR(10) DEFAULT 'app' CHECK (source IN ('app', 'sms')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (but allow all for service role)
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts to reports (for citizen submissions)
CREATE POLICY "Allow public insert on reports"
  ON reports
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow service role full access
CREATE POLICY "Service role full access on reports"
  ON reports
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access on admins"
  ON admins
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow authenticated select on reports
CREATE POLICY "Allow authenticated select on reports"
  ON reports
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated update on reports
CREATE POLICY "Allow authenticated update on reports"
  ON reports
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_reports_incident_type ON reports(incident_type);
CREATE INDEX IF NOT EXISTS idx_reports_priority ON reports(priority);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
