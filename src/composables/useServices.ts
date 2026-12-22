import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { get } from '../api/client'
import { useResource } from './useResource'

/** The API returns the whole catalog, so the search runs here; its text lives in the URL like other list filters. */
export function useServices() {
  const route = useRoute()
  const router = useRouter()
  const resource = useResource(signal => get('/api/v1/services', { signal }), () => 'services', { interval: 30_000 })
  const fromRoute = () => (typeof route.query.search === 'string' ? route.query.search : '')
  const search = ref(fromRoute())
  watch(fromRoute, (value) => { if (route.name === 'services') search.value = value })
  watch(search, (value) => { if (value !== fromRoute()) void router.replace({ query: { ...route.query, search: value || undefined } }) })
  const items = computed(() => {
    const text = search.value.toLowerCase().trim()
    return resource.data.value?.items.filter(({ code, name, description }) => [code, name, description].some(value => value.toLowerCase().includes(text))) ?? []
  })
  return { ...resource, search, items }
}
