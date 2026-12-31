import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from './AuthContext'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'

export function FullScreenLoader({ label = 'Signing you in…' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas dark:bg-ink">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-600 shadow-lg">
        <span className="grid grid-cols-2 gap-1">
          <span className="size-2 rounded-[2px] bg-white" />
          <span className="size-2 rounded-[2px] bg-brand-200" />
          <span className="size-2 rounded-[2px] bg-brand-200" />
          <span className="size-2 rounded-[2px] bg-white" />
        </span>
      </span>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  )
}

export function RequireAuth() {
  const { status, error } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullScreenLoader />
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <EmptyState icon={ShieldAlert} title="Authentication is not configured" description={error ?? 'The identity provider configuration is missing or invalid.'} action={<Link to="/login"><Button variant="secondary">Back to sign in</Button></Link>} />
        </div>
      </div>
    )
  }
  return <Outlet />
}

export function RequireRole({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user } = useAuth()
  const allowed = adminOnly ? user?.isAdmin : user?.isManager
  if (!allowed) {
    return <EmptyState icon={ShieldAlert} title="Access denied" description={adminOnly ? 'This area requires the launcher-admin role.' : 'This area requires the launcher-manager or launcher-admin role.'} />
  }
  return <Outlet />
}
