-- 003_user_profiles.sql — per-user profile (e.g. custom profile picture).
-- Keyed by the Keycloak subject (sub) claim, not the mutable username.
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY,
  picture TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
