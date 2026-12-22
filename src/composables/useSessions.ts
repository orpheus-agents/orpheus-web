import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, get } from '../api/client'
import {
  RunStatus,
  PathsApiV1SessionsGetParametersQueryActivity as Activity,
  PathsApiV1SessionsGetParametersQuerySort as Sort,
  PathsApiV1SessionsGetParametersQueryOrder as Order,
  type operations,
} from '../api/generated'
import { useResource } from './useResource'
import { useSettings } from './useSettings'
import { useTypingDelay } from './useTypingDelay'
import { fromZonedInput, toZonedInput } from '../format'

export function useSessions() {
  const route = useRoute()
  const router = useRouter()
  const { timeZone } = useSettings()
  const string = (value: unknown) => (typeof value === 'string' ? value : '')
  const activeStatuses = [RunStatus.accepted, RunStatus.starting, RunStatus.running, RunStatus.cancelling, RunStatus.finalizing]
  const inactiveStatuses = [RunStatus.completed, RunStatus.failed, RunStatus.cancelled]
  const availableStatuses = (activity: unknown) => activity === Activity.inactive ? inactiveStatuses : activeStatuses
  const relativeDays = (period: unknown) => period === '24h' ? 1 : period === '7d' ? 7 : period === '30d' ? 30 : 0
  let windowEnd: string | undefined
  const filters = reactive({
    activity: Activity.active,
    namespace: '',
    profile: '',
    model: '',
    external_key: '',
    status: '' as RunStatus | '',
    period: 'all',
    from: '',
    to: '',
  })
  watch(
    () => route.query,
    (q) => {
      Object.assign(filters, {
        activity: q.activity === Activity.inactive ? Activity.inactive : Activity.active,
        namespace: string(q.namespace),
        profile: string(q.profile),
        model: string(q.model),
        external_key: string(q.external_key),
        status: availableStatuses(q.activity).find((s) => s === q.status) ?? '',
        period: string(q.period) || 'all',
        from: string(q.from),
        to: string(q.to),
      })
    },
    { immediate: true },
  )
  const query = computed<NonNullable<operations['list_sessions']['parameters']['query']>>(() => {
    const q = route.query
    const inactive = q.activity === Activity.inactive
    return {
      activity: inactive ? Activity.inactive : Activity.active,
      sort: Sort.last_run_created_at,
      order: Order.desc,
      limit: 50,
      namespace_contains: string(q.namespace).trim() || undefined,
      profile: string(q.profile) || undefined,
      model_contains: string(q.model).trim() || undefined,
      external_key: string(q.external_key) || undefined,
      status: availableStatuses(q.activity).find((s) => s === q.status),
      cursor: string(q.cursor) || undefined,
      last_run_created_from: inactive && q.period === 'custom' ? string(q.from) || undefined : undefined,
      last_run_created_to: inactive && q.period === 'custom' ? string(q.to) || undefined : undefined,
    }
  })
  // The date inputs show and read wall-clock time in the time zone chosen in the header.
  const fromLocal = computed({
    get: () => toZonedInput(filters.from, timeZone.value),
    set: (value: string) => {
      filters.from = fromZonedInput(value, timeZone.value)
    },
  })
  const toLocal = computed({
    get: () => toZonedInput(filters.to, timeZone.value),
    set: (value: string) => {
      filters.to = fromZonedInput(value, timeZone.value)
    },
  })
  const written = (value: string) => value.trim() ? value : undefined
  function apply() {
    typing.cancel()
    return router.replace({
      query: {
        ...filters,
        namespace: written(filters.namespace),
        profile: filters.profile || undefined,
        model: written(filters.model),
        external_key: filters.external_key.trim() || undefined,
        status: filters.status || undefined,
        from: filters.period === 'custom' ? filters.from || undefined : undefined,
        to: filters.period === 'custom' ? filters.to || undefined : undefined,
      },
    })
  }
  // Substrings filter the list while typing. The external key is an exact match and waits for the whole value.
  const typing = useTypingDelay(() => { if (route.name === 'sessions') void apply() })
  watch(() => [filters.namespace, filters.model], ([namespace, model]) => {
    if (written(namespace) !== written(string(route.query.namespace)) || written(model) !== written(string(route.query.model))) typing.restart()
    else typing.cancel()
  })
  function showAll() {
    Object.assign(filters, { namespace: '', profile: '', model: '', external_key: '', status: '', period: 'all', from: '', to: '' })
    return apply()
  }
  function changeActivity(activity: Activity) {
    filters.activity = activity
    filters.status = ''
    void apply()
  }
  function changePeriod() {
    if (filters.period !== 'custom') void apply()
  }
  function page(cursor?: string | null) {
    return router.push({ query: { ...route.query, cursor: cursor || undefined,
      at: cursor && relativeDays(route.query.period) ? windowEnd : undefined,
    } })
  }
  const resource = useResource(
    async (signal) => {
      const request = { ...query.value }
      const days = request.activity === Activity.inactive ? relativeDays(route.query.period) : 0
      if (days) {
        // A cursor is bound to its original filters; only the first page rolls forward.
        const to = request.cursor && string(route.query.at) ? string(route.query.at) : new Date().toISOString()
        request.last_run_created_to = to
        request.last_run_created_from = new Date(Date.parse(to) - days * 86400_000).toISOString()
      }
      const result = await get('/api/v1/sessions', { signal, query: request })
      if (!signal.aborted) windowEnd = request.last_run_created_to
      return result
    },
    () => route.name === 'sessions' ? JSON.stringify([query.value, route.query.period, route.query.at]) : null,
    { keep: () => true },
  )
  return {
    ...resource,
    fromLocal,
    toLocal,
    filters,
    statuses: computed(() => availableStatuses(filters.activity)),
    apply,
    showAll,
    /** The list hides some sessions: an empty page does not mean there are none. */
    filtered: computed(() => {
      const { namespace_contains, profile, model_contains, external_key, status, last_run_created_from } = query.value
      const recent = query.value.activity === Activity.inactive && relativeDays(route.query.period) > 0
      return [namespace_contains, profile, model_contains, external_key, status, last_run_created_from].some(Boolean) || recent
    }),
    changeActivity,
    changePeriod,
    page,
    hasCursor: computed(() => !!route.query.cursor),
    /** The address holds a cursor the API no longer accepts, so retrying cannot help. */
    invalidCursor: computed(() => !!route.query.cursor && resource.error.value instanceof ApiError && resource.error.value.status === 422),
  }
}
