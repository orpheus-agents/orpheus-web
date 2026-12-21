import { get } from '../api/client'
import { useResource } from './useResource'

export function useServices() {
  return useResource(signal => get('/api/v1/services', { signal }), () => 'services', { interval: 30_000 })
}
