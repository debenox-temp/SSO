import fs from 'node:fs'
import path from 'node:path'

const required = (name, fallback) => process.env[name] ?? fallback

// Build a connection string from discrete DB_* variables when DATABASE_URL is
// not set (used by Dokploy/Compose so secrets stay out of a single URL).
function resolveDatabaseUrl() {
  const explicit = process.env.DATABASE_URL
  if (explicit) return explicit
  const host = process.env.DB_HOST
  if (!host) return ''
  const user = process.env.DB_USER || 'sso_launcher_user'
  const pass = process.env.DB_PASSWORD || ''
  const port = process.env.DB_PORT || '5432'
  const name = process.env.DB_NAME || 'sso_launcher'
  return `postgres://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${name}`
}

export const config = {
  port: Number(required('PORT', 8080)),
  nodeEnv: required('NODE_ENV', 'development'),
  corsOrigins: required('CORS_ORIGINS', '').split(',').map((s) => s.trim()).filter(Boolean),
  databaseUrl: resolveDatabaseUrl(),
  dataDir: required('DATA_DIR', path.resolve(process.cwd(), 'data')),
  database: {
    poolMax: Number(required('DB_POOL_MAX', '10')),
    idleTimeoutMs: Number(required('DB_IDLE_TIMEOUT_MS', '10000')),
    connectionTimeoutMs: Number(required('DB_CONNECTION_TIMEOUT_MS', '5000')),
    ssl: required('DB_SSL', 'false') === 'true',
  },
  keycloak: {
    url: (required('KEYCLOAK_URL', '') || '').replace(/\/$/, ''),
    realm: required('KEYCLOAK_REALM', ''),
    clientId: required('KEYCLOAK_CLIENT_ID', 'mosaic-launcher'),
    audience: required('KEYCLOAK_AUDIENCE', ''),
    // Optional service-account client used ONLY server-side to list users
    // for per-user assignment. Needs the "view-users" role on a confidential client.
    adminClientId: required('KEYCLOAK_ADMIN_CLIENT_ID', ''),
    adminClientSecret: required('KEYCLOAK_ADMIN_CLIENT_SECRET', ''),
  },
  roles: {
    admin: required('ROLE_ADMIN', 'launcher-admin').split(',').map((s) => s.trim()),
    manager: required('ROLE_MANAGER', 'launcher-manager').split(',').map((s) => s.trim()),
  },
  previewAuth: required('ALLOW_PREVIEW_AUTH', 'false') === 'true' && required('NODE_ENV', 'development') !== 'production',
}

export function assertProductionConfig() {
  const problems = []
  if (config.nodeEnv === 'production') {
    if (!config.databaseUrl) problems.push('DATABASE_URL is required in production')
    if (!config.keycloak.url || !config.keycloak.realm) problems.push('KEYCLOAK_URL and KEYCLOAK_REALM are required in production')
    if (!config.corsOrigins.length) problems.push('CORS_ORIGINS is required in production')
  }
  return problems
}

export function ensureDataDir() {
  fs.mkdirSync(config.dataDir, { recursive: true })
}
