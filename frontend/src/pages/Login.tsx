import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { config } from '@/lib/config'
import { Button } from '@/components/ui/button'

export function Login() {
  const { status, error, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  useEffect(() => {
    if (status === 'authenticated') navigate(from, { replace: true })
  }, [status, from, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-ink">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-600 shadow-lg">
            <span className="grid grid-cols-2 gap-1">
              <span className="size-2.5 rounded-[3px] bg-white" />
              <span className="size-2.5 rounded-[3px] bg-brand-200" />
              <span className="size-2.5 rounded-[3px] bg-brand-200" />
              <span className="size-2.5 rounded-[3px] bg-white" />
            </span>
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">{config.appName}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in to access your applications.</p>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-900">
          {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</div>}
          <Button size="lg" className="w-full" onClick={login}>Sign in with Keycloak</Button>
        </div>
      </div>
    </div>
  )
}
