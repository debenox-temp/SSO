import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, FolderKanban, Layers, Plus, PowerOff, Tags } from 'lucide-react'
import { useApplications, useCategories } from '@/hooks/useCatalog'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export function AdminOverview() {
  const { data: apps = [], isLoading } = useApplications(true)
  const { data: categories = [] } = useCategories()
  const active = apps.filter((a) => a.status === 'enabled')
  const disabled = apps.filter((a) => a.status === 'disabled')
  const sso = apps.filter((a) => a.type === 'sso')
  const external = apps.filter((a) => a.type === 'external')
  const recent = [...apps].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)

  const stats = [
    { label: 'Total applications', value: apps.length, icon: Layers, tone: 'text-brand-600 bg-brand-50 dark:bg-brand-500/10' },
    { label: 'Active applications', value: active.length, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Disabled applications', value: disabled.length, icon: PowerOff, tone: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Categories', value: categories.length, icon: FolderKanban, tone: 'text-sky-600 bg-sky-50 dark:bg-sky-500/10' },
  ]

  return (
    <div>
      <PageHeader
        title="Administration"
        description="Manage the Mosaic application catalog, categories and visibility rules."
        actions={
          <Link to="/admin/applications" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-700">
            <Plus className="size-4" /> Manage applications
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className={`grid size-10 place-items-center rounded-xl ${s.tone}`}><s.icon className="size-5" /></span>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{isLoading ? '—' : s.value}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recently added applications</CardTitle></CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {recent.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{a.name}</p>
                    <p className="truncate text-xs text-slate-500">{a.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.type === 'sso' ? 'brand' : 'outline'}>{a.type === 'sso' ? 'SSO' : 'External'}</Badge>
                    <span className="hidden w-24 text-right text-xs text-slate-500 sm:block">{formatDate(a.createdAt)}</span>
                  </div>
                </li>
              ))}
              {!isLoading && recent.length === 0 && <li className="px-5 py-8 text-center text-sm text-slate-500">No applications yet.</li>}
            </ul>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Application types</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><Badge variant="brand">Type A</Badge> SSO (OIDC / SAML)</span><span className="font-semibold">{sso.length}</span></div>
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><Badge variant="outline">Type B</Badge> External links</span><span className="font-semibold">{external.length}</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Quick links</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Link to="/admin/applications" className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"><span className="flex items-center gap-2"><Layers className="size-4 text-slate-400" /> Applications</span><ArrowRight className="size-4 text-slate-400" /></Link>
              <Link to="/admin/categories" className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"><span className="flex items-center gap-2"><Tags className="size-4 text-slate-400" /> Categories</span><ArrowRight className="size-4 text-slate-400" /></Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
