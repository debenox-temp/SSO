import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { createAuthMiddleware, requireRole, isAdmin, isManager } from './auth.js'
import { applicationSchema, categorySchema, preferencesSchema, profileSchema } from './validation.js'
import { listUsers } from './users.js'

export function isVisibleTo(app, claims) {
  if (app.status !== 'enabled') return false
  if (app.visibility === 'everyone') return true
  if (app.visibility === 'assigned') {
    const matches = (v) => typeof v === 'string' && v.length > 0 && app.assignedUsers.includes(v)
    return matches(claims?.sub) || matches(claims?.preferred_username)
  }
  const realm = new Set(claims?.realm_access?.roles ?? [])
  const client = new Set(claims?.resource_access?.[config.keycloak.clientId]?.roles ?? [])
  const groups = Array.isArray(claims?.groups) ? claims.groups : []
  const realmOk = app.requiredRealmRoles.every((r) => realm.has(r) || client.has(r))
  const clientOk = app.requiredClientRoles.every((r) => client.has(r))
  const groupOk = app.requiredGroups.every((g) => groups.includes(g))
  return realmOk && clientOk && groupOk
}

function parse(schema, body) {
  const result = schema.safeParse(body)
  if (result.success) return { data: result.data }
  return { error: result.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ') }
}

export function createApp(store, { verify } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }))
  app.use(express.json({ limit: '200kb' }))

  const allowedOrigins = config.corsOrigins.length ? config.corsOrigins : config.nodeEnv !== 'production' ? true : false
  app.use(cors({ origin: allowedOrigins, methods: ['GET', 'POST', 'PUT', 'DELETE'], allowedHeaders: ['Authorization', 'Content-Type'] }))

  app.get('/health', (_req, res) => res.json({ status: 'ok', storage: config.databaseUrl ? 'postgres' : 'file' }))

  app.get('/ready', async (_req, res) => {
    try {
      const ok = await store.ping()
      res.status(ok ? 200 : 503).json({ status: ok ? 'ready' : 'not_ready', storage: config.databaseUrl ? 'postgres' : 'file' })
    } catch {
      res.status(503).json({ status: 'not_ready', storage: config.databaseUrl ? 'postgres' : 'file' })
    }
  })

  const auth = createAuthMiddleware(verify)
  const api = express.Router()

  api.get('/me', auth, (req, res) => {
    res.json({ id: req.claims.sub, realmRoles: req.claims.realm_access?.roles ?? [], isAdmin: isAdmin(req.claims), isManager: isManager(req.claims) })
  })

  api.get('/applications', auth, async (req, res, next) => {
    try {
      const all = await store.listApplications()
      const visible = isManager(req.claims) && req.query.all === 'true' ? all : all.filter((a) => isVisibleTo(a, req.claims))
      res.json({ applications: visible })
    } catch (err) { next(err) }
  })

  api.post('/applications', auth, requireRole(isManager), async (req, res, next) => {
    try {
      const { data, error } = parse(applicationSchema, req.body)
      if (error) return res.status(400).json({ error })
      if (data.id && (await store.listApplications()).some((a) => a.id === data.id)) return res.status(409).json({ error: 'An application with that id already exists' })
      const created = await store.createApplication(data)
      res.status(201).json({ application: created })
    } catch (err) { next(err) }
  })

  api.put('/applications/:id', auth, requireRole(isManager), async (req, res, next) => {
    try {
      const { data, error } = parse(applicationSchema, req.body)
      if (error) return res.status(400).json({ error })
      const updated = await store.updateApplication(req.params.id, data)
      if (!updated) return res.status(404).json({ error: 'Application not found' })
      res.json({ application: updated })
    } catch (err) { next(err) }
  })

  api.delete('/applications/:id', auth, requireRole(isAdmin), async (req, res, next) => {
    try {
      const removed = await store.deleteApplication(req.params.id)
      if (!removed) return res.status(404).json({ error: 'Application not found' })
      res.status(204).end()
    } catch (err) { next(err) }
  })

  api.get('/categories', auth, async (_req, res, next) => {
    try { res.json({ categories: await store.listCategories() }) } catch (err) { next(err) }
  })

  api.get('/users', auth, requireRole(isManager), async (_req, res, next) => {
    try { res.json({ users: await listUsers() }) } catch (err) { next(err) }
  })

  api.put('/categories', auth, requireRole(isManager), async (req, res, next) => {
    try {
      const result = categorySchema.array().safeParse(req.body?.categories)
      if (!result.success) return res.status(400).json({ error: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') })
      res.json({ categories: await store.replaceCategories(result.data) })
    } catch (err) { next(err) }
  })

  api.get('/preferences', auth, async (req, res, next) => {
    try { res.json({ preferences: await store.getPreferences(req.claims.sub) }) } catch (err) { next(err) }
  })

  api.put('/preferences', auth, async (req, res, next) => {
    try {
      const { data, error } = parse(preferencesSchema, req.body)
      if (error) return res.status(400).json({ error })
      res.json({ preferences: await store.setPreferences(req.claims.sub, data) })
    } catch (err) { next(err) }
  })

  api.get('/profile', auth, async (req, res, next) => {
    try { res.json({ profile: await store.getProfile(req.claims.sub) }) } catch (err) { next(err) }
  })

  api.put('/profile', auth, async (req, res, next) => {
    try {
      const { data, error } = parse(profileSchema, req.body)
      if (error) return res.status(400).json({ error })
      res.json({ profile: await store.setProfile(req.claims.sub, data) })
    } catch (err) { next(err) }
  })

  app.use('/api', api)
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }))
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  })
  return app
}
