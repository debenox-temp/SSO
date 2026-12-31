import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { ApplicationForm } from '@/components/admin/ApplicationForm'
import { AppIcon } from '@/components/apps/AppIcon'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useApplications, useCategories, useDeleteApplication, useUpdateApplication } from '@/hooks/useCatalog'
import { cn } from '@/lib/utils'
import type { Application } from '@/types'

export function AdminApplications() {
  const { user } = useAuth()
  const { data: apps = [], isLoading } = useApplications(true)
  const { data: categories = [] } = useCategories()
  const update = useUpdateApplication()
  const remove = useDeleteApplication()

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Application | null>(null)
  const [deleting, setDeleting] = useState<Application | null>(null)

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps
      .filter((a) => (categoryFilter === 'all' || a.category === categoryFilter))
      .filter((a) => (statusFilter === 'all' || a.status === statusFilter))
      .filter((a) => !q || [a.name, a.description, ...a.tags].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
  }, [apps, query, categoryFilter, statusFilter])

  const openCreate = () => { setEditing(null); setFormOpen(true) }
  const openEdit = (app: Application) => { setEditing(app); setFormOpen(true) }

  const toggleStatus = (app: Application) => {
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = app
    update.mutate({ id: app.id, input: { ...rest, status: app.status === 'enabled' ? 'disabled' : 'enabled' } })
  }

  return (
    <div>
      <PageHeader title="Applications" description="Create, edit, disable and remove catalog entries." actions={<Button onClick={openCreate}><Plus /> Add application</Button>} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applications…" className="pl-9" aria-label="Search applications" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category" className="h-9 rounded-lg border bg-white px-3 text-sm dark:bg-slate-950/50">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className="h-9 rounded-lg border bg-white px-3 text-sm dark:bg-slate-950/50">
          <option value="all">All statuses</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border bg-white dark:bg-slate-900">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b bg-slate-50/60 text-left text-xs font-medium tracking-wide text-slate-500 uppercase dark:bg-slate-800/40">
            <tr>
              <th className="px-4 py-3">Application</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">Loading…</td></tr>}
            {!isLoading && rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No applications match these filters.</td></tr>}
            {rows.map((app) => (
              <tr key={app.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <AppIcon icon={app.icon} name={app.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{app.name}</p>
                      <p className="max-w-56 truncate text-xs text-slate-500">{app.url}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{categoryName(app.category)}</td>
                <td className="px-4 py-3"><Badge variant={app.type === 'sso' ? 'brand' : 'outline'}>{app.type === 'sso' ? 'SSO' : 'External'}</Badge></td>
                <td className="px-4 py-3"><Badge variant={app.status === 'enabled' ? 'success' : 'warning'}>{app.status === 'enabled' ? 'Enabled' : 'Disabled'}</Badge></td>
                <td className="px-4 py-3">{app.visibility === 'assigned' ? <Badge variant="brand">{app.assignedUsers.length} {app.assignedUsers.length === 1 ? 'user' : 'users'}</Badge> : <Badge variant={app.visibility === 'everyone' ? 'neutral' : 'warning'}>{app.visibility === 'everyone' ? 'Everyone' : 'Restricted'}</Badge>}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button type="button" onClick={() => toggleStatus(app)} className={cn('rounded-md px-2 py-1 text-xs font-medium', app.status === 'enabled' ? 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10' : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10')}>{app.status === 'enabled' ? 'Disable' : 'Enable'}</button>
                    <button type="button" onClick={() => openEdit(app)} aria-label={`Edit ${app.name}`} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"><Pencil className="size-4" /></button>
                    <button type="button" onClick={() => setDeleting(app)} aria-label={`Delete ${app.name}`} className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ApplicationForm open={formOpen} onClose={() => setFormOpen(false)} editing={editing} categories={categories} />

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete application?"
        description={deleting ? `“${deleting.name}” will be permanently removed from the catalog. This cannot be undone.` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" disabled={remove.isPending} onClick={async () => { if (deleting) { await remove.mutateAsync(deleting.id); setDeleting(null) } }}>{remove.isPending ? 'Deleting…' : 'Delete application'}</Button>
          </>
        }
      >
        {deleting && !user?.isAdmin && <p className="text-sm text-amber-600">Only launcher administrators can delete applications. You are a catalog manager.</p>}
      </Dialog>
    </div>
  )
}
