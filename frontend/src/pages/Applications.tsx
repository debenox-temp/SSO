import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { AppGrid, AppGridSkeleton } from '@/components/apps/AppGrid'
import { AddAppTile } from '@/components/apps/AddAppTile'
import { AppList } from '@/components/apps/AppList'
import { AppDetail } from '@/components/apps/AppDetail'
import { ApplicationForm } from '@/components/admin/ApplicationForm'
import { CatalogToolbar } from '@/components/apps/CatalogToolbar'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { useUserApps } from '@/hooks/useUserApps'
import type { SortKey } from '@/lib/catalog'
import { usePreferences } from '@/store/preferences'
import { Dialog } from '@/components/ui/dialog'
import type { Application } from '@/types'
export function Applications() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = params.get('category')
  const focus = params.get('focus')
  const [sort, setSort] = useState<SortKey>('order')
  const [addOpen, setAddOpen] = useState(false)
  const layout = usePreferences((s) => s.layout)
  const { user } = useAuth()
  const filters = useMemo(() => ({ query, category, sort }), [query, category, sort])
  const { apps, accessible, categories, isLoading, isError, error, refetch } = useUserApps(filters)
  const label = (id: string) => categories.find((c) => c.id === id)?.name ?? id
  const focused: Application | null = accessible.find((a) => a.id === focus) ?? null
  const isManager = user?.isManager ?? false
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <div>
      <PageHeader title="My Applications" description={`${accessible.length} applications are available to your account.`} actions={isManager && layout === 'list' ? <Button onClick={() => setAddOpen(true)}>Add application</Button> : undefined} />
      <CatalogToolbar query={query} onQuery={(v) => setParam('q', v || null)} categories={categories} category={category} onCategory={(id) => setParam('category', id)} sort={sort} onSort={setSort} total={accessible.length} />
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && <AppGridSkeleton count={8} />}
      {!isLoading && !isError && apps.length === 0 && !isManager && (<EmptyState icon={SearchX} title="No applications match your filters" description="Try a different search term or clear the category filter to see everything you have access to." />)}
      {!isLoading && !isError && (apps.length > 0 || isManager) && (layout === 'list' ? <AppList apps={apps} label={label} /> : <AppGrid apps={apps} trailing={isManager ? <AddAppTile onClick={() => setAddOpen(true)} /> : null} />)}
      <Dialog open={Boolean(focused)} onClose={() => setParam('focus', null)} title={focused?.name ?? ''} description={focused?.description}>
        {focused && <AppDetail app={focused} categoryLabel={label(focused.category)} onClose={() => setParam('focus', null)} />}
      </Dialog>
      <ApplicationForm open={addOpen} onClose={() => setAddOpen(false)} editing={null} categories={categories} />
    </div>
  )
}
