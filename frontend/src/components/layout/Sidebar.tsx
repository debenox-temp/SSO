import { NavLink } from 'react-router-dom'
import { Clock, FolderKanban, Grid2x2, Home, LayoutGrid, Settings, Shield, Star, X } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'
const mainNav = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/applications', label: 'My Applications', icon: Grid2x2 },
  { to: '/catalog', label: 'Application Catalog', icon: LayoutGrid },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/recent', label: 'Recently Used', icon: Clock },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
]
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:bg-slate-900', open ? 'translate-x-0' : '-translate-x-full')} aria-label="Primary navigation">
        <div className="flex h-16 items-center justify-between px-5">
          <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <span className="grid size-9 place-items-center rounded-xl bg-brand-600 shadow-sm">
              <span className="grid grid-cols-2 gap-0.5">
                <span className="size-1.5 rounded-[2px] bg-white" /><span className="size-1.5 rounded-[2px] bg-brand-200" />
                <span className="size-1.5 rounded-[2px] bg-brand-200" /><span className="size-1.5 rounded-[2px] bg-white" />
              </span>
            </span>
            <span className="text-lg font-semibold tracking-tight">{config.appName}</span>
          </NavLink>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="Close navigation"><X className="size-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          <p className="px-3 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Workspace</p>
          {mainNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white')}>
              <Icon className="size-4.5" />{label}
            </NavLink>
          ))}
          {user?.isManager && (
            <>
              <p className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Manage</p>
              <NavLink to="/admin" onClick={onClose} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white')}>
                <Shield className="size-4.5" />Administration
              </NavLink>
            </>
          )}
        </nav>
        <div className="border-t p-3">
          <NavLink to="/settings" onClick={onClose} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white')}>
            <Settings className="size-4.5" />Settings
          </NavLink>
        </div>
      </aside>
    </>
  )
}
