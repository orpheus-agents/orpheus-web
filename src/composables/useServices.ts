import { get } from '../api/client'
import { useCatalogList } from './useCatalogList'

export function useServices() {
  return useCatalogList('services', (signal, { name_contains: search, limit, cursor }) =>
    get('/api/v1/services', { signal, query: { search, limit, cursor } }))
}
