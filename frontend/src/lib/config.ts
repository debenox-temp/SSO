export type AuthMode = 'keycloak' | 'preview'

export interface AppConfig {
  appName: string
  appUrl: string
  apiUrl: string
  authMode: AuthMode
  keycloak: { url: string; realm: string; clientId: string }
  roles: { admin: string[]; manager: string[]; user: string[] }
}

function list(value: string | undefined, fallback: string) {
  return (value ?? fallback).split(',').map((v) => v.trim()).filter(Boolean)
}

export const config: AppConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'Mosaic',
  appUrl: (import.meta.env.VITE_APP_URL || window.location.origin).replace(/\/$/, ''),
  apiUrl: (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, ''),
  authMode:
    import.meta.env.VITE_AUTH_MODE === 'preview' || (!import.meta.env.VITE_KEYCLOAK_URL && import.meta.env.DEV)
      ? 'preview'
      : 'keycloak',
  keycloak: {
    url: (import.meta.env.VITE_KEYCLOAK_URL || '').replace(/\/$/, ''),
    realm: import.meta.env.VITE_KEYCLOAK_REALM || '',
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'mosaic-launcher',
  },
  roles: {
    admin: list(import.meta.env.VITE_ROLE_ADMIN, 'launcher-admin'),
    manager: list(import.meta.env.VITE_ROLE_MANAGER, 'launcher-manager'),
    user: list(import.meta.env.VITE_ROLE_USER, 'launcher-user'),
  },
}

export function validateConfig(): string[] {
  const errors: string[] = []
  if (config.authMode === 'keycloak') {
    if (!config.keycloak.url) errors.push('VITE_KEYCLOAK_URL is required')
    if (!config.keycloak.realm) errors.push('VITE_KEYCLOAK_REALM is required')
    if (!config.keycloak.clientId) errors.push('VITE_KEYCLOAK_CLIENT_ID is required')
    if (config.keycloak.url && !/^https:\/\//.test(config.keycloak.url) && !import.meta.env.DEV)
      errors.push('VITE_KEYCLOAK_URL must use https in production')
  }
  if (!/^https?:\/\//.test(config.appUrl)) errors.push('VITE_APP_URL must be an absolute URL')
  return errors
}
