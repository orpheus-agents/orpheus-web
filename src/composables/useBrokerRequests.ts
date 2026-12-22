import { computed, ref, shallowRef, watch, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToasts } from './useToasts'
import { get } from '../api/client'
import { PathsApiV1SessionsSidRunsRidBrokerRequestsGetParametersQueryOrder as Order, type BrokerRequest } from '../api/generated'
import { usePolling } from './usePolling'

/** Requests of one run. Polls only while `active`, so a hidden tab keeps its pages without traffic. */
export function useBrokerRequests(sid: string, rid: string, finished: Ref<boolean>, active: Ref<boolean>) {
  const service = ref('')
  const uuid = ref('')
  const invalid = computed(() => service.value === 'custom'
    && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(uuid.value))
  const errorsOnly = ref(false)
  const filtered = ref(false) // describes the shown items, which outlive a filter change until the next response
  const codes = ref(new Map<string, string>())
  const services = computed(() => {
    const counts = new Map<string, number>()
    for (const code of codes.value.values()) counts.set(code, (counts.get(code) ?? 0) + 1)
    return Array.from(codes.value, ([id, code]) => [id, counts.get(code) === 1 ? code : `${code} · ${id}`] as const)
  })
  const items = shallowRef<BrokerRequest[]>([])
  const cursor = ref<string | null>(null)
  const pending = ref(false)
  const stale = ref(false)
  const error = shallowRef<unknown>(null)
  const updatedAt = ref<string | null>(null)
  const { push, clear } = useToasts()
  const { t } = useI18n()
  let onAppend: ((id: string) => void) | undefined

  function page(signal: AbortSignal, order: Order, position?: string) {
    return get('/api/v1/sessions/{sid}/runs/{rid}/broker-requests', {
      path: { sid, rid }, signal,
      query: {
        order, cursor: position,
        service_id: service.value === 'custom' ? uuid.value : service.value || undefined,
        errors_only: errorsOnly.value,
      },
    })
  }

  const polling = usePolling(async (signal) => {
    if (!active.value || invalid.value) return
    pending.value = true
    const append = onAppend
    try {
      // Manual pages start at the beginning. Once caught up, refresh from the
      // highest ID down so concurrent writes cannot extend the current scan.
      // Retained rows and their cursor belong to the previous filters.
      const firstPage = stale.value || !updatedAt.value
      const live = !firstPage && !cursor.value
      const order = live ? Order.desc : Order.asc
      let result = await page(signal, order, append ? cursor.value! : undefined)
      if (signal.aborted) return
      const rows = result.items
      if (append || firstPage) {
        items.value = append ? [...items.value, ...rows] : rows
        cursor.value = result.next_cursor
        if (append) clear()
        if (append && rows[0]) append(rows[0].id)
      } else {
        // Reconcile late commits without advancing the manual cursor.
        const last = items.value.at(-1)
        while (result.next_cursor && (live || !result.items.some(row => row.id === last?.id))) {
          result = await page(signal, order, result.next_cursor)
          if (signal.aborted) return
          rows.push(...result.items)
        }
        if (live) rows.reverse()
        else {
          const boundary = rows.findIndex(row => row.id === last?.id)
          if (boundary >= 0) rows.length = boundary + 1
        }
        items.value = rows
      }
      for (const row of rows) codes.value.set(row.service_id, row.service_code ?? row.service_id)
      filtered.value = service.value !== '' || errorsOnly.value
      updatedAt.value = new Date().toISOString()
      stale.value = false
      error.value = null
    } catch (cause) {
      if (!signal.aborted) {
        if (stale.value) {
          items.value = []
          cursor.value = null
          updatedAt.value = null
          stale.value = false
        }
        error.value = cause
        if (append) push('error', t('broker.loadFailed'))
      }
      throw cause
    } finally {
      if (!signal.aborted) {
        pending.value = false
        onAppend = undefined
      }
    }
  }, 5000)

  function refresh() {
    polling.reset()
    void polling.refresh()
  }
  function more(onLoaded: (id: string) => void) {
    if (stale.value) return
    onAppend = onLoaded
    refresh()
  }

  function showAll() {
    service.value = ''
    errorsOnly.value = false
  }

  watch([service, uuid, errorsOnly], () => {
    stale.value = updatedAt.value !== null
    error.value = null
    onAppend = undefined
    pending.value = false
    refresh()
  }, { flush: 'sync' })
  watch(finished, () => {
    if (active.value && !onAppend) refresh()
  })
  watch(active, (value) => {
    if (value) refresh()
    else {
      polling.cancel()
      onAppend = undefined
      pending.value = false
    }
  })
  return { service, uuid, invalid, errorsOnly, filtered, showAll, services, items, cursor, pending, stale, error,
    updatedAt, disconnected: computed(() => error.value !== null), refresh, more }
}
