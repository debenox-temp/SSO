import { ArrowUpDown, LayoutGrid, Rows3, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { SortKey } from '@/lib/catalog'
import { usePreferences } from '@/store/preferences'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'
interface CatalogToolbarProps { query: string; onQuery: (v: string) => void; categories: Category[]; category: string | null; onCategory: (id: string | null) => void; sort: SortKey; onSort: (s: SortKey) => void; total: number }
const sortLabels: Record<SortKey, string> = { order: 'Default order', name: 'Name (A–Z)', recent: 'Recently updated', category: 'Category' }
export function CatalogToolbar({ query, onQuery, categories, category, onCategory, sort, onSort, total }: CatalogToolbarProps) {
  const layout = usePreferences((s) => s.layout)
  const setLayout = usePreferences((s) => s.setLayout)
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Filter by name, description, tag…" aria-label="Filter applications" className="pr-9" />
          {query && <button type="button" onClick={() => onQuery('')} aria-label="Clear filter" className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"><X className="size-4" /></button>}
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="sort">Sort applications</label>
          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <select id="sort" value={sort} onChange={(e) => onSort(e.target.value as SortKey)} className="h-9 cursor-pointer appearance-none rounded-lg border bg-white pr-8 pl-9 text-sm shadow-sm dark:bg-slate-950/50">
              {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="flex overflow-hidden rounded-lg border bg-white shadow-sm dark:bg-slate-950/50" role="group" aria-label="Layout">
            <button type="button" onClick={() => setLayout('grid')} aria-pressed={layout === 'grid'} aria-label="Grid view" className={cn('grid size-9 place-items-center', layout === 'grid' ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800')}><LayoutGrid className="size-4" /></button>
            <button type="button" onClick={() => setLayout('list')} aria-pressed={layout === 'list'} aria-label="List view" className={cn('grid size-9 place-items-center', layout === 'list' ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800')}><Rows3 className="size-4" /></button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onCategory(null)} className={cn('rounded-full px-3 py-1.5 text-xs font-medium transition-colors', category === null ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800')}>
          All <span className="ml-1 opacity-70">{total}</span>
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" onClick={() => onCategory(c.id)} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors', category === c.id ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800')}>
            <span className="size-1.5 rounded-full" style={{ backgroundColor: c.color }} />{c.name}
          </button>
        ))}
      </div>
    </div>
  )
}
