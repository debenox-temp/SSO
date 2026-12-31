import { useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import { AppGrid, AppGridSkeleton } from '@/components/apps/AppGrid'
import { CatalogToolbar } from '@/components/apps/CatalogToolbar'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { useUserApps } from '@/hooks/useUserApps'
import type { SortKey } from '@/lib/catalog'
import { matchesQuery, sortApps } from '@/lib/catalog'
export function Catalog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('order')
  const filters = useMemo(() => ({ query, category, sort }), [query, category, sort])
  const { accessible, apps, categories, isLoading, isError, error, refetch } = useUserApps(filters)
  const grouped = useMemo(() => categories.map((c) => ({ category: c, apps: sortApps(accessible.filter((a) => a.category === c.id && (category === null || category === c.id) && matchesQuery(a, query, c.name)), sort) })).filter((g) => g.apps.length > 0), [categories, accessible, category, query, sort])
  return (
    <div>
      <PageHeader title="Application Catalog" description="Discover every application you are entitled to use, grouped by category." />
      <CatalogToolbar query={query} onQuery={setQuery} categories={categories} category={category} onCategory={setCategory} sort={sort} onSort={setSort} total={accessible.length} />
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && <AppGridSkeleton count={8} />}
      {!isLoading && !isError && apps.length === 0 && (<EmptyState icon={Layers} title="No matching applications" description="Adjust your search or category to discover more applications." />)}
      {!isLoading && !isError && query.trim() === '' && category === null ? (
        <div className="space-y-10">{grouped.map(({ category: c, apps: list }) => (<section key={c.id}><div className="mb-4 flex items-center gap-2.5"><span className="size-2.5 rounded-full" style={{ backgroundColor: c.color }} /><h2 className="text-base font-semibold">{c.name}</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">{list.length}</span></div><AppGrid apps={list} /></section>))}</div>
      ) : (apps.length > 0 && <AppGrid apps={apps} />)}
    </div>
  )
}
