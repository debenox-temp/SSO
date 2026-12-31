import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import type { ApplicationInput, Category } from '@/types'
export function useApplications(all = false) {
  return useQuery({ queryKey: ['applications', { all }], queryFn: () => api.listApplications(all), staleTime: 30_000 })
}
export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: () => api.listCategories(), staleTime: 60_000 })
}
export function useUsers(enabled = true) {
  return useQuery({ queryKey: ['users'], queryFn: () => api.listUsers(), staleTime: 5 * 60_000, enabled })
}
function useInvalidate() {
  const qc = useQueryClient()
  return () => { void qc.invalidateQueries({ queryKey: ['applications'] }); void qc.invalidateQueries({ queryKey: ['categories'] }) }
}
export function useCreateApplication() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: ApplicationInput & { id?: string }) => api.createApplication(input),
    onSuccess: (app) => { invalidate(); toast.success(`${app.name} was added to the catalog`) },
    onError: (err: Error) => toast.error(err.message),
  })
}
export function useUpdateApplication() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ApplicationInput }) => api.updateApplication(id, input),
    onSuccess: (app) => { invalidate(); toast.success(`${app.name} was updated`) },
    onError: (err: Error) => toast.error(err.message),
  })
}
export function useDeleteApplication() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteApplication(id),
    onSuccess: () => { invalidate(); toast.success('Application deleted') },
    onError: (err: Error) => toast.error(err.message),
  })
}
export function useSaveCategories() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (categories: Category[]) => api.saveCategories(categories),
    onSuccess: (categories) => { qc.setQueryData(['categories'], categories); void qc.invalidateQueries({ queryKey: ['applications'] }); toast.success('Categories saved') },
    onError: (err: Error) => toast.error(err.message),
  })
}
