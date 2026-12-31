import { useState } from 'react'
import { GripVertical, Plus, Save, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCategories, useSaveCategories } from '@/hooks/useCatalog'
import type { Category } from '@/types'
import { toast } from 'sonner'

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function AdminCategories() {
  const { data: categories = [], isLoading } = useCategories()
  const save = useSaveCategories()
  const [draft, setDraft] = useState<Category[]>(categories)
  const [seededFrom, setSeededFrom] = useState(categories)
  const [newName, setNewName] = useState('')
  if (seededFrom !== categories) { setSeededFrom(categories); setDraft(categories) }

  const dirty = JSON.stringify(draft) !== JSON.stringify(categories)
  const update = (id: string, patch: Partial<Category>) => setDraft((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const add = () => {
    const name = newName.trim()
    if (!name) return
    const id = slugify(name)
    if (draft.some((c) => c.id === id)) { toast.error('A category with that name already exists'); return }
    setDraft((list) => [...list, { id, name, description: '', color: '#0073AA', displayOrder: (list.at(-1)?.displayOrder ?? 0) + 1 }])
    setNewName('')
  }

  const remove = (id: string) => setDraft((list) => list.filter((c) => c.id !== id))

  const move = (index: number, dir: -1 | 1) => {
    const next = [...draft]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setDraft(next.map((c, i) => ({ ...c, displayOrder: i + 1 })))
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Categories group applications in the dashboard and catalog. Order controls display sequence."
        actions={<Button onClick={() => save.mutate(draft)} disabled={!dirty || save.isPending}><Save /> {save.isPending ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}</Button>}
      />

      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New category name" onKeyDown={(e) => e.key === 'Enter' && add()} className="sm:max-w-xs" aria-label="New category name" />
        <Button variant="secondary" onClick={add}><Plus /> Add category</Button>
      </div>

      <div className="space-y-2">
        {isLoading && <p className="text-sm text-slate-500">Loading…</p>}
        {draft.map((c, index) => (
          <div key={c.id} className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-[auto_1fr_1.5fr_auto_auto] sm:items-center dark:bg-slate-900">
            <div className="flex items-center gap-1 text-slate-400">
              <GripVertical className="size-4" />
              <div className="flex flex-col">
                <button type="button" aria-label="Move up" onClick={() => move(index, -1)} className="text-[10px] leading-none hover:text-slate-700">▲</button>
                <button type="button" aria-label="Move down" onClick={() => move(index, 1)} className="text-[10px] leading-none hover:text-slate-700">▼</button>
              </div>
            </div>
            <Input value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} aria-label="Category name" />
            <Input value={c.description} onChange={(e) => update(c.id, { description: e.target.value })} placeholder="Description" aria-label="Category description" />
            <input type="color" value={c.color} onChange={(e) => update(c.id, { color: e.target.value })} aria-label="Category color" className="h-9 w-12 cursor-pointer rounded-lg border bg-transparent" />
            <button type="button" onClick={() => remove(c.id)} aria-label={`Remove ${c.name}`} className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 className="size-4" /></button>
          </div>
        ))}
        {!isLoading && draft.length === 0 && <p className="text-sm text-slate-500">No categories yet.</p>}
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Removing a category does not delete its applications — they remain in the catalog but will be labelled “Uncategorized” until reassigned.
      </p>
    </div>
  )
}
