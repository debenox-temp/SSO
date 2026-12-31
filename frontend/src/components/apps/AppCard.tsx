import { Star } from 'lucide-react'
import { toast } from 'sonner'
import { launchApp } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/store/preferences'
import type { Application } from '@/types'
import { AppIcon } from './AppIcon'
interface AppCardProps { app: Application; compact?: boolean }
export function AppCard({ app, compact = false }: AppCardProps) {
  const favorites = usePreferences((s) => s.favorites)
  const toggleFavorite = usePreferences((s) => s.toggleFavorite)
  const addRecent = usePreferences((s) => s.addRecent)
  const isFavorite = favorites.includes(app.id)
  const launch = () => {
    addRecent(app.id)
    const ok = launchApp(app)
    if (!ok) toast.error(`${app.name} has an invalid URL and cannot be launched.`)
  }
  return (
    <div className={cn('group relative flex aspect-square animate-in flex-col items-center justify-center rounded-[var(--radius-card)] border bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:bg-slate-900 dark:hover:border-slate-700', compact ? 'gap-3' : 'gap-4')}>
      {app.favoriteEligible && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); toggleFavorite(app.id) }}
          aria-label={isFavorite ? `Remove ${app.name} from favorites` : `Add ${app.name} to favorites`}
          aria-pressed={isFavorite}
          className={cn('absolute top-3 right-3 z-10 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100', isFavorite ? 'text-amber-500' : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300')}
        >
          <Star className={cn('size-4', isFavorite && 'fill-current')} />
        </button>
      )}
      <AppIcon icon={app.icon} name={app.name} size={compact ? 'md' : 'xl'} />
      <button type="button" onClick={launch} className="flex w-full items-center justify-center focus-visible:rounded-md" aria-label={`Launch ${app.name}`}>
        <span className="w-full truncate text-sm font-semibold">{app.name}</span>
      </button>
    </div>
  )
}
