import { Plus } from 'lucide-react'
export function AddAppTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Add application"
      className="flex aspect-square flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed border-slate-300 p-5 text-slate-400 transition-colors hover:border-brand-500 hover:bg-brand-50/40 hover:text-brand-600 dark:border-slate-700 dark:hover:border-brand-500 dark:hover:bg-brand-500/5 dark:hover:text-brand-400"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 dark:bg-slate-800">
        <Plus className="size-6" />
      </span>
      <span className="text-sm font-medium">Add application</span>
    </button>
  )
}
