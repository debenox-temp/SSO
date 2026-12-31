import { describe, expect, it } from 'vitest'
import { extractProfile } from '@/auth/keycloak'
describe('extractProfile', () => {
  it('maps standard claims and handles missing optional claims', () => {
    const p = extractProfile({ sub: 'abc', preferred_username: 'jdoe', name: 'Jane Doe', email: 'jane@example.com', realm_access: { roles: ['launcher-user', 'offline_access'] }, resource_access: { 'mosaic-launcher': { roles: ['manage-applications'] }, other: { roles: ['x'] } }, groups: ['/Platform', '/Engineering'] } as never)
    expect(p).toMatchObject({ id: 'abc', username: 'jdoe', fullName: 'Jane Doe', email: 'jane@example.com' })
    expect(p.realmRoles).toContain('launcher-user')
    expect(p.clientRoles).toEqual(expect.arrayContaining(['manage-applications', 'x']))
    expect(p.groups).toEqual(['/Platform', '/Engineering'])
  })
  it('falls back to username when name is absent and tolerates empty roles', () => {
    const p = extractProfile({ sub: 's', preferred_username: 'onlyuser' } as never)
    expect(p.fullName).toBe('onlyuser'); expect(p.email).toBeUndefined(); expect(p.realmRoles).toEqual([]); expect(p.clientRoles).toEqual([]); expect(p.groups).toEqual([])
  })
  it('never accepts a non-https profile picture', () => { expect(extractProfile({ sub: 's', preferred_username: 'u', picture: 'javascript:alert(1)' } as never).picture).toBeUndefined() })
  it('normalizes comma-separated group strings', () => { expect(extractProfile({ sub: 's', preferred_username: 'u', groups: '/A, /B' } as never).groups).toEqual(['/A', '/B']) })
})
