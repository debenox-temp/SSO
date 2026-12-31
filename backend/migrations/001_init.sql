-- 001_init.sql — base schema for the Mosaic launcher.
-- All statements are idempotent (safe to re-run). Applied in a transaction by the migration runner.
CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]',
  type TEXT NOT NULL DEFAULT 'sso',
  visibility TEXT NOT NULL DEFAULT 'everyone',
  status TEXT NOT NULL DEFAULT 'enabled',
  favorite_eligible BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 100,
  required_realm_roles JSONB NOT NULL DEFAULT '[]',
  required_client_roles JSONB NOT NULL DEFAULT '[]',
  required_groups JSONB NOT NULL DEFAULT '[]',
  assigned_users JSONB NOT NULL DEFAULT '[]',
  launch_behavior TEXT NOT NULL DEFAULT 'new-tab',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#0073AA',
  display_order INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS preferences (
  user_id TEXT PRIMARY KEY,
  favorites JSONB NOT NULL DEFAULT '[]',
  recents JSONB NOT NULL DEFAULT '[]',
  layout TEXT NOT NULL DEFAULT 'grid',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
