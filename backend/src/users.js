import { config } from './config.js'

// Mock directory used in preview mode so assignment can be demonstrated end-to-end.
export const previewUsers = [
  { id: 'preview-admin-0001', username: 'avery.chen', email: 'avery.chen@example.com', fullName: 'Avery Chen' },
  { id: 'preview-manager-0002', username: 'jordan.patel', email: 'jordan.patel@example.com', fullName: 'Jordan Patel' },
  { id: 'preview-user-0003', username: 'riley.novak', email: 'riley.novak@example.com', fullName: 'Riley Novak' },
  { id: 'preview-user-0004', username: 'sam.okafor', email: 'sam.okafor@example.com', fullName: 'Sam Okafor' },
  { id: 'preview-user-0005', username: 'mira.kovacs', email: 'mira.kovacs@example.com', fullName: 'Mira Kovacs' },
]

export async function listUsers() {
  if (config.previewAuth) return previewUsers
  if (!config.keycloak.url || !config.keycloak.realm || !config.keycloak.adminClientId || !config.keycloak.adminClientSecret) return []
  try {
    const tokenUrl = `${config.keycloak.url}/realms/${config.keycloak.realm}/protocol/openid-connect/token`
    const tokenRes = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: config.keycloak.adminClientId, client_secret: config.keycloak.adminClientSecret }),
    })
    if (!tokenRes.ok) return []
    const { access_token } = await tokenRes.json()
    const usersRes = await fetch(`${config.keycloak.url}/admin/realms/${config.keycloak.realm}/users?max=200`, { headers: { Authorization: `Bearer ${access_token}` } })
    if (!usersRes.ok) return []
    const users = await usersRes.json()
    return users.map((u) => ({
      id: u.id,
      username: u.username ?? u.id,
      email: u.email,
      fullName: [u.firstName, u.lastName].filter(Boolean).join(' ') || u.username || u.id,
    }))
  } catch {
    return []
  }
}
