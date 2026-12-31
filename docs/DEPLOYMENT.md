# Deployment (Docker + Dokploy)

Mosaic is a standalone stack with **completely independent infrastructure from Keycloak**:

- `frontend` — Nginx serving the SPA (SPA fallback, security headers, `/healthz`) and proxying `/api`.
- `api` — Node/Express API (JWT verification, RBAC, Postgres store).
- `db` — dedicated PostgreSQL (`sso_launcher`) on a **private network**, with a least-privilege
  application user and a named volume.

Keycloak (and its own database) are **not** part of this stack and are never touched.

## Architecture of the stack

```
Browser ──HTTPS──▶ Traefik/Dokploy ──▶ frontend (nginx :8080)
                                          └── /api ──▶ api :8080 ──▶ db :5432 (private network only)
```

The `db` service has **no public domain and no public port mapping** — it is reachable only by the
`api` container over the private `sso-launcher` network.

## Required secrets

Two secrets are mandatory (set them in Dokploy secrets or a `.env` file — never commit them):

| Variable | Purpose |
|----------|---------|
| `POSTGRES_PASSWORD` | Postgres **superuser** (internal/admin only — the app never uses it) |
| `DB_PASSWORD` | The **least-privilege application user** password (used by the API) |

Generate strong values (e.g. `openssl rand -base64 32`). The app user (`sso_launcher_user`) is
created automatically on first database initialization by `db/init/01-create-app-user.sh` and is
granted only `CONNECT`, `USAGE`, and `CREATE` on the `sso_launcher` database — never superuser.

## Local Compose (sanity check)

```bash
cp .env.example .env
# edit .env (secrets + Keycloak + URLs)
docker compose up --build -d
docker compose ps          # wait for all services to be healthy
curl -fsS localhost:8080/healthz   # needs the frontend port published (see note below)
```

> The production compose does **not** publish the frontend port (Dokploy/Traefik routes it). For a
> quick local check, temporarily uncomment the `ports:` mapping under the `frontend` service, or run
> `docker compose run --service-ports frontend`.

## Dokploy — step by step

### 1. Create a Compose application

In Dokploy, create a new **Compose** application (not a plain Dockerfile app) so it manages the
`db` + `api` + `frontend` services together:

1. **Applications → Create → Compose**.
2. Connect the GitHub repository containing this project.
3. Set the compose file path to `docker-compose.yml`.

### 2. Configure environment variables

Under the application's **Environment** settings, set every variable from `.env.example`:

**Secrets (required):**
- `POSTGRES_PASSWORD`, `DB_PASSWORD`

**Postgres (optional overrides):**
- `DB_NAME=sso_launcher`, `DB_USER=sso_launcher_user`, `POSTGRES_USER=sso_launcher_admin`
- `DB_POOL_MAX`, `DB_IDLE_TIMEOUT_MS`, `DB_CONNECTION_TIMEOUT_MS` (optional)

**Keycloak / app (required):**
- `KEYCLOAK_URL=https://sso.example.com`
- `KEYCLOAK_REALM=my-realm`
- `KEYCLOAK_CLIENT_ID=mosaic-launcher`
- `CORS_ORIGINS=https://launcher.example.com`
- `VITE_APP_URL=https://launcher.example.com`
- `VITE_API_URL=/api`
- `VITE_AUTH_MODE=keycloak`
- `VITE_KEYCLOAK_URL=https://sso.example.com`
- `VITE_KEYCLOAK_REALM=my-realm`
- `VITE_KEYCLOAK_CLIENT_ID=mosaic-launcher`
- `MOSAIC_KEYCLOAK_URL=https://sso.example.com`

### 3. Domain + HTTPS + routing

1. Attach the domain (e.g. `launcher.example.com`) to the **`frontend`** service, target port **8080**.
2. Enable HTTPS (Dokploy/Traefik handles the certificate).
3. Give the **`api`** service **no public domain** — it is reached via the frontend's `/api` proxy
   on the same origin. (Optionally expose `api` on an internal-only name if you prefer
   `VITE_API_URL=https://api.example.com` and an explicit CORS origin.)
4. Give the **`db`** service **no domain and no port** — it stays on the private network only.

### 4. Keycloak redirect URIs

In your Keycloak `mosaic-launcher` client, add (see `KEYCLOAK_SETUP.md`):

- **Valid redirect URIs:** `https://launcher.example.com/*`
- **Web origins:** `https://launcher.example.com`
- **Valid post logout redirect URIs:** `https://launcher.example.com`

`VITE_APP_URL` must match the public HTTPS origin exactly.

### 5. Deploy & verify

1. Click **Deploy**. The build runs `tsc` + `vite build` and the API image installs only production
   dependencies.
2. Check health:
   - Frontend: `https://launcher.example.com/healthz` → `{"status":"ok"}`
   - API readiness (run on the host, against the internal container):
     `docker compose exec api wget -qO- http://127.0.0.1:8080/ready` → `{"status":"ready","storage":"postgres"}`
   - Dokploy's service status also reflects the container `HEALTHCHECK` (which uses `/ready`).
3. Open the app → you are redirected to Keycloak → returned to the dashboard.
4. Refresh a deep route (e.g. `/admin`) to confirm SPA fallback routing.
5. Confirm the `db` service is not reachable from the internet.

## Health checks

| Service | Endpoint | Meaning |
|---------|----------|---------|
| frontend | `GET /healthz` | Liveness (nginx serving the SPA) |
| api | `GET /health` | Liveness (process up) |
| api | `GET /ready` | Readiness (verifies `SELECT 1` against Postgres; 503 until ready) |
| db | `pg_isready` | Postgres accepts connections |

The API container's Docker `HEALTHCHECK` uses `/ready`, so it is only marked healthy once the
database is reachable and migrations have run.

## Ports

- `frontend` — nginx on `8080` (internal; exposed via `expose`).
- `api` — Node on `8080` (internal).
- `db` — Postgres on `5432` (internal only, never published).

## Environment & configuration

- `.env.example` documents every variable with placeholders. The frontend's `VITE_*` values are
  baked in at **build time** (build args); the API's values are **runtime** environment variables.
- The API builds its connection string from `DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD`
  (or accepts a single `DATABASE_URL`). It always connects to `db:5432` over the Docker network —
  **never `localhost`**.

## Backups, restore & migrations

See [`BACKUP_RESTORE.md`](BACKUP_RESTORE.md) for `pg_dump`/`pg_restore` commands, the named volume,
and the migration procedure. Migrations run automatically and idempotently on API startup.
