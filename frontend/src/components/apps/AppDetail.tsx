import { ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { launchApp, isSafeUrl } from '@/lib/catalog'
import { usePreferences } from '@/store/preferences'
import type { Application } from '@/types'
import { AppIcon } from './AppIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
export function AppDetail({ app, categoryLabel, onClose }: { app: Application; categoryLabel: string; onClose: () => void }) {
  const addRecent = usePreferences((s) => s.addRecent)
  const safe = isSafeUrl(app.url)
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <AppIcon icon={app.icon} name={app.name} size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{categoryLabel}</Badge>
            <Badge variant={app.type === 'sso' ? 'brand' : 'outline'}>{app.type === 'sso' ? 'SSO via Keycloak' : 'External link'}</Badge>
            {app.status === 'disabled' && <Badge variant="warning">Disabled</Badge>}
          </div>
          <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">{app.url}</p>
        </div>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">{app.description || 'No description provided.'}</p>
      {app.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">{app.tags.map((t) => <Badge key={t} variant="outline">#{t}</Badge>)}</div>
      )}
      {app.type === 'sso' && (
        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          Single sign-on: this application is configured as an OIDC/SAML client in the same Keycloak realm, so you will be signed in automatically when you launch it.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Close</Button>
        <Button disabled={!safe} onClick={() => { addRecent(app.id); if (!launchApp(app)) toast.error(`${app.name} has an invalid URL.`); else onClose() }}>
          Launch {app.name} <ExternalLink />
        </Button>
      </div>
    </div>
  )
}
