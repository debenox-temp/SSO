# Backup & Recovery

Mosaic's PostgreSQL data lives in a **named Docker volume** (`sso-launcher-db`), completely
independent from Keycloak's database. Everything below operates on the Mosaic database only.

## What to back up

| Data | Location | Notes |
|------|----------|-------|
| Application catalog | `applications`, `categories` tables | Core launcher config |
| User preferences | `preferences` table | Favorites / recents / layout (per `sub`) |
| Schema history | `schema_migrations` table | Migration bookkeeping (recreated automatically) |

There is **no need to back up the Mosaic application code** — it is rebuilt from the repository.
Back up the database (a `pg_dump` of the `sso_launcher` database).

## Backup

Run `pg_dump` against the running `db` container. Use the **superuser** (not the app user) so the
dump is complete and restorable regardless of the app user's least-privilege grants.

```bash
# One-off logical backup (custom format, compressed)
docker compose exec -T db pg_dump -U sso_launcher_admin -Fc sso_launcher > sso_launcher-$(date +%Y%m%d-%H%M%S).dump
```

> Replace `sso_launcher_admin` / `sso_launcher` if you overrode `POSTGRES_USER` / `DB_NAME`.

Plain-SQL alternative (human-readable):

```bash
docker compose exec -T db pg_dump -U sso_launcher_admin -Fp sso_launcher > sso_launcher.sql
```

### Scheduled backups

Dokploy has a built-in **Backups** feature for each application (Postgres backup schedules).
Point it at the `db` service and the `sso_launcher` database, and store archives off-host
(S3-compatible or filesystem). Alternatively, schedule a cron on the host:

```cron
0 2 * * * cd /path/to/mosaic && docker compose exec -T db pg_dump -U sso_launcher_admin -Fc sso_launcher | gzip > /backups/sso_launcher-$(date +\%F).dump.gz
```

## Restore

Restoring is **destructive to the current `sso_launcher` data** — it replaces existing rows.
Only do this to recover from data loss or to move to a new host.

```bash
# 1. Restore into the running database
docker compose exec -T db pg_restore -U sso_launcher_admin --clean --if-exists -d sso_launcher < sso_launcher-20261231-020000.dump

# 2. (Recommended) after a restore, recreate the app user's ownership/grants if needed
docker compose exec -T db psql -U sso_launcher_admin -d sso_launcher -c \
  "GRANT USAGE, CREATE ON SCHEMA public TO sso_launcher_user;"
```

For a **fresh empty database** (no `--clean` needed):

```bash
docker compose exec -T db psql -U sso_launcher_admin -d sso_launcher < sso_launcher.sql
```

### Restore to a brand-new host

1. `cp .env.example .env` and set all values (use the **same** `DB_PASSWORD` or update it).
2. `docker compose up -d db` and wait for it to become healthy.
3. Restore the dump (commands above).
4. `docker compose up -d --build` to start the API + frontend.

## Volume (persistence)

The named volume `sso-launcher-db` holds `/var/lib/postgresql/data`. It survives container
recreations and stack restarts. To inspect or move it:

```bash
docker volume ls | grep sso-launcher
docker volume inspect sso-launcher-db
```

> **Never delete `sso-launcher-db`** unless you intend to wipe the catalog. Deleting the volume
> destroys the database files.

## Database migrations

Migrations are applied **automatically and idempotently** when the API starts: the runner reads
`backend/migrations/*.sql` in lexicographic order and applies each unapplied file inside a
transaction, recording it in `schema_migrations`.

- **No destructive migrations** — every statement uses `CREATE TABLE IF NOT EXISTS` /
  `ADD COLUMN IF NOT EXISTS` semantics.
- To add a schema change, add a new `NNN_description.sql` file; the next deploy applies it
  automatically. Do **not** edit an already-applied migration file.

```bash
# See which migrations have been applied
docker compose exec -T db psql -U sso_launcher_admin -d sso_launcher -c "SELECT * FROM schema_migrations ORDER BY version;"
```

### Rollback

There is no automatic rollback. Because migrations are additive and non-destructive, a bad change
is fixed by writing a **new** corrective migration (or restoring from backup), not by editing history.

## Verification

After a restore, confirm the API is ready and the catalog is intact:

```bash
curl -fsS http://localhost:8080/ready      # → {"status":"ready","storage":"postgres"}
docker compose exec -T db psql -U sso_launcher_admin -d sso_launcher -c "SELECT count(*) FROM applications;"
```
