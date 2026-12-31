-- 002_assigned_users.sql — add per-user "assigned" visibility support.
-- Idempotent: no-op on fresh installs (column already exists from 001) and safe
-- on existing databases created before this column was introduced.
ALTER TABLE applications ADD COLUMN IF NOT EXISTS assigned_users JSONB NOT NULL DEFAULT '[]';
