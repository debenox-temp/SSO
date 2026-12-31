import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, Menu, Monitor, Moon, Search, Settings as SettingsIcon, Sun, UserRound } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { Avatar } from '@/components/ui/avatar'
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/dropdown'
import { useTheme, type Theme } from '@/store/theme'
import { cn } from '@/lib/utils'
interface TopbarProps { onOpenNav: () => void; search: string; onSearch: (v: string) => void }
const themes: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor },
]
export function Topbar({ onOpenNav, search, onSearch }: TopbarProps) {
  const { user, logout, mode, previewPersona, setPreviewPersona } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') { e.preventDefault(); inputRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white/80 px-4 backdrop-blur-md sm:px-6 dark:bg-slate-900/80">
      <button type="button" onClick={onOpenNav} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="Open navigation"><Menu className="size-5" /></button>
      <div className="relative max-w-xl flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <input ref={inputRef} type="search" value={search} onChange={(e) => { onSearch(e.target.value); if (e.target.value && !window.location.pathname.startsWith('/applications')) navigate('/applications') }} placeholder="Search applications…  (press /)" aria-label="Search applications" className="h-9.5 w-full rounded-lg border bg-slate-50 pr-3 pl-9 text-sm placeholder:text-slate-400 focus-visible:border-brand-500 focus-visible:bg-white dark:bg-slate-950/50 dark:focus-visible:bg-slate-950" />
      </div>
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        {mode === 'preview' && (
          <span className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200 sm:inline-flex dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">Preview identity</span>
        )}
        <Dropdown label="Notifications" trigger={<span className="relative grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Bell className="size-4.5" /><span className="absolute top-2 right-2.5 size-1.5 rounded-full bg-brand-500" /></span>}>
          {(close) => (
            <div className="w-72 p-2">
              <p className="px-1 pb-2 text-sm font-semibold">Notifications</p>
              <p className="px-1 pb-1 text-xs text-slate-500 dark:text-slate-400">Mosaic doesn’t have a notification feed connected yet. Announcements from administrators will appear here.</p>
              <DropdownItem onSelect={close} onClick={() => navigate('/settings')}><SettingsIcon /> Notification settings</DropdownItem>
            </div>
          )}
        </Dropdown>
        <Dropdown label="Theme" trigger={<span className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Sun className="size-4.5 dark:hidden" /><Moon className="hidden size-4.5 dark:block" /></span>}>
          {(close) => (
            <>
              <DropdownLabel>Appearance</DropdownLabel>
              {themes.map(({ value, label, icon: Icon }) => (
                <DropdownItem key={value} onSelect={() => { setTheme(value); close() }}><Icon /><span className="flex-1">{label}</span>{theme === value && <span className="size-1.5 rounded-full bg-brand-500" />}</DropdownItem>
              ))}
            </>
          )}
        </Dropdown>
        <Dropdown label="Account menu" trigger={<span className="flex items-center gap-2 rounded-lg py-1 pr-2 pl-1 hover:bg-slate-100 dark:hover:bg-slate-800"><Avatar src={user?.picture} name={user?.fullName ?? '?'} /><span className="hidden min-w-0 text-left sm:block"><span className="block max-w-36 truncate text-sm leading-tight font-medium">{user?.fullName}</span><span className="block max-w-36 truncate text-xs leading-tight text-slate-500">{user?.email ?? user?.username}</span></span><ChevronDown className="hidden size-4 text-slate-400 sm:block" /></span>} className="w-64">
          {(close) => (
            <>
              <div className="px-2.5 py-2"><p className="truncate text-sm font-medium">{user?.fullName}</p><p className="truncate text-xs text-slate-500">{user?.email ?? user?.username}</p></div>
              <DropdownSeparator />
              <DropdownItem onSelect={() => { close(); navigate('/settings') }}><UserRound /> Profile &amp; settings</DropdownItem>
              {mode === 'preview' && (
                <>
                  <DropdownSeparator />
                  <DropdownLabel>Preview persona</DropdownLabel>
                  {(['admin', 'manager', 'user'] as const).map((p) => (
                    <DropdownItem key={p} onSelect={() => { setPreviewPersona(p); close() }} className={cn(previewPersona === p && 'bg-slate-100 dark:bg-slate-800')}><span className="capitalize">{p}</span>{previewPersona === p && <span className="ml-auto size-1.5 rounded-full bg-brand-500" />}</DropdownItem>
                  ))}
                </>
              )}
              <DropdownSeparator />
              <DropdownItem onSelect={() => { close(); logout() }} className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"><LogOut /> Sign out</DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  )
}
