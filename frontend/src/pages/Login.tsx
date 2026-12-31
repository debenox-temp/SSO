import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import type { PreviewPersona } from '@/auth/previewIdentity'
import { config } from '@/lib/config'
import { Button } from '@/components/ui/button'

const personas: { id: PreviewPersona; label: string; description: string }[] = [
  { id: 'admin', label: 'Administrator', description: 'Full launcher administration' },
  { id: 'manager', label: 'Manager', description: 'Application catalog management' },
  { id: 'user', label: 'User', description: 'Standard application access' },
]

export function Login() {
  const { status, error, mode, login, setPreviewPersona } = useAuth()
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

          {mode === 'keycloak' ? (
            <Button size="lg" className="w-full" onClick={login}>Sign in with Keycloak</Button>
          ) : (
            <>
              <Button size="lg" className="w-full" onClick={login}>Sign in <ArrowRight className="size-4" /></Button>
              <div className="my-5 flex items-center gap-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />Preview identity<span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="space-y-2">
                {personas.map((p) => (
                  <button key={p.id} type="button" onClick={() => setPreviewPersona(p.id)} className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800">
                    <span className="size-2 rounded-full bg-brand-500" />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{p.label}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">{p.description}</span>
                    </span>
                    <ArrowRight className="size-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {mode === 'preview' && (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400"><ShieldCheck className="size-3.5" /> Development preview — authentication is simulated.</p>
        )}
      </div>
    </div>
  )
}
