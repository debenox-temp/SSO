import { Clock } from 'lucide-react'
import { AppGrid, AppGridSkeleton } from '@/components/apps/AppGrid'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { useUserApps } from '@/hooks/useUserApps'
import { relativeTime } from '@/lib/utils'
import { usePreferences } from '@/store/preferences'
export function Recent() {
  const { recentApps, isLoading, isError, error, refetch } = useUserApps()
  const recents = usePreferences((s) => s.recents)
  return (
    <div>
      <PageHeader title="Recently Used" description="The applications you launched most recently." />
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && <AppGridSkeleton count={4} />}
      {!isLoading && !isError && recentApps.length === 0 && (<EmptyState icon={Clock} title="No recent activity" description="Launch an application and it will appear here." />)}
      {!isLoading && !isError && recentApps.length > 0 && (
        <div className="space-y-6">
          <AppGrid apps={recentApps} compact />
          <ol className="rounded-[var(--radius-card)] border bg-white p-4 text-sm dark:bg-slate-900">
            <li className="pb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Launch timeline</li>
            {recents.map((r) => { const app = recentApps.find((a) => a.id === r.appId); if (!app) return null; return (<li key={r.appId} className="flex items-center justify-between border-t py-2 first:border-0"><span className="font-medium">{app.name}</span><span className="text-xs text-slate-500">{relativeTime(r.at)}</span></li>) })}
          </ol>
        </div>
      )}
    </div>
  )
}
