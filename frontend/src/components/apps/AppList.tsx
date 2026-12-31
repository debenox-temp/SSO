import { Star } from 'lucide-react'
import { toast } from 'sonner'
import { launchApp } from '@/lib/catalog'
import { usePreferences } from '@/store/preferences'
import type { Application } from '@/types'
import { AppIcon } from './AppIcon'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
export function AppList({ apps, label }: { apps: Application[]; label: (id: string) => string }) {
  const favorites = usePreferences((s) => s.favorites)
  const toggleFavorite = usePreferences((s) => s.toggleFavorite)
  const addRecent = usePreferences((s) => s.addRecent)
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border bg-white dark:bg-slate-900">
      <ul className="divide-y">
        {apps.map((app) => (
          <li
            key={app.id}
            role="button"
            tabIndex={0}
            onClick={() => { addRecent(app.id); if (!launchApp(app)) toast.error(`${app.name} has an invalid URL.`) }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addRecent(app.id); if (!launchApp(app)) toast.error(`${app.name} has an invalid URL.`) } }}
            aria-label={`Launch ${app.name}`}
            className="flex cursor-pointer items-center gap-3 p-3.5 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 dark:hover:bg-slate-800/50"
          >
            <AppIcon icon={app.icon} name={app.name} size="sm" />
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-sm font-medium">{app.name}</span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{app.description}</span>
            </span>
            <Badge variant="neutral" className="hidden sm:inline-flex">{label(app.category)}</Badge>
            {app.favoriteEligible && (
              <button type="button" aria-label={favorites.includes(app.id) ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={favorites.includes(app.id)} onClick={(e) => { e.stopPropagation(); toggleFavorite(app.id) }} className={cn('rounded-md p-1.5', favorites.includes(app.id) ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500 dark:text-slate-600')}>
                <Star className={cn('size-4', favorites.includes(app.id) && 'fill-current')} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
