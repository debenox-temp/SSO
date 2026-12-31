import type { Application, UserProfile } from '@/types'

export function canAccessApp(app: Application, user: UserProfile | null): boolean {
  if (app.status !== 'enabled') return false
  if (app.visibility === 'everyone') return true
  if (!user) return false
  if (app.visibility === 'assigned') {
    return app.assignedUsers.includes(user.id) || (user.username ? app.assignedUsers.includes(user.username) : false)
  }
  const roles = new Set([...user.realmRoles, ...user.clientRoles])
  const realmOk = app.requiredRealmRoles.every((r) => roles.has(r))
  const clientOk = app.requiredClientRoles.every((r) => user.clientRoles.includes(r))
  const groupsOk = app.requiredGroups.every((g) => user.groups.includes(g))
  return realmOk && clientOk && groupsOk
}

export function isSafeUrl(url: string): boolean {
  try { const parsed = new URL(url); return parsed.protocol === 'https:' || parsed.protocol === 'http:' } catch { return false }
}

export function matchesQuery(app: Application, query: string, categoryName = ''): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [app.name, app.description, app.category, categoryName, ...app.tags].some((v) => v.toLowerCase().includes(q))
}

export type SortKey = 'order' | 'name' | 'recent' | 'category'

export function sortApps(apps: Application[], sort: SortKey): Application[] {
  const copy = [...apps]
  switch (sort) {
    case 'name': return copy.sort((a, b) => a.name.localeCompare(b.name))
    case 'recent': return copy.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    case 'category': return copy.sort((a, b) => a.category.localeCompare(b.category) || a.displayOrder - b.displayOrder)
    default: return copy.sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
  }
}

export function launchApp(app: Application): boolean {
  if (!isSafeUrl(app.url)) return false
  if (app.launchBehavior === 'same-tab') window.location.assign(app.url)
  else window.open(app.url, '_blank', 'noopener,noreferrer')
  return true
}
