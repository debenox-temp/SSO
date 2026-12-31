# Mosaic

Mosaic is a production-oriented, Okta-inspired **enterprise application launcher** built as a standalone React SPA, integrated with an existing Keycloak installation for Identity & Access Management and Single Sign-On (SSO).

> **Brand**: primary `#0073AA`, dark `#191E23`, light `#F0F0F1`, white `#FFFFFF`, accent `#00A0D2` — clean sans-serif (Inter).

## Features

- **Keycloak SSO** — OpenID Connect, Authorization Code + PKCE S256, official `keycloak-js` adapter, in-memory tokens only (never in web storage).
- **Application launcher** — searchable grid, favorites, recently used, category browsing, light/dark theme, list/grid layouts.
- **Application catalog** — two types (Type A = SSO via Keycloak; Type B = external link), visibility rules (roles/groups), tags, ordering.
- **Administration** — role-gated dashboard for managing applications and categories (requires `launcher-admin` / `launcher-manager`).
- **Backend API** — lightweight Node/Express service with PostgreSQL (or a JSON-file fallback for local development) for the catalog, per-user preferences and profiles.
- **Deployable** — multi-stage Docker builds, Nginx static serving with SPA fallback, security headers, health checks, Dokploy-ready.

## Quick start

Mosaic authenticates exclusively through Keycloak (Authorization Code + PKCE). Configure the `mosaic-launcher` client first — see [`docs/KEYCLOAK_SETUP.md`](docs/KEYCLOAK_SETUP.md) — then set the `VITE_KEYCLOAK_*` variables and start both services.

```bash
# 1. Start the API (file-backed storage for local development)
cd backend
DATA_DIR=/tmp/mosaic-data npm start

# 2. Start the SPA dev server (point it at your realm)
cd frontend
VITE_KEYCLOAK_URL=https://sso.example.com VITE_KEYCLOAK_REALM=my-realm npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`). You will be redirected to Keycloak to sign in and returned to the dashboard.

For a full production-style stack (frontend + api + dedicated PostgreSQL), use `docker compose up` — see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Project layout

```
frontend/           React SPA (Vite + TypeScript + Tailwind + TanStack Query + Zustand)
backend/            Express API (JWT validation via Keycloak JWKS, Zod validation, Postgres/file store)
backend/migrations/ Idempotent SQL migrations (applied automatically on API startup)
shared/             Shared seed catalog (single source of truth)
db/init/            Postgres init script (creates the least-privilege app user)
docs/               ARCHITECTURE, SECURITY, DEPLOYMENT, KEYCLOAK_SETUP, BACKUP_RESTORE
Dockerfile          Multi-stage build (frontend: nginx, api: node)
docker-compose.yml  Production stack (frontend + api + dedicated Postgres, private network)
```

## Scripts

| Location  | Command               | Purpose                              |
|-----------|-----------------------|--------------------------------------|
| `frontend`| `npm run dev`         | Vite dev server                      |
| `frontend`| `npm run build`       | Type-check + production build        |
| `frontend`| `npm run lint`        | ESLint                               |
| `frontend`| `npm test`            | Vitest unit/component tests          |
| `backend` | `npm start`           | Run the API                          |
| `backend` | `npm test`            | Node test runner (integration tests) |

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design and data flow
- [`docs/SECURITY.md`](docs/SECURITY.md) — security model and remaining risks
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Docker + Dokploy deployment
- [`docs/KEYCLOAK_SETUP.md`](docs/KEYCLOAK_SETUP.md) — exact Keycloak client configuration
- [`docs/BACKUP_RESTORE.md`](docs/BACKUP_RESTORE.md) — Postgres backup, restore and migrations
