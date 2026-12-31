import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { config, ensureDataDir } from './config.js'
import { runMigrations } from './migrate.js'
import { defaultApplications, defaultCategories } from '../../shared/seed.js'

function normalizeApp(input, existing) {
  const now = new Date().toISOString()
  return {
    id: existing?.id ?? input.id ?? randomUUID(),
    name: String(input.name ?? '').trim(),
    description: String(input.description ?? '').trim(),
    url: String(input.url ?? '').trim(),
    icon: String(input.icon ?? 'lucide:AppWindow').trim(),
    category: String(input.category ?? '').trim(),
    tags: Array.isArray(input.tags) ? input.tags.map(String) : [],
    type: input.type === 'external' ? 'external' : 'sso',
    visibility: input.visibility === 'restricted' || input.visibility === 'assigned' ? input.visibility : 'everyone',
    status: input.status === 'disabled' ? 'disabled' : 'enabled',
    favoriteEligible: input.favoriteEligible !== false,
    displayOrder: Number.isFinite(Number(input.displayOrder)) ? Number(input.displayOrder) : 100,
    requiredRealmRoles: Array.isArray(input.requiredRealmRoles) ? input.requiredRealmRoles.map(String) : [],
    requiredClientRoles: Array.isArray(input.requiredClientRoles) ? input.requiredClientRoles.map(String) : [],
    requiredGroups: Array.isArray(input.requiredGroups) ? input.requiredGroups.map(String) : [],
    assignedUsers: Array.isArray(input.assignedUsers) ? input.assignedUsers.map(String) : [],
    launchBehavior: input.launchBehavior === 'same-tab' ? 'same-tab' : 'new-tab',
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export class FileStore {
  constructor(file = path.join(config.dataDir, 'db.json')) {
    this.file = file
    this.data = null
  }
  async init() {
    ensureDataDir()
    try {
      this.data = JSON.parse(await fs.readFile(this.file, 'utf8'))
    } catch {
      this.data = {
        applications: defaultApplications.map((a) => normalizeApp(a, { id: a.id })),
        categories: defaultCategories,
        preferences: {},
        profiles: {},
      }
      await this.#persist()
    }
    return this
  }
  async #persist() {
    await fs.mkdir(path.dirname(this.file), { recursive: true })
    await fs.writeFile(this.file, JSON.stringify(this.data, null, 2))
  }
  async listApplications() { return [...this.data.applications] }
  async createApplication(input) {
    const app = normalizeApp(input)
    this.data.applications.push(app)
    await this.#persist()
    return app
  }
  async updateApplication(id, input) {
    const idx = this.data.applications.findIndex((a) => a.id === id)
    if (idx === -1) return null
    const merged = normalizeApp({ ...this.data.applications[idx], ...input }, this.data.applications[idx])
    this.data.applications[idx] = merged
    await this.#persist()
    return merged
  }
  async deleteApplication(id) {
    const before = this.data.applications.length
    this.data.applications = this.data.applications.filter((a) => a.id !== id)
    if (this.data.applications.length === before) return false
    await this.#persist()
    return true
  }
  async listCategories() { return [...this.data.categories].sort((a, b) => a.displayOrder - b.displayOrder) }
  async replaceCategories(categories) {
    this.data.categories = categories
    await this.#persist()
    return this.listCategories()
  }
  async getPreferences(userId) { return this.data.preferences[userId] ?? { favorites: [], recents: [], layout: 'grid' } }
  async setPreferences(userId, prefs) {
    this.data.preferences[userId] = prefs
    await this.#persist()
    return prefs
  }
  async getProfile(userId) { return this.data.profiles[userId] ?? { picture: null } }
  async setProfile(userId, profile) {
    this.data.profiles[userId] = { picture: profile.picture || null }
    await this.#persist()
    return this.data.profiles[userId]
  }
  async ping() { return true }
  async close() {}
}

export class PostgresStore {
  constructor(pool) { this.pool = pool }
  static async connect(databaseUrl) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      max: config.database.poolMax,
      idleTimeoutMillis: config.database.idleTimeoutMs,
      connectionTimeoutMillis: config.database.connectionTimeoutMs,
      ssl: config.database.ssl ? { rejectUnauthorized: true } : undefined,
    })
    const store = new PostgresStore(pool)
    await store.init()
    return store
  }
  async init() {
    await runMigrations(this.pool)
    const { rows } = await this.pool.query('SELECT COUNT(*)::int AS n FROM applications')
    if (rows[0].n === 0) for (const a of defaultApplications) await this.createApplication(normalizeApp(a, { id: a.id }))
    const { rows: catRows } = await this.pool.query('SELECT COUNT(*)::int AS n FROM categories')
    if (catRows[0].n === 0) for (const c of defaultCategories) {
      await this.pool.query('INSERT INTO categories (id, name, description, color, display_order) VALUES ($1,$2,$3,$4,$5)', [c.id, c.name, c.description, c.color, c.displayOrder])
    }
  }
  static toApplication(row) {
    return {
      id: row.id, name: row.name, description: row.description, url: row.url, icon: row.icon, category: row.category,
      tags: row.tags, type: row.type, visibility: row.visibility, status: row.status, favoriteEligible: row.favorite_eligible,
      displayOrder: row.display_order, requiredRealmRoles: row.required_realm_roles, requiredClientRoles: row.required_client_roles,
      requiredGroups: row.required_groups, assignedUsers: row.assigned_users ?? [], launchBehavior: row.launch_behavior,
      createdAt: new Date(row.created_at).toISOString(), updatedAt: new Date(row.updated_at).toISOString(),
    }
  }
  async listApplications() {
    const { rows } = await this.pool.query('SELECT * FROM applications ORDER BY display_order ASC, name ASC')
    return rows.map(PostgresStore.toApplication)
  }
  async createApplication(input) {
    const a = normalizeApp(input)
    const { rows } = await this.pool.query(
      `INSERT INTO applications (id,name,description,url,icon,category,tags,type,visibility,status,favorite_eligible,display_order,required_realm_roles,required_client_roles,required_groups,assigned_users,launch_behavior,created_at,updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) RETURNING *`,
      [a.id, a.name, a.description, a.url, a.icon, a.category, JSON.stringify(a.tags), a.type, a.visibility, a.status, a.favoriteEligible, a.displayOrder, JSON.stringify(a.requiredRealmRoles), JSON.stringify(a.requiredClientRoles), JSON.stringify(a.requiredGroups), JSON.stringify(a.assignedUsers), a.launchBehavior, a.createdAt, a.updatedAt],
    )
    return PostgresStore.toApplication(rows[0])
  }
  async updateApplication(id, input) {
    const { rows: existingRows } = await this.pool.query('SELECT * FROM applications WHERE id=$1', [id])
    if (!existingRows.length) return null
    const existing = PostgresStore.toApplication(existingRows[0])
    const a = normalizeApp({ ...existing, ...input }, existing)
    const { rows } = await this.pool.query(
      `UPDATE applications SET name=$2,description=$3,url=$4,icon=$5,category=$6,tags=$7,type=$8,visibility=$9,status=$10,favorite_eligible=$11,display_order=$12,required_realm_roles=$13,required_client_roles=$14,required_groups=$15,assigned_users=$16,launch_behavior=$17,updated_at=$18 WHERE id=$1 RETURNING *`,
      [id, a.name, a.description, a.url, a.icon, a.category, JSON.stringify(a.tags), a.type, a.visibility, a.status, a.favoriteEligible, a.displayOrder, JSON.stringify(a.requiredRealmRoles), JSON.stringify(a.requiredClientRoles), JSON.stringify(a.requiredGroups), JSON.stringify(a.assignedUsers), a.launchBehavior, a.updatedAt],
    )
    return PostgresStore.toApplication(rows[0])
  }
  async deleteApplication(id) {
    const { rowCount } = await this.pool.query('DELETE FROM applications WHERE id=$1', [id])
    return rowCount > 0
  }
  async listCategories() {
    const { rows } = await this.pool.query('SELECT * FROM categories ORDER BY display_order ASC, name ASC')
    return rows.map((r) => ({ id: r.id, name: r.name, description: r.description, color: r.color, displayOrder: r.display_order }))
  }
  async replaceCategories(categories) {
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      await client.query('DELETE FROM categories')
      for (const c of categories) await client.query('INSERT INTO categories (id,name,description,color,display_order) VALUES ($1,$2,$3,$4,$5)', [c.id, c.name, c.description, c.color, c.displayOrder])
      await client.query('COMMIT')
    } catch (err) { await client.query('ROLLBACK'); throw err } finally { client.release() }
    return this.listCategories()
  }
  async getPreferences(userId) {
    const { rows } = await this.pool.query('SELECT favorites, recents, layout FROM preferences WHERE user_id=$1', [userId])
    if (!rows.length) return { favorites: [], recents: [], layout: 'grid' }
    return { favorites: rows[0].favorites, recents: rows[0].recents, layout: rows[0].layout }
  }
  async setPreferences(userId, prefs) {
    await this.pool.query(
      `INSERT INTO preferences (user_id, favorites, recents, layout, updated_at) VALUES ($1,$2,$3,$4,NOW())
       ON CONFLICT (user_id) DO UPDATE SET favorites=$2, recents=$3, layout=$4, updated_at=NOW()`,
      [userId, JSON.stringify(prefs.favorites), JSON.stringify(prefs.recents), prefs.layout],
    )
    return prefs
  }
  async getProfile(userId) {
    const { rows } = await this.pool.query('SELECT picture FROM user_profiles WHERE user_id=$1', [userId])
    return { picture: rows.length ? rows[0].picture : null }
  }
  async setProfile(userId, profile) {
    await this.pool.query(
      `INSERT INTO user_profiles (user_id, picture, updated_at) VALUES ($1,$2,NOW())
       ON CONFLICT (user_id) DO UPDATE SET picture=$2, updated_at=NOW()`,
      [userId, profile.picture || null],
    )
    return { picture: profile.picture || null }
  }
  async ping() {
    await this.pool.query('SELECT 1')
    return true
  }
  async close() { await this.pool.end() }
}

export async function createStore() {
  if (config.databaseUrl) return PostgresStore.connect(config.databaseUrl)
  return new FileStore().init()
}
