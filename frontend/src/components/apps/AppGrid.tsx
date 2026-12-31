import type { ReactNode } from 'react'
import type { Application } from '@/types'
import { AppCard } from './AppCard'
interface AppGridProps { apps: Application[]; compact?: boolean; columns?: 'wide' | 'normal'; trailing?: ReactNode }
export function AppGrid({ apps, compact, columns = 'normal', trailing }: AppGridProps) {
  return (
    <div className={columns === 'wide' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}>
      {apps.map((app) => <AppCard key={app.id} app={app} compact={compact} />)}
      {trailing}
    </div>
  )
}
export function AppGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex aspect-square animate-pulse flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border bg-white p-5 dark:bg-slate-900">
          <div className="size-16 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-3/5 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  )
}
