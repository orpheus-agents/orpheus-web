import { computed, ref, shallowRef, watch, type Ref } from 'vue'
import { get } from '../api/client'
import { PathsApiV1SessionsSidRunsRidBrokerRequestsGetParametersQueryOrder as Order, type BrokerRequest } from '../api/generated'
import { usePolling } from './usePolling'

// Limit new rows per poll so a busy run cannot keep extending a refresh.
const maxNewRows = 1000

export function useBrokerRequests(sid: string, rid: string, finished: Ref<boolean>) {
  const open = ref(false)
  const service = ref('')
  const uuid = ref('')
  const invalid = computed(() => service.value === 'custom'
    && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(uuid.value))
  const errorsOnly = ref(false)
  const services = ref(new Map<string, string>())
  const items = shallowRef<BrokerRequest[]>([])
  const cursor = ref<string | null>(null)
  const pending = ref(false)
  const error = shallowRef<unknown>(null)
  const updatedAt = ref<string | null>(null)
  let loadingMore = false

  function page(signal: AbortSignal, after?: string) {
    return get('/api/v1/sessions/{sid}/runs/{rid}/broker-requests', {
      path: { sid, rid }, signal,
      query: {
        order: Order.asc, cursor: after,
        service_id: service.value === 'custom' ? uuid.value : service.value || undefined,
        errors_only: errorsOnly.value,
      },
    })
  }

  const polling = usePolling(async (signal) => {
    if (!open.value || invalid.value) return
    pending.value = true
    const append = loadingMore
    try {
      const last = items.value.at(-1)
      let result = await page(signal, append ? cursor.value! : undefined)
      if (signal.aborted) return
      const rows = result.items
      if (append || !updatedAt.value) {
        items.value = append ? [...items.value, ...rows] : rows
        cursor.value = result.next_cursor
      } else {
        // IDs can commit late. Recheck through the last loaded ID while paging,
        // then follow new requests automatically once the reader catches up.
        const limit = items.value.length + maxNewRows
        while (result.next_cursor && (cursor.value
          ? !result.items.some(row => row.id === last?.id)
          : rows.length < limit)) {
          result = await page(signal, result.next_cursor)
          if (signal.aborted) return
          rows.push(...result.items)
        }
        if (cursor.value) {
          const boundary = rows.findIndex(row => row.id === last?.id)
          if (boundary >= 0) rows.length = boundary + 1
        } else if (rows.length > limit) {
          rows.length = limit
        }
        items.value = rows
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
        loadingMore = false
      }
    }
  }, 5000)

  function refresh() {
    polling.reset()
    return polling.refresh()
  }
  function more() {
    loadingMore = true
    return refresh()
  }

  watch([service, uuid, errorsOnly], () => {
    items.value = []
    cursor.value = null
    error.value = null
    updatedAt.value = null
    loadingMore = false
    pending.value = false
    refresh()
  }, { flush: 'sync' })
  watch(finished, () => {
    if (open.value && !loadingMore) refresh()
  })
  watch(open, (value) => {
    if (value) refresh()
    else {
      polling.cancel()
      pending.value = false
    }
  })
  return { open, service, uuid, invalid, errorsOnly, services, items, cursor, pending, error,
    updatedAt, disconnected: computed(() => error.value !== null), refresh, more }
}
