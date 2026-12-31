import { describe, expect, it } from 'vitest'
import { canAccessApp, isSafeUrl, matchesQuery, sortApps } from '@/lib/catalog'
import { seedApplications } from '@/lib/seedData'
import type { Application, UserProfile } from '@/types'
const base: Application = {
  id: 'x', name: 'X', description: '', url: 'https://x.example.com', icon: 'lucide:AppWindow', category: 'productivity',
  tags: ['tagged'], type: 'sso', visibility: 'everyone', status: 'enabled', favoriteEligible: true, displayOrder: 50,
  requiredRealmRoles: [], requiredClientRoles: [], requiredGroups: [], assignedUsers: [], launchBehavior: 'new-tab', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}
const user: UserProfile = { id: 'u1', username: 'u', fullName: 'U', groups: ['/Platform'], realmRoles: ['launcher-user'], clientRoles: ['view'] }
describe('visibility rules', () => {
  it('hides disabled applications even if public', () => { expect(canAccessApp({ ...base, status: 'disabled' }, user)).toBe(false) })
  it('shows public enabled applications to anyone', () => { expect(canAccessApp(base, null)).toBe(true) })
  it('requires all realm roles, client roles and groups for restricted apps', () => {
    const restricted: Application = { ...base, visibility: 'restricted', requiredRealmRoles: ['launcher-user'], requiredGroups: ['/Platform'], requiredClientRoles: ['view'] }
    expect(canAccessApp(restricted, user)).toBe(true)
    expect(canAccessApp(restricted, { ...user, groups: ['/Other'] })).toBe(false)
    expect(canAccessApp(restricted, { ...user, clientRoles: [] })).toBe(false)
    expect(canAccessApp(restricted, { ...user, realmRoles: [] })).toBe(false)
  })
  it('restricted apps are never shown to anonymous users', () => { expect(canAccessApp({ ...base, visibility: 'restricted' }, null)).toBe(false) })
  it('assigned apps are visible only to the assigned users', () => {
    const assigned: Application = { ...base, visibility: 'assigned', assignedUsers: ['u1'] }
    expect(canAccessApp(assigned, user)).toBe(true)
    expect(canAccessApp(assigned, { ...user, id: 'u2' })).toBe(false)
    expect(canAccessApp({ ...assigned, assignedUsers: ['alice'] }, { ...user, username: 'alice' })).toBe(true)
    expect(canAccessApp(assigned, null)).toBe(false)
  })
})
describe('URL safety', () => {
  it('accepts http and https', () => { expect(isSafeUrl('https://example.com')).toBe(true); expect(isSafeUrl('http://example.com')).toBe(true) })
  it('rejects javascript:, data: and malformed URLs', () => { expect(isSafeUrl('javascript:alert(1)')).toBe(false); expect(isSafeUrl('data:text/html,<script>')).toBe(false); expect(isSafeUrl('not a url')).toBe(false) })
})
describe('search and sorting', () => {
  it('matches on name, description, category and tags case-insensitively', () => {
    expect(matchesQuery({ ...base, name: 'Grafana' }, 'graf')).toBe(true)
    expect(matchesQuery({ ...base, description: 'Metrics dashboards' }, 'DASHBOARD')).toBe(true)
    expect(matchesQuery({ ...base, tags: ['ci'] }, 'c')).toBe(true)
    expect(matchesQuery(base, 'nomatch')).toBe(false)
    expect(matchesQuery(base, '   ')).toBe(true)
  })
  it('sortApps orders by display order by default', () => {
    const a = { ...base, id: 'a', name: 'B', displayOrder: 2 }
    const b = { ...base, id: 'b', name: 'A', displayOrder: 1 }
    expect(sortApps([a, b], 'order').map((x) => x.id)).toEqual(['b', 'a'])
    expect(sortApps([a, b], 'name').map((x) => x.id)).toEqual(['b', 'a'])
  })
})
describe('seed catalog', () => {
  it('starts with Gmail as the first application', () => { expect(seedApplications[0].name).toBe('Gmail') })
  it('contains exactly the six SSO applications', () => {
    expect(seedApplications.map((a) => a.name)).toEqual([
      'Gmail', 'Google Workspace Admin', 'Apache Superset', 'ERPNext', 'Keycloak', 'Keycloak Admin Console',
    ])
    expect(seedApplications.every((a) => a.type === 'sso')).toBe(true)
    expect(seedApplications.every((a) => isSafeUrl(a.url))).toBe(true)
  })
  it('uses official brand logos (Simple Icons) instead of generic icons', () => {
    expect(seedApplications.every((a) => a.icon.startsWith('simple-icons:'))).toBe(true)
    expect(seedApplications.map((a) => a.icon)).toEqual([
      'simple-icons:gmail', 'simple-icons:google', 'simple-icons:apachesuperset',
      'simple-icons:erpnext', 'simple-icons:keycloak', 'simple-icons:keycloak',
    ])
  })
})
