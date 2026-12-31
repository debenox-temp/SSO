import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Preferences } from '@/types'
interface PreferencesState extends Preferences { addRecent: (appId: string) => void; toggleFavorite: (appId: string) => void; setLayout: (layout: Preferences['layout']) => void; reset: () => void }
const MAX_RECENTS = 8
export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      favorites: [], recents: [], layout: 'grid',
      addRecent: (appId) => set((s) => { const next = [{ appId, at: new Date().toISOString() }, ...s.recents.filter((r) => r.appId !== appId)]; return { recents: next.slice(0, MAX_RECENTS) } }),
      toggleFavorite: (appId) => set((s) => ({ favorites: s.favorites.includes(appId) ? s.favorites.filter((f) => f !== appId) : [...s.favorites, appId] })),
      setLayout: (layout) => set({ layout }),
      reset: () => set({ favorites: [], recents: [], layout: 'grid' }),
    }),
    { name: 'mosaic.preferences' },
  ),
)
