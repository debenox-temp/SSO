import Keycloak, { type KeycloakTokenParsed } from 'keycloak-js'
import { config } from '@/lib/config'
import type { UserProfile } from '@/types'

type MosaicToken = KeycloakTokenParsed & { groups?: string[] | string; resource_access?: Record<string, { roles?: string[] }> }

let instance: Keycloak | null = null
export function getKeycloak() {
  if (!instance) {
    instance = new Keycloak({ url: config.keycloak.url, realm: config.keycloak.realm, clientId: config.keycloak.clientId })
  }
  return instance
}

function normalizeGroups(raw: MosaicToken['groups']): string[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.map(String)
  return String(raw).split(/[,;]/).map((g) => g.trim()).filter(Boolean)
}

export function extractProfile(token: MosaicToken | undefined): UserProfile {
  const groups = normalizeGroups(token?.groups)
  const clientRoles = new Set<string>()
  for (const access of Object.values(token?.resource_access ?? {})) for (const role of access?.roles ?? []) clientRoles.add(role)
  const username = token?.preferred_username ?? 'unknown'
  const realmRoles = Array.isArray(token?.realm_access?.roles) ? (token.realm_access.roles as string[]) : []
  return {
    id: token?.sub ?? 'unknown',
    username,
    fullName: token?.name?.trim() || username,
    email: typeof token?.email === 'string' ? token.email : undefined,
    picture: typeof token?.picture === 'string' && /^https:\/\//.test(token.picture) ? token.picture : undefined,
    groups,
    realmRoles,
    clientRoles: [...clientRoles],
  }
}

export async function initKeycloak() {
  const kc = getKeycloak()
  const authenticated = await kc.init({ onLoad: 'login-required', pkceMethod: 'S256', flow: 'standard', checkLoginIframe: false })
  return { authenticated, keycloak: kc }
}
export function getAccessToken(): string | null { return instance?.token ?? null }
export async function refreshToken(): Promise<boolean> {
  const kc = instance
  if (!kc) return false
  try { await kc.updateToken(60); return kc.authenticated === true } catch { return false }
}
export function logoutKeycloak() {
  const kc = instance
  if (!kc) return
  kc.logout({ redirectUri: config.appUrl })
}
export function currentProfile(): UserProfile | null {
  const kc = instance
  if (!kc || !kc.authenticated) return null
  return extractProfile(kc.tokenParsed as MosaicToken | undefined)
}
export function clearInstance() { instance = null }
