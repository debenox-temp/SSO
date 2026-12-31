import { createRemoteJWKSet, jwtVerify } from 'jose'
import { config } from './config.js'

let jwks = null
function getJwks() {
  if (!jwks) {
    const issuer = `${config.keycloak.url}/realms/${config.keycloak.realm}`
    jwks = createRemoteJWKSet(new URL(`${issuer}/protocol/openid-connect/certs`))
  }
  return jwks
}

export function hasRole(claims, roleList) {
  const realm = claims?.realm_access?.roles ?? []
  const client = claims?.resource_access?.[config.keycloak.clientId]?.roles ?? []
  const all = [...realm, ...client]
  return roleList.some((r) => all.includes(r))
}
export function isAdmin(claims) { return hasRole(claims, config.roles.admin) }
export function isManager(claims) { return hasRole(claims, config.roles.manager) || isAdmin(claims) }

export async function verifyToken(token) {
  const issuer = `${config.keycloak.url}/realms/${config.keycloak.realm}`
  const { payload } = await jwtVerify(token, getJwks(), { issuer })
  const aud = payload.aud
  const expectedAudience = config.keycloak.audience || config.keycloak.clientId
  const audOk = Array.isArray(aud) ? aud.includes(expectedAudience) || aud.includes('account') : aud === expectedAudience || aud === 'account'
  if (!audOk) throw new Error('Invalid token audience')
  return payload
}

export function createAuthMiddleware() {
  return async (req, res, next) => {
    const header = req.headers.authorization ?? ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ error: 'Missing bearer token' })
    if (config.previewAuth) {
      req.claims = { sub: 'preview-admin-0001', realm_access: { roles: ['launcher-admin', 'launcher-user'] } }
      return next()
    }
    try {
      req.claims = await verifyToken(token)
      return next()
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }
  }
}

export function requireRole(check) {
  return (req, res, next) => {
    if (config.previewAuth) return next()
    if (!req.claims || !check(req.claims)) return res.status(403).json({ error: 'Insufficient role' })
    return next()
  }
}
