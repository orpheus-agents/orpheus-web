import { computed, ref, shallowRef, watch, type Ref } from 'vue'
import { get } from '../api/client'
import type { BrokerRequest } from '../api/generated'
import { usePolling } from './usePolling'

export function useBrokerRequests(sid: string, rid: string, finished: Ref<boolean>) {
  const open = ref(false)
  const service = ref('')
  const uuid = ref('')
  const invalid = computed(() => service.value === 'custom'
    && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(uuid.value))
  const errorsOnly = ref(false)
  const services = ref(new Map<string, string>())
  const items = shallowRef<BrokerRequest[]>([])
  const incoming = shallowRef<BrokerRequest[]>([])
  const cursor = ref<string | null>(null)
  const pending = ref(false)
  const error = shallowRef<unknown>(null)
  const updatedAt = ref<string | null>(null)
  let older = false

  function page(signal: AbortSignal, before?: string) {
    return get('/api/v1/sessions/{sid}/runs/{rid}/broker-requests', {
      path: { sid, rid }, signal,
      query: { cursor: before, service_id: service.value === 'custom' ? uuid.value : service.value || undefined, errors_only: errorsOnly.value },
    })
  }

  const polling = usePolling(async (signal) => {
    if (!open.value || invalid.value) return
    pending.value = true
    const append = older
    try {
      const last = items.value.at(-1)
      let result = await page(signal, append ? cursor.value! : undefined)
      if (signal.aborted) return
      const rows = [...result.items]
      // IDs are allocated before commit. Recheck the visible range, including
      // gaps below the newest ID, without advancing the older-page cursor.
      if (!append && last) {
        while (result.next_cursor && (!cursor.value || !result.items.some(row => row.id === last.id))) {
          result = await page(signal, result.next_cursor)
          if (signal.aborted) return
          rows.push(...result.items)
        }
        const boundary = rows.findIndex(row => row.id === last.id)
        if (cursor.value && boundary >= 0) rows.length = boundary + 1
        const seen = new Set(items.value.map(row => row.id))
        incoming.value = rows.filter(row => !seen.has(row.id))
      } else {
        items.value = [...items.value, ...rows]
        cursor.value = result.next_cursor
      }
      for (const row of rows) services.value.set(row.service_id, row.service_code ?? row.service_id)
      updatedAt.value = new Date().toISOString()
      error.value = null
    } catch (cause) {
      if (!signal.aborted) error.value = cause
      throw cause
    } finally {
      if (!signal.aborted) {
        pending.value = false
        older = false
      }
    }
  }, 5000)

  function refresh() {
    polling.reset()
    void polling.refresh()
  }
  function more() {
    older = true
    refresh()
  }
  function reveal() {
    items.value = [...incoming.value, ...items.value].sort((a, b) => BigInt(a.id) > BigInt(b.id) ? -1 : 1)
    incoming.value = []
  }

  watch([service, uuid, errorsOnly], () => {
    items.value = []
    incoming.value = []
    cursor.value = null
    error.value = null
    updatedAt.value = null
    older = false
    pending.value = false
    refresh()
  }, { flush: 'sync' })
  watch(finished, () => {
    if (open.value && !older) refresh()
  })
  watch(open, (value) => {
    if (value) refresh()
    else {
      polling.cancel()
      pending.value = false
    }
  })
  return { open, service, uuid, invalid, errorsOnly, services, items, incoming, cursor, pending, error,
    updatedAt, disconnected: computed(() => error.value !== null), refresh, more, reveal }
}
