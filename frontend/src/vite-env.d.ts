/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string
  readonly VITE_APP_URL?: string
  readonly VITE_API_URL?: string
  readonly VITE_AUTH_MODE?: 'preview' | 'keycloak'
  readonly VITE_KEYCLOAK_URL?: string
  readonly VITE_KEYCLOAK_REALM?: string
  readonly VITE_KEYCLOAK_CLIENT_ID?: string
  readonly VITE_ROLE_ADMIN?: string
  readonly VITE_ROLE_MANAGER?: string
  readonly VITE_ROLE_USER?: string
}
