import { AlertTriangle, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
export function ErrorState({ title = 'Something went wrong', message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 px-6 py-12 text-center dark:border-red-500/30 dark:bg-red-500/5">
      <div className="grid size-12 place-items-center rounded-xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"><AlertTriangle className="size-6" /></div>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{message}</p>}
      {onRetry && <Button variant="secondary" className="mt-5" onClick={onRetry}><RotateCw /> Try again</Button>}
    </div>
  )
}
