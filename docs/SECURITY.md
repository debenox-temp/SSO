# Security

## Implemented controls

| Area | Control |
|------|---------|
| Authentication | OpenID Connect Authorization Code + PKCE **S256** (no implicit flow) via `keycloak-js` |
| Token storage | Access/refresh tokens held **in memory only** — never `localStorage`/`sessionStorage` |
| Token lifecycle | Proactive refresh (`updateToken(60)`) every 30s; expired sessions force re-auth |
| Logout | `keycloak.logout()` ends the IdP session and redirects to the configured app URL |
| Redirect URIs | Exact URIs only (no wildcards in production) via `VITE_APP_URL`; documented in Keycloak setup |
| API auth | Every `/api/*` route verifies the bearer JWT against the realm JWKS and checks audience |
| API authz | `launcher-admin`/`launcher-manager` roles validated server-side (not just hidden in the UI) |
| Input validation | Zod schemas with `.strict()` on all write endpoints; unknown fields rejected |
| Output escaping | React's default JSX escaping; no `dangerouslySetInnerHTML` anywhere |
| External links | URLs validated as `http(s)`; new-tab launches use `noopener,noreferrer` (anti tab-nabbing) |
| Security headers | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, and a strict `Content-Security-Policy` |
| CORS | `CORS_ORIGINS` allow-list; default-open in dev, **must be set in production** |
| Secrets | Client secrets never in the SPA; no Keycloak admin credentials exposed to the browser |
| Container | Non-root API runtime (`USER node`), health/readiness checks, minimal images |
| Database | Dedicated Postgres, **least-privilege app user** (no superuser for the app), private network only (no public port), pooled connections, `DB_SSL` defaults off and — if enabled — uses **verified** TLS (never `rejectUnauthorized: false`) |

## Explicitly avoided

- No implicit flow, no wildcard redirect URIs, no TLS verification disabled.
- No tokens in web storage; no persistent token storage in the browser.
- No direct use of the Keycloak Admin REST API from the browser.
- No frontend-only authorization for privileged operations.
- No creation/modification of Keycloak roles or realm configuration by Mosaic.

## Remaining risks (review before production)

1. **No CSRF for the catalog API.** The API trusts bearer tokens from any `CORS_ORIGINS` origin. This is the standard OIDC SPA model, but ensure `CORS_ORIGINS` lists only trusted origins and consider short access-token lifetimes in Keycloak.
2. **XSS would expose in-memory tokens.** The strict CSP (`script-src 'self'`, `'unsafe-inline'` only for styles) mitigates this, but any future third-party script dependency increases exposure.
3. **Keycloak token claims.** Group/role claim names depend on your realm mappers (groups claim, realm/client roles, and possibly `full group path`). Review `docs/KEYCLOAK_SETUP.md`.
4. **Postgres credentials** are supplied via `DB_PASSWORD` / `DATABASE_URL`; rotate the example password and use a secret manager (e.g. Dokploy secrets) in production. The application user is non-superuser and the database is on a private network only.
5. **No preview/mock auth.** There is no development identity or `ALLOW_PREVIEW_AUTH` escape hatch — every request is authenticated against Keycloak's JWKS. The token verifier is injectable only for automated tests (and never exposed via configuration or the network).

## Dependency checks

Run regularly and before releases:

```bash
cd frontend && npm audit
cd backend  && npm audit
```
