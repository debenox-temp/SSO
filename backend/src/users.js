import { config } from './config.js'

// Directory lookup is backed by Keycloak's Admin REST API through a dedicated,
// least-privilege service account. Without that service account the directory
// is simply empty and administrators assign applications by typing usernames.
export async function listUsers() {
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
