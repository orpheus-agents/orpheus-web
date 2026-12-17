import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const RUN_TABS = ['dialog', 'broker'] as const
export type RunTab = (typeof RUN_TABS)[number]

/** The open view of the selected run lives in the address: reloads, shared links and run switches keep it. */
export function useRunTab() {
  const route = useRoute()
  const router = useRouter()
  const tab = computed<RunTab>(() => (route.query.tab === 'broker' ? 'broker' : 'dialog'))
  function select(value: RunTab) {
    if (value === tab.value) return
    void router.replace({ query: { ...route.query, tab: value === 'dialog' ? undefined : value } })
  }
  return { tab, select }
}
