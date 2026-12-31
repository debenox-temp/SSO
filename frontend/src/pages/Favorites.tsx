import { Star } from 'lucide-react'
import { AppGrid, AppGridSkeleton } from '@/components/apps/AppGrid'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { useUserApps } from '@/hooks/useUserApps'
export function Favorites() {
  const { favoriteApps, isLoading, isError, error, refetch } = useUserApps()
  return (
    <div>
      <PageHeader title="Favorites" description="Your pinned applications, always one click away." />
      {isError && <ErrorState message={error?.message} onRetry={refetch} />}
      {isLoading && <AppGridSkeleton count={4} />}
      {!isLoading && !isError && favoriteApps.length === 0 && (<EmptyState icon={Star} title="No favorites yet" description="Tap the star on any application card to pin it here." />)}
      {!isLoading && !isError && favoriteApps.length > 0 && <AppGrid apps={favoriteApps} />}
    </div>
  )
}
