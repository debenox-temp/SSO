# Architecture

## Overview

```
                        ┌─────────────────────┐
                        │       Keycloak      │  (existing, unchanged)
                        │  Identity Provider  │
                        └─────────┬───────────┘
                                  │ OIDC Auth Code + PKCE S256
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                        Browser (user)                        │
   │   React SPA (Vite + TS)  ◄─── nginx (static + SPA fallback)  │
   │   keycloak-js adapter (in-memory tokens)                     │
   └───────────────────────────────┬──────────────────────────────┘
                                   │ REST (Authorization: Bearer JWT)
                                   ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                    Mosaic API (Express)                       │
   │  JWKS token verification · RBAC · Zod validation             │
   │  Application catalog + categories + preferences               │
   └───────────────────────────────┬──────────────────────────────┘
                                   │
                          ┌────────▼────────┐
                          │   PostgreSQL    │  (or JSON file in dev/preview)
                          └─────────────────┘
```

Keycloak remains the **authoritative identity provider**. Mosaic is an OIDC *client* and never stores credentials or becomes a password system.

## Frontend

- **React 19 + TypeScript**, bundled by **Vite**, styled with **Tailwind CSS v4**.
- **React Router** for routing; protected routes gate the app shell.
- **TanStack Query** for server state (catalog, categories, preferences).
- **Zustand** for local UI state (theme, favorites/recents cache) with persistence.
- **sonner** for toasts, **lucide-react** for icons (explicit allow-list for tree-shaking).

### Authentication flow

1. `AuthProvider` initializes `keycloak-js` with `onLoad: 'login-required'`, `flow: 'standard'`, `pkceMethod: 'S256'`.
2. Unauthenticated users are redirected to Keycloak; on return the adapter holds the code exchange + tokens **in memory only**.
3. A 30s interval calls `keycloak.updateToken(60)` to keep the access token fresh; on failure the user is signed out.
4. `extractProfile` maps `sub`, `preferred_username`, `name`, `email`, `picture`, `groups`, `realm_access.roles` and `resource_access.*.roles` into a typed `UserProfile`.
5. Role checks (`launcher-admin`, `launcher-manager`) are computed from realm + client roles and drive navigation visibility and `RequireRole`.

### Preview mode

When `VITE_AUTH_MODE=preview` (or no `VITE_KEYCLOAK_URL` in dev), a **mock identity** is used with three personas (admin / manager / user). This is clearly labelled in the UI and is **not available in production** — the API refuses preview auth when `NODE_ENV=production`, and the frontend falls back to Keycloak whenever a `VITE_KEYCLOAK_URL` is present.

## Backend API

Express service (`backend/src`) exposing:

- `GET  /health` — liveness probe
- `GET  /ready` — readiness probe (verifies the database is reachable)
- `GET  /api/me`
- `GET  /api/applications` (`?all=true` for managers)
- `POST /api/applications` (manager+)
- `PUT  /api/applications/:id` (manager+)
- `DELETE /api/applications/:id` (admin only)
- `GET/PUT /api/categories` (read / manager+)
- `GET/PUT /api/preferences` (keyed by Keycloak `sub`)

Authorization is enforced **server-side**: the bearer token is verified against the realm JWKS (`jose`), audience checked, and `launcher-admin`/`launcher-manager` roles validated per route. The frontend only hides UI — it is never the security boundary.

### Storage

Two interchangeable stores implement the same interface:

- **PostgresStore** (`DATABASE_URL` / `DB_*` set) — production. Connects as a **least-privilege,
  non-superuser** database user with a pooled connection (`pg.Pool`, bounded by `DB_POOL_MAX`).
  Schema is applied by an idempotent migration runner (`backend/migrations/*.sql`, tracked in
  `schema_migrations`), and seed data is inserted only when the catalog is empty.
- **FileStore** (JSON on disk) — zero-config local development / preview.

Production startup **refuses to run** without a database URL, `KEYCLOAK_URL`, `KEYCLOAK_REALM`,
and `CORS_ORIGINS`.

## Data model

- **Application** — id, name, description, url, icon, category, tags, type (`sso` | `external`), visibility (`everyone` | `restricted`), status, favoriteEligible, displayOrder, requiredRealmRoles, requiredClientRoles, requiredGroups, launchBehavior, timestamps.
- **Category** — id, name, description, color, displayOrder.
- **Preferences** — favorites[], recents[{appId, at}], layout (keyed by `sub`).

## Deployment

Multi-stage `Dockerfile` produces two images: `frontend` (nginx serving the SPA with SPA fallback + security headers + `/healthz`) and `api` (Node runtime). See [`DEPLOYMENT.md`](DEPLOYMENT.md).
