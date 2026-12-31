import { useRef, useState } from 'react'
import { BadgeCheck, Bell, Braces, Camera, Check, KeyRound, LogOut, Monitor, Moon, Palette, Sun, Trash2, UserRound, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/auth/AuthContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/store/preferences'
import { useProfile } from '@/store/profile'
import { useTheme, type Theme } from '@/store/theme'
const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor },
]
const MAX_AVATAR_DIM = 256
function readAndResize(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) { reject(new Error('Please choose an image file')); return }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the image'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image'))
      img.onload = () => {
        const scale = Math.min(1, MAX_AVATAR_DIM / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w; canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) { reject(new Error('Canvas unavailable')); return }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
export function Settings() {
  const { user, logout, refresh } = useAuth()
  const { theme, setTheme } = useTheme()
  const resetPreferences = usePreferences((s) => s.reset)
  const favorites = usePreferences((s) => s.favorites)
  const profilePicture = useProfile((s) => s.picture)
  const setPicture = useProfile((s) => s.setPicture)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  if (!user) return null
  const picture = profilePicture ?? user.picture
  const claimGroups: { label: string; icon: typeof Users; values: string[] }[] = [
    { label: 'Groups', icon: Users, values: user.groups }, { label: 'Realm roles', icon: KeyRound, values: user.realmRoles }, { label: 'Client roles', icon: BadgeCheck, values: user.clientRoles },
  ]
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await readAndResize(file)
      await setPicture(dataUrl)
      toast.success('Profile picture updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update the picture')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }
  async function removePicture() {
    await setPicture(null)
    toast.success('Profile picture removed')
  }
  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Your profile, appearance and personalization preferences." />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserRound className="size-4.5 text-brand-600" /> Profile</CardTitle>
          <CardDescription>Details come from your Keycloak identity token. Your profile picture can be overridden here.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar src={picture} name={user.fullName} className="size-16 text-xl" />
            <div className="min-w-0">
              <p className="text-lg font-semibold">{user.fullName}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user.email ?? 'No email claim present'}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="neutral">@{user.username}</Badge>
                {user.isAdmin && <Badge variant="brand">Launcher admin</Badge>}
                {user.isManager && !user.isAdmin && <Badge variant="brand">Catalog manager</Badge>}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <Camera className="size-4" /> {uploading ? 'Uploading…' : 'Change picture'}
            </Button>
            {picture && (
              <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10" onClick={removePicture}>
                <Trash2 className="size-4" /> Remove
              </Button>
            )}
            <span className="text-xs text-slate-400">Stored per your Keycloak identity and overrides your Keycloak picture when set.</span>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50"><dt className="text-xs font-medium text-slate-500">Subject (sub)</dt><dd className="mt-0.5 font-mono text-xs break-all">{user.id}</dd></div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50"><dt className="text-xs font-medium text-slate-500">Identity provider</dt><dd className="mt-0.5 break-all text-xs">{config.keycloak.url}/realms/{config.keycloak.realm}</dd></div>
          </dl>
          <div className="grid gap-4 sm:grid-cols-3">
            {claimGroups.map(({ label, icon: Icon, values }) => (
              <div key={label} className="rounded-xl border p-4">
                <p className="flex items-center gap-1.5 text-sm font-medium"><Icon className="size-4 text-slate-400" /> {label}</p>
                {values.length === 0 ? <p className="mt-2 text-xs text-slate-400">No {label.toLowerCase()} assigned</p> : <div className="mt-2 flex flex-wrap gap-1.5">{values.map((v) => <Badge key={v} variant="outline">{v}</Badge>)}</div>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Palette className="size-4.5 text-brand-600" /> Appearance</CardTitle>
          <CardDescription>Choose how Mosaic looks on this device. Preferences follow you across sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" onClick={() => setTheme(value)} aria-pressed={theme === value} className={cn('flex items-center gap-3 rounded-xl border p-4 text-left transition-colors', theme === value ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50')}>
                <Icon className="size-5 text-slate-500" /><span className="flex-1 text-sm font-medium">{label}</span>{theme === value && <Check className="size-4 text-brand-600" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Braces className="size-4.5 text-brand-600" /> Personalization &amp; session</CardTitle>
          <CardDescription>Favorites, recents and layout are stored per user (keyed by your Keycloak subject).</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => { resetPreferences(); toast.success('Local preferences reset') }}>Reset favorites &amp; recents ({favorites.length} favorites)</Button>
          <Button variant="outline" onClick={async () => { const ok = await refresh(); toast[ok ? 'success' : 'error'](ok ? 'Session refreshed' : 'Session expired, please sign in again') }}>Refresh session</Button>
          <Button variant="ghost" className="text-red-600 hover:bg-red-50 dark:text-red-400" onClick={logout}><LogOut /> Sign out</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell className="size-4.5 text-brand-600" /> Notifications</CardTitle>
          <CardDescription>No notification feed is connected to Mosaic yet. This section is reserved for future administrator announcements.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
