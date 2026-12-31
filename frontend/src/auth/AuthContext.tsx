import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { config, validateConfig } from '@/lib/config'
import type { AuthUser, UserProfile } from '@/types'
import { clearInstance, currentProfile, extractProfile, getAccessToken, getKeycloak, initKeycloak, logoutKeycloak, refreshToken } from './keycloak'
import { getPreviewProfile, type PreviewPersona } from './previewIdentity'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error'

interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  error: string | null
  token: string | null
  mode: 'keycloak' | 'preview'
  previewPersona: PreviewPersona | null
  setPreviewPersona: (p: PreviewPersona) => void
  login: () => void
  logout: () => void
  refresh: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const REFRESH_INTERVAL_MS = 30_000

export function AuthProvider({ children }: { children: ReactNode }) {
  const isPreview = config.authMode === 'preview'
  const [status, setStatus] = useState<AuthStatus>(isPreview ? 'authenticated' : 'loading')
  const [profile, setProfile] = useState<UserProfile | null>(() => (isPreview ? getPreviewProfile('admin') : null))
  const [error, setError] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [previewPersona, setPreviewPersonaState] = useState<PreviewPersona>('admin')
  const refreshTimer = useRef<number | null>(null)

  const stopRefresh = useCallback(() => {
    if (refreshTimer.current !== null) { window.clearInterval(refreshTimer.current); refreshTimer.current = null }
  }, [])

  const failSession = useCallback((message: string) => {
    stopRefresh()
    setError(message)
    setStatus('unauthenticated')
    setProfile(null)
    setToken(null)
  }, [stopRefresh])

  const switchPersona = useCallback((persona: PreviewPersona) => {
    setPreviewPersonaState(persona)
    setProfile(getPreviewProfile(persona))
    setError(null)
    setStatus('authenticated')
  }, [])

  useEffect(() => {
    if (config.authMode !== 'keycloak') return
    let cancelled = false
    void (async () => {
      const configErrors = validateConfig()
      if (configErrors.length) { setError(configErrors.join(' · ')); setStatus('error'); return }
      try {
        const { authenticated, keycloak } = await initKeycloak()
        if (cancelled) return
        if (!authenticated) { setStatus('unauthenticated'); return }
        setProfile(extractProfile(keycloak.tokenParsed as never))
        setToken(getKeycloak().token ?? null)
        setStatus('authenticated')
        refreshTimer.current = window.setInterval(async () => {
          const ok = await refreshToken()
          if (ok) { setToken(getKeycloak().token ?? null); const p = currentProfile(); if (p) setProfile(p) }
          else failSession('Your session has expired. Please sign in again.')
        }, REFRESH_INTERVAL_MS)
      } catch (err: unknown) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Unable to reach the identity provider.')
        setStatus('error')
      }
    })()
    return () => { cancelled = true; stopRefresh() }
  }, [failSession, stopRefresh])

  const login = useCallback(() => {
    if (config.authMode === 'preview') { setProfile(getPreviewProfile(previewPersona)); setError(null); setStatus('authenticated'); return }
    clearInstance()
    void initKeycloak().then(({ authenticated, keycloak }) => {
      if (authenticated) { setProfile(extractProfile(keycloak.tokenParsed as never)); setToken(keycloak.token ?? null); setStatus('authenticated') }
    })
  }, [previewPersona])

  const logout = useCallback(() => {
    stopRefresh()
    setProfile(null)
    setToken(null)
    if (config.authMode === 'preview') { setStatus('unauthenticated'); return }
    logoutKeycloak()
  }, [stopRefresh])

  const refresh = useCallback(async () => {
    const ok = await refreshToken()
    if (ok) setToken(getAccessToken())
    else failSession('Your session has expired. Please sign in again.')
    return ok
  }, [failSession])

  const user = useMemo<AuthUser | null>(() => {
    if (!profile) return null
    const all = [...profile.realmRoles, ...profile.clientRoles]
    return {
      ...profile,
      isAdmin: config.roles.admin.some((r) => all.includes(r)),
      isManager: config.roles.manager.some((r) => all.includes(r)) || config.roles.admin.some((r) => all.includes(r)),
    }
  }, [profile])

  const value = useMemo<AuthContextValue>(() => ({
    status, user, error, token, mode: config.authMode, previewPersona, setPreviewPersona: switchPersona, login, logout, refresh,
  }), [status, user, error, token, previewPersona, switchPersona, login, logout, refresh])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
