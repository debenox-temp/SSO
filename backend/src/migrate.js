import fs from 'node:fs/promises'
import path from 'node:path'

// Migration files live next to src/ (../migrations) and are applied in
// lexicographic order, each inside its own transaction. Applied migrations are
// recorded in `schema_migrations` so re-runs are safe and non-destructive.
const migrationsDir = path.join(import.meta.dirname, '..', 'migrations')

export async function runMigrations(pool) {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`)
  const files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort()
  const { rows } = await pool.query('SELECT version FROM schema_migrations')
  const applied = new Set(rows.map((r) => r.version))
  for (const file of files) {
    if (applied.has(file)) continue
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file])
      await client.query('COMMIT')
      console.log(`Applied migration ${file}`)
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }
}
