import { config } from './config'
import type { Application, ApplicationInput, Category, Preferences, Profile, UserSummary } from '@/types'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

type TokenGetter = () => string | null
let getToken: TokenGetter = () => null
export function setTokenGetter(fn: TokenGetter) { getToken = fn }

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let res: Response
  try {
    res = await fetch(`${config.apiUrl}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'Unable to reach the Mosaic API. Check your connection and try again.')
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try { const body = (await res.json()) as { error?: string }; if (body.error) message = body.error } catch { /* non-JSON */ }
    throw new ApiError(res.status, message)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export const api = {
  listApplications: (all = false) => request<{ applications: Application[] }>(`/applications${all ? '?all=true' : ''}`).then((r) => r.applications),
  createApplication: (input: ApplicationInput & { id?: string }) => request<{ application: Application }>('/applications', { method: 'POST', body: JSON.stringify(input) }).then((r) => r.application),
  updateApplication: (id: string, input: ApplicationInput) => request<{ application: Application }>(`/applications/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) }).then((r) => r.application),
  deleteApplication: (id: string) => request<void>(`/applications/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listCategories: () => request<{ categories: Category[] }>('/categories').then((r) => r.categories),
  saveCategories: (categories: Category[]) => request<{ categories: Category[] }>('/categories', { method: 'PUT', body: JSON.stringify({ categories }) }).then((r) => r.categories),
  listUsers: () => request<{ users: UserSummary[] }>('/users').then((r) => r.users),
  getPreferences: () => request<{ preferences: Preferences }>('/preferences').then((r) => r.preferences),
  savePreferences: (prefs: Preferences) => request<{ preferences: Preferences }>('/preferences', { method: 'PUT', body: JSON.stringify(prefs) }).then((r) => r.preferences),
  getProfile: () => request<{ profile: Profile }>('/profile').then((r) => r.profile),
  saveProfile: (profile: Profile) => request<{ profile: Profile }>('/profile', { method: 'PUT', body: JSON.stringify(profile) }).then((r) => r.profile),
}
