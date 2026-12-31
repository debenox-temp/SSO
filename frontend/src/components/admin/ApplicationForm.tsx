import { useMemo, useState } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AppIcon } from '@/components/apps/AppIcon'
import { iconChoices, brandIconChoices } from '@/components/apps/iconChoices'
import { brandIconMap } from '@/components/apps/brandIcons'
import { cn } from '@/lib/utils'
import type { Application, ApplicationInput, Category, UserSummary } from '@/types'
import { useCreateApplication, useUpdateApplication, useUsers } from '@/hooks/useCatalog'
interface ApplicationFormProps { open: boolean; onClose: () => void; editing: Application | null; categories: Category[] }
const empty: ApplicationInput = {
  name: '', description: '', url: 'https://', icon: 'lucide:AppWindow', category: 'productivity', tags: [],
  type: 'sso', visibility: 'everyone', status: 'enabled', favoriteEligible: true, displayOrder: 100,
  requiredRealmRoles: [], requiredClientRoles: [], requiredGroups: [], assignedUsers: [], launchBehavior: 'new-tab',
}
function toInput(app: Application): ApplicationInput { const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = app; return rest }
const field = 'flex flex-col gap-1.5'
const labelCls = 'text-sm font-medium'
const helper = 'text-xs text-slate-500 dark:text-slate-400'

// Converts a pasted simpleicons.org / cdn.simpleicons.org URL into the local
// `simple-icons:<slug>` form so the app gets the crisp, brand-colored SVG.
function coerceIcon(value: string): string {
  const v = value.trim()
  const m = v.match(/simpleicons\.org\/(?:icons\/)?([a-z0-9]+)/i)
  if (m && brandIconMap[m[1].toLowerCase()]) return `simple-icons:${m[1].toLowerCase()}`
  return v
}
export function ApplicationForm({ open, onClose, editing, categories }: ApplicationFormProps) {
  return (
    <Dialog open={open} onClose={onClose} size="lg" title={editing ? `Edit ${editing.name}` : 'Add application'} description={editing ? 'Update how this application appears in the catalog.' : 'Register a new application in the Mosaic catalog.'}>
      {open && <ApplicationFormBody onClose={onClose} editing={editing} categories={categories} />}
    </Dialog>
  )
}
function ApplicationFormBody({ onClose, editing, categories }: { onClose: () => void; editing: Application | null; categories: Category[] }) {
  const initial = useMemo(() => (editing ? toInput(editing) : empty), [editing])
  const [form, setForm] = useState<ApplicationInput>(initial)
  const [id, setId] = useState(editing?.id ?? '')
  const [tagsText, setTagsText] = useState(initial.tags.join(', '))
  const [rolesText, setRolesText] = useState(initial.requiredRealmRoles.join(', '))
  const [clientRolesText, setClientRolesText] = useState(initial.requiredClientRoles.join(', '))
  const [groupsText, setGroupsText] = useState(initial.requiredGroups.join(', '))
  const [assignedText, setAssignedText] = useState(initial.assignedUsers.join(', '))
  const [error, setError] = useState<string | null>(null)
  const create = useCreateApplication()
  const update = useUpdateApplication()
  const { data: users = [] } = useUsers()
  const set = <K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const csv = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean)
  const toggleAssigned = (u: UserSummary) => {
    const current = csv(assignedText)
    const keys = [u.id, u.username]
    const has = keys.some((k) => current.includes(k))
    const next = has ? current.filter((k) => !keys.includes(k)) : [...current, u.id]
    setAssignedText(next.join(', '))
  }
  const validate = (): string | null => {
    if (!form.name.trim()) return 'Application name is required.'
    try { const u = new URL(form.url); if (!/^https?:$/.test(u.protocol)) return 'URL must start with http:// or https://.' } catch { return 'Enter a valid URL (including https://).' }
    if (!form.category) return 'Select a category.'
    if (id && !/^[a-z0-9-]+$/.test(id)) return 'ID may contain lowercase letters, numbers and hyphens only.'
    return null
  }
  const submit = async () => {
    const v = validate(); if (v) { setError(v); return }
    setError(null)
    const payload: ApplicationInput = { ...form, tags: csv(tagsText), requiredRealmRoles: csv(rolesText), requiredClientRoles: csv(clientRolesText), requiredGroups: csv(groupsText), assignedUsers: form.visibility === 'assigned' ? csv(assignedText) : [] }
    try {
      if (editing) await update.mutateAsync({ id: editing.id, input: payload })
      else await create.mutateAsync(id ? { ...payload, id: id.trim() } : payload)
      onClose()
    } catch { /* toast handled by mutation */ }
  }
  const pending = create.isPending || update.isPending
  return (
    <>
      <div className="space-y-5">
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={field}><label className={labelCls} htmlFor="name">Name *</label><Input id="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Gmail" maxLength={120} /></div>
          {!editing && <div className={field}><label className={labelCls} htmlFor="app-id">Identifier (optional)</label><Input id="app-id" value={id} onChange={(e) => setId(e.target.value.toLowerCase())} placeholder="auto-generated" /><p className={helper}>Stable slug used in URLs. Leave blank to auto-generate.</p></div>}
          <div className={cn(field, 'sm:col-span-2')}><label className={labelCls} htmlFor="url">Launch URL *</label><Input id="url" value={form.url} onChange={(e) => set('url', e.target.value)} placeholder="https://app.example.com" /><p className={helper}>Only http(s) URLs are allowed. The launcher opens this address directly.</p></div>
          <div className={cn(field, 'sm:col-span-2')}><label className={labelCls} htmlFor="description">Description</label><textarea id="description" value={form.description} onChange={(e) => set('description', e.target.value)} rows={2} maxLength={500} className="rounded-lg border bg-white px-3 py-2 text-sm shadow-sm dark:bg-slate-950/50" placeholder="Short summary shown on the card" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className={field}><label className={labelCls} htmlFor="category">Category *</label><select id="category" value={form.category} onChange={(e) => set('category', e.target.value)} className="h-9 rounded-lg border bg-white px-2 text-sm dark:bg-slate-950/50">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className={field}><label className={labelCls} htmlFor="type">Application type</label><select id="type" value={form.type} onChange={(e) => set('type', e.target.value as ApplicationInput['type'])} className="h-9 rounded-lg border bg-white px-2 text-sm dark:bg-slate-950/50"><option value="sso">Type A — SSO (OIDC / SAML via Keycloak)</option><option value="external">Type B — External (direct link)</option></select></div>
          <div className={field}><label className={labelCls} htmlFor="displayOrder">Display order</label><Input id="displayOrder" type="number" min={0} value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} /></div>
        </div>
        <div className={field}>
          <label className={labelCls}>Icon</label>
          <div className="flex items-center gap-3"><AppIcon icon={form.icon} name={form.name || 'App'} size="md" /><Input value={form.icon} onChange={(e) => set('icon', coerceIcon(e.target.value))} placeholder="simple-icons:gmail, lucide:Mail or https://…/logo.png" /></div>
          <p className={helper}>Simple Icons slug (brand logos), a Lucide icon name, or an image URL / SVG data URI (e.g. pasted from simpleicons.org).</p>
          <div className="mt-1 max-h-40 overflow-y-auto rounded-lg border p-2">
            <div className="flex flex-wrap gap-1.5">
              {brandIconChoices.map((choice) => (<button key={choice} type="button" title={choice} aria-label={`Use brand icon ${choice}`} aria-pressed={form.icon === choice} onClick={() => set('icon', choice)} className={cn('rounded-lg p-1 ring-2 transition-colors', form.icon === choice ? 'ring-brand-500' : 'ring-transparent hover:ring-slate-200 dark:hover:ring-slate-600')}><AppIcon icon={choice} name={choice} size="sm" /></button>))}
              {iconChoices.map((choice) => (<button key={choice} type="button" aria-label={`Use icon ${choice}`} aria-pressed={form.icon === choice} onClick={() => set('icon', choice)} className={cn('rounded-lg p-1 ring-1 transition-colors', form.icon === choice ? 'ring-brand-500' : 'ring-transparent hover:ring-slate-200 dark:hover:ring-slate-600')}><AppIcon icon={choice} name={choice} size="sm" /></button>))}
            </div>
          </div>
        </div>
        <div className={field}><label className={labelCls} htmlFor="tags">Tags</label><Input id="tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="comma, separated, tags" /></div>
        <fieldset className="rounded-xl border p-4">
          <legend className="px-1 text-sm font-semibold">Visibility &amp; access</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className={field}><label className={labelCls} htmlFor="visibility">Visibility</label><select id="visibility" value={form.visibility} onChange={(e) => set('visibility', e.target.value as ApplicationInput['visibility'])} className="h-9 rounded-lg border bg-white px-2 text-sm dark:bg-slate-950/50"><option value="everyone">Everyone</option><option value="restricted">Restricted (requires roles/groups)</option><option value="assigned">Specific users</option></select></div>
            <div className={field}><label className={labelCls} htmlFor="status">Status</label><select id="status" value={form.status} onChange={(e) => set('status', e.target.value as ApplicationInput['status'])} className="h-9 rounded-lg border bg-white px-2 text-sm dark:bg-slate-950/50"><option value="enabled">Enabled</option><option value="disabled">Disabled</option></select></div>
            {form.visibility === 'assigned' && (
              <div className={cn(field, 'sm:col-span-2')}>
                <label className={labelCls} htmlFor="assignedUsers">Assigned users</label>
                <Input id="assignedUsers" value={assignedText} onChange={(e) => setAssignedText(e.target.value)} placeholder="username or subject ID, comma-separated" />
                {users.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {users.map((u) => {
                      const current = csv(assignedText)
                      const selected = current.includes(u.id) || current.includes(u.username)
                      return (
                        <button key={u.id} type="button" onClick={() => toggleAssigned(u)} aria-pressed={selected} className={cn('rounded-full border px-2.5 py-1 text-xs transition-colors', selected ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200' : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300')}>
                          {u.fullName || u.username}
                        </button>
                      )
                    })}
                  </div>
                )}
                <p className={helper}>Only these users will see this app. Matches Keycloak subject ID or username.</p>
              </div>
            )}
            <div className={cn(field, 'sm:col-span-2')}><label className={labelCls} htmlFor="requiredRealmRoles">Required realm roles</label><Input id="requiredRealmRoles" value={rolesText} onChange={(e) => setRolesText(e.target.value)} placeholder="launcher-user, hr-employee" disabled={form.visibility !== 'restricted'} /><p className={helper}>Comma-separated. All listed roles must be present on the user.</p></div>
            <div className={cn(field, 'sm:col-span-2')}><label className={labelCls} htmlFor="requiredClientRoles">Required client roles</label><Input id="requiredClientRoles" value={clientRolesText} onChange={(e) => setClientRolesText(e.target.value)} placeholder="view-reports" disabled={form.visibility !== 'restricted'} /></div>
            <div className={cn(field, 'sm:col-span-2')}><label className={labelCls} htmlFor="requiredGroups">Required groups</label><Input id="requiredGroups" value={groupsText} onChange={(e) => setGroupsText(e.target.value)} placeholder="/Platform, /Engineering" disabled={form.visibility !== 'restricted'} /><p className={helper}>Group paths exactly as they appear in the <code>groups</code> claim.</p></div>
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={field}><label className={labelCls} htmlFor="launchBehavior">Launch behavior</label><select id="launchBehavior" value={form.launchBehavior} onChange={(e) => set('launchBehavior', e.target.value as ApplicationInput['launchBehavior'])} className="h-9 rounded-lg border bg-white px-2 text-sm dark:bg-slate-950/50"><option value="new-tab">Open in a new tab (noopener)</option><option value="same-tab">Open in the same tab</option></select></div>
          <label className="flex items-center gap-3 self-end rounded-lg border p-3 text-sm"><input type="checkbox" checked={form.favoriteEligible} onChange={(e) => set('favoriteEligible', e.target.checked)} className="size-4 accent-brand-600" /><span>Allow users to favorite this application</span></label>
        </div>
        {form.type === 'sso' && (<p className="rounded-lg bg-brand-50/70 p-3 text-xs text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">Registering an SSO application here only lists it in the launcher. You must separately configure the client (OIDC or SAML) in Keycloak and in the target application.</p>)}
      </div>
      <div className="-mx-5 -mb-5 mt-5 flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={submit} disabled={pending}>{pending ? 'Saving…' : editing ? 'Save changes' : 'Add application'}</Button>
      </div>
    </>
  )
}
