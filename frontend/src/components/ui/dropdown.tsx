import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
interface DropdownProps { trigger: ReactNode; children: ReactNode | ((close: () => void) => ReactNode); align?: 'left' | 'right'; className?: string; label?: string }
export function Dropdown({ trigger, children, align = 'right', className, label }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((v) => !v)} className="inline-flex cursor-pointer items-center justify-center rounded-lg">
        {trigger}
      </button>
      {open && (
        <div role="menu" className={cn('absolute z-50 mt-2 min-w-56 animate-in rounded-xl border bg-white p-1.5 shadow-lg shadow-slate-900/10 dark:bg-slate-900', align === 'right' ? 'right-0' : 'left-0', className)}>
          {typeof children === 'function' ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  )
}
export function DropdownItem({ className, onSelect, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { onSelect?: () => void }) {
  return (
    <button type="button" role="menuitem" onClick={(e) => { onSelect?.(); props.onClick?.(e) }} className={cn('flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 [&_svg]:size-4 [&_svg]:text-slate-400', className)} {...props}>
      {children}
    </button>
  )
}
export function DropdownLabel({ children }: { children: ReactNode }) {
  return <div className="px-2.5 py-1.5 text-xs font-semibold tracking-wide text-slate-400 uppercase">{children}</div>
}
export function DropdownSeparator() {
  return <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
}
