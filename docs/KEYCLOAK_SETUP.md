# Keycloak Setup

This guide configures the **Mosaic launcher** as an OpenID Connect client in your existing Keycloak realm. It does **not** create or modify any Keycloak roles automatically — role names below are the proposed defaults and can be overridden with the `VITE_ROLE_*` / `ROLE_*` environment variables.

> Replace `my-realm`, `sso.example.com`, and `launcher.example.com` with your actual values.

## 1. Create the client

In the Keycloak admin console, select your realm → **Clients → Create client**.

| Field | Value |
|-------|-------|
| Client ID | `mosaic-launcher` |
| Client type | **OpenID Connect** |
| Name | Mosaic Application Launcher |
| Always display in console | optional |

Click **Next**.

## 2. Capability config (REQUIRED)

| Setting | Value |
|---------|-------|
| Client authentication | **Off** (it is a public client — no client secret) |
| Authorization | Off |
| **Standard Flow** | **On** |
| Direct access grants | Off |
| Implicit Flow | **Off** (do not use) |
| Service accounts roles | Off |

> PKCE S256 is used automatically by `keycloak-js` (`pkceMethod: 'S256'`) and is mandatory for public clients in modern Keycloak versions.

## 3. Login settings (REQUIRED)

| Setting | Value |
|---------|-------|
| Root URL | `https://launcher.example.com` |
| Home URL | `https://launcher.example.com` |
| **Valid redirect URIs** | `https://launcher.example.com/*` |
| **Valid post logout redirect URIs** | `https://launcher.example.com` |
| **Web origins** | `https://launcher.example.com` |

> Use an exact origin (no wildcard) in production. The `/*` path suffix on redirect URIs is the standard OIDC pattern for SPAs; tighten to `https://launcher.example.com/` if your deployment uses a fixed return path.

## 4. Roles (REQUIRED for the administration UI)

Mosaic maps **realm roles** (or client roles) to permissions. Create these **realm roles**:

| Role | Purpose |
|------|---------|
| `launcher-admin` | Full launcher administration (manage + delete) |
| `launcher-manager` | Catalog management (add/edit/disable) |
| `launcher-user` | Normal application access (optional default) |

Then assign them to users/groups as appropriate (e.g. via **Users → Role mapping** or **Groups**).

You can use client roles instead by scoping them to the `mosaic-launcher` client — Mosaic checks both realm and client roles.

### Custom role names

If you use different role names, set (build args for the frontend, env for the API):

```
VITE_ROLE_ADMIN=my-admin-role
VITE_ROLE_MANAGER=my-manager-role
VITE_ROLE_USER=my-user-role
ROLE_ADMIN=my-admin-role
ROLE_MANAGER=my-manager-role
```

## 4a. Create the initial super user (Samuel Akena)

The launcher has no built-in user accounts — the Keycloak realm is the only identity source. To provision the single administrative account that owns the launcher:

1. Realm → **Users → Add user** with these values:

   | Field | Value |
   |-------|-------|
   | Username | `samuel.akena` |
   | Email | `samuel.akena@debenox.com` |
   | First name | Samuel |
   | Last name | Akena |
   | Email verified | **On** |
   | Required user actions | `Update Password` |

   > Setting `Update Password` as a required action forces Samuel to choose his own password on the **first login** instead of using a temporary one you set. You may still need to set a one-time temporary password on the **Credentials** tab (mark it "Temporary") so he can complete the first login; Keycloak will then prompt him to set a permanent password.

2. **Credentials → Set password**: set a temporary password and tick **Temporary** = On.

3. **Role mapping → Assign role** → assign the `launcher-admin` realm role (the super user). Optionally also assign `launcher-manager` and `launcher-user`; `launcher-admin` already implies full access.

4. Click **Create**. Samuel will sign in at `https://launcher.example.com`, be redirected to Keycloak, set his password, and land in the launcher with full administration access.

> You can create additional users the same way; only the `launcher-admin` role grants the Administration dashboard.

## 4b. Per-user application assignment (OPTIONAL)

Mosaic supports a third visibility mode, **Specific users**, so an administrator can assign an application to a particular user's dashboard. The app is then visible only to users whose Keycloak `sub` claim (or `preferred_username`) is in the `assignedUsers` list.

To let administrators **browse and pick users** (instead of typing usernames by hand), Mosaic can call Keycloak's Admin REST API through a **server-side service account** with the least privilege possible:

1. Realm → **Clients → Create client** with Client ID `mosaic-directory`, type OpenID Connect.
2. Capability config: **Client authentication = On**, **Service accounts roles = On**, and leave all flows off (this client is never used from the browser).
3. Realm → **Clients → `realm-management` → Service account roles** → grant the `view-users` role only.
4. Set the following on the **Mosaic backend** (never in the SPA):

   ```
   KEYCLOAK_ADMIN_CLIENT_ID=mosaic-directory
   KEYCLOAK_ADMIN_CLIENT_SECRET=<the client secret>
   ```

   The `mosaic-directory` client secret must stay server-side; it is never embedded in the browser bundle.

If this client is not configured, assignment still works — administrators simply type the target user's **subject ID or username** into the "Assigned users" field.

> Authorization note: the `/api/users` endpoint is restricted to `launcher-manager` / `launcher-admin`, and the backend independently enforces the role on every request (not just the UI).

## 5. Group claim (OPTIONAL — for restricted applications)

If you use **restricted** applications that require group membership:

1. Realm → **Client scopes** → the `profile` scope (or your dedicated scope) → add a mapper of type **Group Membership**.
2. Set **Full group path** = **On** so groups appear as `/Platform/Identity` (matching the `requiredGroups` values used in the admin form).
3. Optionally add a **User Realm Role** and **User Client Role** mapper so roles are present in the access token (realm roles are usually included by default via `realm_access`).

## 6. Attributes (OPTIONAL — profile enrichment)

- **Email** and **Name** are included by default and displayed in Mosaic.
- **Picture** is shown only if a mapper emits a valid `https://` `picture` claim; otherwise Mosaic falls back to initials.

## 7. SSO for target applications (separate step)

Registering an application in the Mosaic catalog **does not** configure SSO on that application. For each Type A (SSO) application, configure its own OIDC/SAML client in Keycloak (and in the application) so it participates in the same-realm single sign-on.

## 7b. The six preconfigured SSO applications

Mosaic ships with exactly six applications, **all configured for single sign-on** through your realm. Once you sign in to Mosaic, your Keycloak SSO session is shared, so launching any of them signs you in automatically — no separate credentials.

| App | URL | Protocol | What to configure in Keycloak |
|-----|-----|----------|-------------------------------|
| Gmail | `https://mail.google.com` | **SAML** | A SAML client for Google Workspace (Keycloak as IdP); also enable SSO in the Google Admin console. |
| Google Workspace Admin | `https://admin.google.com` | **SAML** | Same Google Workspace SAML app — Admin console shares Google's SSO session. |
| Apache Superset | `https://superset.example.com` | **OIDC** | Create an OIDC client; point Superset's `OAUTH_PROVIDERS` / authlib config at your realm. |
| ERPNext | `https://erp.example.com` | **OIDC** | Create an OIDC client; configure ERPNext's Social Login (Keycloak) provider. |
| Keycloak (account) | `https://sso.example.com/realms/my-realm/account` | Native | The realm's account console — same realm session, no extra setup. |
| Keycloak Admin Console | `https://sso.example.com/admin/my-realm/console/` | Native | The realm admin console; **requires** the operator's Keycloak credentials/roles (admin console is not itself SSO-ed by default). |

> **How the SSO hand-off works:** Mosaic logs you in via the Authorization Code + PKCE flow and holds a Keycloak session cookie. When you click an app tile, the app redirects to Keycloak for its own OIDC/SAML flow, finds your existing session, and redirects straight back — so there is no second login prompt. SAML apps (Google Workspace) get a SAML assertion instead of a JWT, but the seamless experience is the same.

> **Important:** listing an app in Mosaic does **not** create its Keycloak client. Each app's client/SAML configuration must be created in Keycloak (and in the app itself) before SSO works end-to-end.

## 8. Verify

1. Open `https://launcher.example.com`.
2. You are redirected to Keycloak login, then returned to the dashboard.
3. Sign in as a user with `launcher-admin` and confirm the **Administration** section appears.
4. Sign in as a user without management roles and confirm Administration is absent and `/admin` shows "Access denied".
