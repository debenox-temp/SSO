import { create } from 'zustand'
import { api } from '@/lib/api'

interface ProfileState {
  picture: string | null
  load: () => Promise<void>
  setPicture: (picture: string | null) => Promise<void>
  reset: () => void
}

export const useProfile = create<ProfileState>((set) => ({
  picture: null,
  load: async () => {
    try { const profile = await api.getProfile(); set({ picture: profile.picture ?? null }) } catch { set({ picture: null }) }
  },
  setPicture: async (picture) => {
    await api.saveProfile({ picture: picture ?? '' })
    set({ picture: picture || null })
  },
  reset: () => set({ picture: null }),
}))
