import { AppWindow, type LucideProps } from 'lucide-react'
import { cn } from '@/lib/utils'
import { iconMap } from './iconMap'
import { brandIconMap } from './brandIcons'
const palette = [
  'from-sky-500 to-blue-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600', 'from-fuchsia-500 to-purple-600', 'from-cyan-500 to-sky-600',
  'from-lime-500 to-emerald-600', 'from-indigo-500 to-violet-600',
]
function colorFor(seed: string) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return palette[hash % palette.length]
}
function resolve(icon: string, props: LucideProps) {
  if (icon.startsWith('lucide:')) {
    const Ico = iconMap[icon.slice(7)]
    if (Ico) return <Ico {...props} aria-hidden="true" />
  }
  return <AppWindow {...props} aria-hidden="true" />
}
export function AppIcon({ icon, name, className, size = 'md' }: { icon: string; name: string; className?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const lucideBox = size === 'sm' ? 'size-9 rounded-lg [&_svg]:size-4' : size === 'lg' ? 'size-14 rounded-2xl [&_svg]:size-7' : size === 'xl' ? 'size-18 rounded-2xl [&_svg]:size-9' : 'size-11 rounded-xl [&_svg]:size-5'
  const tileBox = size === 'sm' ? 'size-9 rounded-lg' : size === 'lg' ? 'size-14 rounded-2xl' : size === 'xl' ? 'size-18 rounded-2xl' : 'size-11 rounded-xl'
  const brandSvg = size === 'sm' ? 'size-5' : size === 'lg' ? 'size-8' : size === 'xl' ? 'size-10' : 'size-6'
  if (/^(https:\/\/|data:image\/)/.test(icon)) {
    return (
      <span className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700', tileBox, className)}>
        <img src={icon} alt="" className="size-full object-contain p-1.5" referrerPolicy="no-referrer" loading="lazy" />
      </span>
    )
  }
  if (icon.startsWith('simple-icons:')) {
    const brand = brandIconMap[icon.slice('simple-icons:'.length)]
    if (brand) {
      return (
        <span className={cn('inline-flex shrink-0 items-center justify-center bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700', tileBox, className)} style={{ color: brand.hex }} title={brand.title}>
          <svg viewBox="0 0 24 24" className={brandSvg} fill="currentColor" aria-hidden="true"><path d={brand.path} /></svg>
        </span>
      )
    }
  }
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center bg-gradient-to-br text-white shadow-sm', colorFor(name), lucideBox, className)}>
      {resolve(icon, { strokeWidth: 2 })}
    </span>
  )
}
