import { Link } from 'react-router-dom'
import { AppGridSkeleton } from '@/components/apps/AppGrid'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/card'
import { useUserApps } from '@/hooks/useUserApps'
import { cn } from '@/lib/utils'
export function Categories() {
  const { accessible, categories, isLoading, isError, error, refetch } = useUserApps()
  return (
    <div>
      <PageHeader title="Categories" description="Browse the catalog by business or technical domain." />
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && <AppGridSkeleton count={9} />}
      {!isLoading && !isError && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const count = accessible.filter((a) => a.category === c.id).length
            return (
              <Link key={c.id} to={`/applications?category=${c.id}`} aria-disabled={count === 0} className={cn(count === 0 && 'pointer-events-none opacity-50')}>
                <Card className="flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <span className="grid size-10 place-items-center rounded-xl" style={{ backgroundColor: `${c.color}1a` }}><span className="size-3.5 rounded-full" style={{ backgroundColor: c.color }} /></span>
                  <h2 className="mt-4 text-base font-semibold">{c.name}</h2>
                  <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{c.description}</p>
                  <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">{count} {count === 1 ? 'application' : 'applications'}</p>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
