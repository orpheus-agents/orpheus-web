import { computed, ref, shallowRef, watch, type Ref } from 'vue'
import { get } from '../api/client'
import type { BrokerRequest } from '../api/generated'
import { usePolling } from './usePolling'

export function useBrokerRequests(sid: string, rid: string, finished: Ref<boolean>) {
  const open = ref(false)
  const service = ref('')
  const errorsOnly = ref(false)
  const services = ref(new Map<string, string>())
  const items = shallowRef<BrokerRequest[]>([])
  const incoming = shallowRef<BrokerRequest[]>([])
  const cursor = ref<string | null>(null)
  const pending = ref(false)
  const error = shallowRef<unknown>(null)
  const updatedAt = ref<string | null>(null)
  let older = false
  let settled = false
  let finishedAt = Date.now()

  function page(signal: AbortSignal, before?: string) {
    return get('/api/v1/sessions/{sid}/runs/{rid}/broker-requests', {
      path: { sid, rid }, signal,
      query: { cursor: before, service_id: service.value || undefined, errors_only: errorsOnly.value },
    })
  }

  const polling = usePolling(async (signal) => {
    if (!open.value || settled) return
    pending.value = true
    const append = older
    older = false
    const started = Date.now()
    try {
      const first = incoming.value[0] ?? items.value[0]
      let result = await page(signal, append ? cursor.value! : undefined)
      if (signal.aborted) return
      const rows = [...result.items]
      // The newest entries may span several pages. Keep the older cursor
      // intact and stop at the first row already held by this panel.
      if (!append && first) {
        while (result.next_cursor && !result.items.some(row => row.id === first.id)) {
          result = await page(signal, result.next_cursor)
          if (signal.aborted) return
          rows.push(...result.items)
        }
        const overlap = rows.findIndex(row => row.id === first.id)
        if (overlap >= 0) rows.length = overlap
        incoming.value = [...rows, ...incoming.value]
      } else {
        items.value = [...items.value, ...rows]
        cursor.value = result.next_cursor
      }
      for (const row of rows) services.value.set(row.service_id, row.service_code ?? row.service_id)
      updatedAt.value = new Date().toISOString()
      error.value = null
      // Allow the broker's last asynchronous history insert to finish.
      settled = !append && finished.value && started - finishedAt >= 2000
    } catch (cause) {
      if (!signal.aborted) error.value = cause
      throw cause
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }, 5000)

  function refresh() {
    settled = false
    polling.reset()
    void polling.refresh()
  }
  function more() {
    older = true
    refresh()
  }
  function reveal() {
    items.value = [...incoming.value, ...items.value]
    incoming.value = []
  }

  watch([service, errorsOnly], () => {
    items.value = []
    incoming.value = []
    cursor.value = null
    error.value = null
    updatedAt.value = null
    older = false
    refresh()
  }, { flush: 'sync' })
  watch(finished, () => {
    finishedAt = Date.now()
    if (open.value) refresh()
  })
  watch(open, (value) => {
    if (value) refresh()
    else {
      polling.cancel()
      pending.value = false
    }
  })
  return { open, service, errorsOnly, services, items, incoming, cursor, pending, error,
    updatedAt, disconnected: computed(() => error.value !== null), refresh, more, reveal }
}
