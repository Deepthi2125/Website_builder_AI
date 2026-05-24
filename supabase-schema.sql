-- Run this in Supabase SQL Editor (Dashboard → SQL Editor) to create the workspaces table

CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  messages JSONB DEFAULT '[]',
  files JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read/write for demo" ON workspaces;
CREATE POLICY "Allow public read/write for demo" ON workspaces
  FOR ALL USING (true) WITH CHECK (true);
