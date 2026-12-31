import { useState } from 'react'
import { cn } from '@/lib/utils'
export function Avatar({ src, name, className }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className={cn('inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300', className)}>
      {src && !failed ? <img src={src} alt="" className="size-full object-cover" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : name.slice(0, 1).toUpperCase()}
    </span>
  )
}
