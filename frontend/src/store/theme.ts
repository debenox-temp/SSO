import { create } from 'zustand'
import { persist } from 'zustand/middleware'
export type Theme = 'light' | 'dark' | 'system'
interface ThemeState { theme: Theme; setTheme: (theme: Theme) => void }
export const useTheme = create<ThemeState>()(persist((set) => ({ theme: 'system', setTheme: (theme) => set({ theme }) }), { name: 'mosaic.theme' }))
export function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', isDark)
}
