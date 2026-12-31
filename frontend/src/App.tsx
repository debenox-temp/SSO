import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/auth/AuthContext'
import { RequireAuth, RequireRole } from '@/auth/ProtectedRoute'
import { AppShell } from '@/components/layout/AppShell'
import { api, setTokenGetter } from '@/lib/api'
import { usePreferences } from '@/store/preferences'
import { useProfile } from '@/store/profile'
import { applyTheme, useTheme } from '@/store/theme'
import { Dashboard } from '@/pages/Dashboard'
import { Applications } from '@/pages/Applications'
import { Catalog } from '@/pages/Catalog'
import { Favorites } from '@/pages/Favorites'
import { Recent } from '@/pages/Recent'
import { Categories } from '@/pages/Categories'
import { Settings } from '@/pages/Settings'
import { Login } from '@/pages/Login'
import { NotFound } from '@/pages/NotFound'
import { AdminOverview } from '@/pages/admin/AdminOverview'
import { AdminApplications } from '@/pages/admin/AdminApplications'
import { AdminCategories } from '@/pages/admin/AdminCategories'
function RuntimeEffects() {
  const { token, user, status } = useAuth()
  const theme = useTheme((s) => s.theme)
  const loadProfile = useProfile((s) => s.load)
  const resetProfile = useProfile((s) => s.reset)
  const hydrated = useRef(false)
  useEffect(() => { setTokenGetter(() => token) }, [token])
  useEffect(() => {
    if (status === 'authenticated' && user?.id) { void loadProfile() } else { resetProfile() }
  }, [status, user?.id, loadProfile, resetProfile])
  useEffect(() => {
    applyTheme(theme)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme(useTheme.getState().theme)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])
  const prefsQuery = useQuery({ queryKey: ['preferences', user?.id], queryFn: () => api.getPreferences(), enabled: status === 'authenticated' && Boolean(user?.id), staleTime: Infinity })
  useEffect(() => {
    if (!prefsQuery.data || hydrated.current) return
    hydrated.current = true
    usePreferences.setState({ favorites: prefsQuery.data.favorites, recents: prefsQuery.data.recents, layout: prefsQuery.data.layout })
  }, [prefsQuery.data])
  useEffect(() => {
    if (status !== 'authenticated' || !user?.id) return
    const unsub = usePreferences.subscribe((state) => {
      const payload = { favorites: state.favorites, recents: state.recents, layout: state.layout }
      void api.savePreferences(payload).catch(() => { /* offline */ })
    })
    return () => unsub()
  }, [status, user?.id])
  return null
}
export default function App() {
  return (
    <>
      <RuntimeEffects />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signed-out" element={<Navigate to="/login" replace />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="applications" element={<Applications />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="recent" element={<Recent />} />
            <Route path="categories" element={<Categories />} />
            <Route path="settings" element={<Settings />} />
            <Route path="admin" element={<RequireRole />}>
              <Route index element={<AdminOverview />} />
              <Route path="applications" element={<AdminApplications />} />
              <Route path="categories" element={<AdminCategories />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
