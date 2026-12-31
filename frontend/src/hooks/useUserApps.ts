import { useMemo } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { canAccessApp, matchesQuery, sortApps, type SortKey } from '@/lib/catalog'
import { usePreferences } from '@/store/preferences'
import type { Application, Category } from '@/types'
import { useApplications, useCategories } from './useCatalog'
export interface CatalogFilters { query: string; category: string | null; sort: SortKey }
export function useUserApps(filters?: CatalogFilters) {
  const { user } = useAuth()
  const appsQuery = useApplications(false)
  const categoriesQuery = useCategories()
  const favorites = usePreferences((s) => s.favorites)
  const recents = usePreferences((s) => s.recents)
  const categories = useMemo<Category[]>(() => categoriesQuery.data ?? [], [categoriesQuery.data])
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const accessible = useMemo(() => (appsQuery.data ?? []).filter((a) => canAccessApp(a, user)), [appsQuery.data, user])
  const filtered = useMemo(() => {
    if (!filters) return sortApps(accessible, 'order')
    const q = filters.query.trim()
    const list = accessible.filter((a) => {
      if (filters.category && a.category !== filters.category) return false
      return matchesQuery(a, q, categoryMap.get(a.category)?.name ?? '')
    })
    return sortApps(list, filters.sort)
  }, [accessible, filters, categoryMap])
  const favoriteApps = useMemo(() => {
    const order = new Map(favorites.map((id, i) => [id, i]))
    return accessible.filter((a) => favorites.includes(a.id) && a.favoriteEligible).sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99))
  }, [accessible, favorites])
  const recentApps = useMemo(() => {
    const byId = new Map(accessible.map((a) => [a.id, a]))
    return recents.map((r) => byId.get(r.appId)).filter((a): a is Application => Boolean(a))
  }, [accessible, recents])
  return {
    apps: filtered, accessible, categories, categoryMap, favoriteApps, recentApps,
    isLoading: appsQuery.isLoading || categoriesQuery.isLoading,
    isError: appsQuery.isError || categoriesQuery.isError,
    error: appsQuery.error ?? categoriesQuery.error,
    refetch: () => { void appsQuery.refetch(); void categoriesQuery.refetch() },
  }
}
