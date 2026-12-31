import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'mosaic-api-'))
process.env.DATA_DIR = tmp
process.env.NODE_ENV = 'development'
delete process.env.DATABASE_URL

const { createStore } = await import('../src/store.js')
const { createApp, isVisibleTo } = await import('../src/app.js')

// Token verification is injected so the tests exercise routing and authorization
// without a live Keycloak instance. Production always uses the real JWKS verifier.
const fakeVerify = async () => ({ sub: 'test-admin', realm_access: { roles: ['launcher-admin', 'launcher-manager', 'launcher-user'] }, resource_access: {} })

let server, base

before(async () => {
  const store = await createStore()
  const app = createApp(store, { verify: fakeVerify })
  server = app.listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}`
})

after(() => {
  server.close()
  fs.rm(process.env.DATA_DIR, { recursive: true, force: true })
})

const authHeaders = { Authorization: 'Bearer dev', 'Content-Type': 'application/json' }

test('health endpoint reports ok', async () => {
  const res = await fetch(`${base}/health`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'ok')
})

test('readiness endpoint reports ready when the store is reachable', async () => {
  const res = await fetch(`${base}/ready`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'ready')
})

test('rejects unauthenticated requests', async () => {
  const res = await fetch(`${base}/api/applications`)
  assert.equal(res.status, 401)
})

test('lists the seeded catalog with Gmail first', async () => {
  const res = await fetch(`${base}/api/applications?all=true`, { headers: authHeaders })
  assert.equal(res.status, 200)
  const { applications } = await res.json()
  assert.equal(applications.length, 6)
  assert.equal(applications[0].name, 'Gmail')
  assert.ok(applications.every((a) => a.type === 'sso'))
})

test('creates, updates and deletes an application', async () => {
  const createRes = await fetch(`${base}/api/applications`, {
    method: 'POST', headers: authHeaders,
    body: JSON.stringify({ id: 'test-app', name: 'Test App', url: 'https://test.example.com', category: 'development' }),
  })
  assert.equal(createRes.status, 201)
  assert.equal((await createRes.json()).application.id, 'test-app')

  const dup = await fetch(`${base}/api/applications`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ id: 'test-app', name: 'Dup', url: 'https://test.example.com', category: 'development' }) })
  assert.equal(dup.status, 409)

  const updateRes = await fetch(`${base}/api/applications/test-app`, {
    method: 'PUT', headers: authHeaders,
    body: JSON.stringify({ name: 'Renamed', url: 'https://test.example.com', category: 'development', visibility: 'restricted', requiredGroups: ['/Platform'], status: 'disabled' }),
  })
  assert.equal(updateRes.status, 200)
  assert.equal((await updateRes.json()).application.visibility, 'restricted')

  const del = await fetch(`${base}/api/applications/test-app`, { method: 'DELETE', headers: authHeaders })
  assert.equal(del.status, 204)
  const del2 = await fetch(`${base}/api/applications/test-app`, { method: 'DELETE', headers: authHeaders })
  assert.equal(del2.status, 404)
})

test('rejects invalid input', async () => {
  for (const body of [
    { name: '', url: 'https://x.example.com', category: 'development' },
    { name: 'Bad URL', url: 'javascript:alert(1)', category: 'development' },
    { name: 'Bad Type', url: 'https://x.example.com', category: 'development', type: 'magic' },
    { name: 'Unknown field', url: 'https://x.example.com', category: 'development', hack: true },
  ]) {
    const res = await fetch(`${base}/api/applications`, { method: 'POST', headers: authHeaders, body: JSON.stringify(body) })
    assert.equal(res.status, 400, JSON.stringify(body))
  }
})

test('accepts long icon values such as image URLs and SVG data URIs', async () => {
  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="' + 'M0 0h24v24H0z'.repeat(200) + '"/></svg>')}`
  const longUrl = `https://cdn.example.com/logo.svg?${'a'.repeat(200)}`
  for (const [suffix, icon] of [['data', dataUri], ['url', longUrl]]) {
    const res = await fetch(`${base}/api/applications`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ id: `icon-${suffix}`, name: 'Icon Test', url: 'https://x.example.com', category: 'development', icon }) })
    assert.equal(res.status, 201, `icon length ${icon.length}`)
  }
})

test('categories can be replaced only with valid shapes', async () => {
  const bad = await fetch(`${base}/api/categories`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ categories: [{ id: 'Bad ID!', name: '' }] }) })
  assert.equal(bad.status, 400)
  const list = await (await fetch(`${base}/api/categories`, { headers: authHeaders })).json()
  const next = [...list.categories, { id: 'custom', name: 'Custom', description: 'Test', color: '#123456', displayOrder: 99 }]
  const ok = await fetch(`${base}/api/categories`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ categories: next }) })
  assert.equal(ok.status, 200)
  assert.ok((await ok.json()).categories.some((c) => c.id === 'custom'))
})

test('preferences persist per user sub and reject invalid shapes', async () => {
  const save = await fetch(`${base}/api/preferences`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ favorites: ['gmail'], recents: [{ appId: 'grafana', at: new Date().toISOString() }], layout: 'list' }) })
  assert.equal(save.status, 200)
  const get = await (await fetch(`${base}/api/preferences`, { headers: authHeaders })).json()
  assert.deepEqual(get.preferences.favorites, ['gmail'])
  assert.equal(get.preferences.layout, 'list')
  const bad = await fetch(`${base}/api/preferences`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ favorites: 'nope' }) })
  assert.equal(bad.status, 400)
})

test('visibility rule requires all roles and groups for restricted apps (server enforced)', () => {
  const app = { status: 'enabled', visibility: 'restricted', requiredRealmRoles: ['r'], requiredClientRoles: ['c'], requiredGroups: ['/G'] }
  const ok = { realm_access: { roles: ['r'] }, resource_access: { 'mosaic-launcher': { roles: ['c'] } }, groups: ['/G'] }
  assert.equal(isVisibleTo(app, ok), true)
  assert.equal(isVisibleTo(app, { ...ok, groups: [] }), false)
  assert.equal(isVisibleTo(app, { ...ok, realm_access: { roles: [] } }), false)
  assert.equal(isVisibleTo({ ...app, status: 'disabled' }, ok), false)
  assert.equal(isVisibleTo({ ...app, visibility: 'everyone' }, null), true)
})

test('assigned visibility is user-specific', () => {
  const app = { status: 'enabled', visibility: 'assigned', assignedUsers: ['sub-1', 'alice'] }
  assert.equal(isVisibleTo(app, { sub: 'sub-1' }), true)
  assert.equal(isVisibleTo(app, { sub: 'sub-2' }), false)
  assert.equal(isVisibleTo(app, { sub: 'sub-2', preferred_username: 'alice' }), true)
  assert.equal(isVisibleTo({ ...app, status: 'disabled' }, { sub: 'sub-1' }), false)
})

test('user directory is empty without a Keycloak service account', async () => {
  const res = await fetch(`${base}/api/users`, { headers: authHeaders })
  assert.equal(res.status, 200)
  assert.deepEqual((await res.json()).users, [])
})

test('profile picture persists per user and rejects invalid values', async () => {
  const save = await fetch(`${base}/api/profile`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ picture: 'data:image/png;base64,AAAA' }) })
  assert.equal(save.status, 200)
  assert.equal((await save.json()).profile.picture, 'data:image/png;base64,AAAA')

  const get = await (await fetch(`${base}/api/profile`, { headers: authHeaders })).json()
  assert.equal(get.profile.picture, 'data:image/png;base64,AAAA')

  const bad = await fetch(`${base}/api/profile`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ picture: 'javascript:alert(1)' }) })
  assert.equal(bad.status, 400)

  const clear = await fetch(`${base}/api/profile`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ picture: '' }) })
  assert.equal(clear.status, 200)
  assert.equal((await clear.json()).profile.picture, null)
})
