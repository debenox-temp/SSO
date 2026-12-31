import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, FolderKanban, Grid2x2, Star } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { AddAppTile } from '@/components/apps/AddAppTile'
import { AppGrid, AppGridSkeleton } from '@/components/apps/AppGrid'
import { ApplicationForm } from '@/components/admin/ApplicationForm'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Card } from '@/components/ui/card'
import { useUserApps } from '@/hooks/useUserApps'
function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
function SectionHeader({ title, icon: Icon, to, linkLabel }: { title: string; icon: typeof Star; to?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight"><Icon className="size-4.5 text-brand-600 dark:text-brand-400" />{title}</h2>
      {to && <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">{linkLabel ?? 'View all'} <ArrowRight className="size-3.5" /></Link>}
    </div>
  )
}
export function Dashboard() {
  const { user } = useAuth()
  const { apps, accessible, categories, favoriteApps, recentApps, isLoading, isError, error, refetch } = useUserApps()
  const [addOpen, setAddOpen] = useState(false)
  const firstName = user?.fullName.split(' ')[0] ?? 'there'
  const isManager = user?.isManager ?? false
  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm text-slate-500 dark:text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{greeting()}, {firstName}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">You have access to {accessible.length} applications, all signed in through your organization account.</p>
      </header>
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && (<section><div className="mb-4 h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /><AppGridSkeleton count={8} /></section>)}
      {!isLoading && !isError && (
        <>
          <section>
            <SectionHeader title="Applications" icon={Grid2x2} to="/applications" linkLabel="Open launcher" />
            {apps.length === 0 && !isManager ? <EmptyState icon={Grid2x2} title="No applications available" description="Your account does not have access to any applications yet. Contact your administrator." /> : <AppGrid apps={apps} trailing={isManager ? <AddAppTile onClick={() => setAddOpen(true)} /> : null} />}
          </section>
          {favoriteApps.length > 0 && (
            <section>
              <SectionHeader title="Favorites" icon={Star} to="/favorites" />
              <AppGrid apps={favoriteApps} compact />
            </section>
          )}
          {recentApps.length > 0 && (
            <section>
              <SectionHeader title="Recently used" icon={Clock} to="/recent" />
              <AppGrid apps={recentApps.slice(0, 4)} compact />
            </section>
          )}
          <section>
            <SectionHeader title="Browse by category" icon={FolderKanban} to="/categories" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((c) => ({ ...c, count: accessible.filter((a) => a.category === c.id).length })).filter((c) => c.count > 0).map((c) => (
                <Link key={c.id} to={`/applications?category=${c.id}`}><Card className="h-full p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"><span className="block size-2.5 rounded-full" style={{ backgroundColor: c.color }} /><p className="mt-3 text-sm font-medium">{c.name}</p><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{c.count} {c.count === 1 ? 'app' : 'apps'}</p></Card></Link>
              ))}
            </div>
          </section>
        </>
      )}
      <ApplicationForm open={addOpen} onClose={() => setAddOpen(false)} editing={null} categories={categories} />
    </div>
  )
}
