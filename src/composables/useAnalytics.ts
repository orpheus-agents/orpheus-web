import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { get } from '../api/client'
import {
  PathsApiV1AnalyticsOverviewGetParametersQueryWindow as Window,
  PathsApiV1AnalyticsOverviewGetParametersQueryBucket as Bucket,
  type operations,
} from '../api/generated'
import { useResource } from './useResource'
import { useSettings } from './useSettings'

function bucketsFor(window: Window) {
  return [Window.Value3m, Window.Value6m, Window.Value1y].includes(window) ? [Bucket.day] : [Bucket.hour, Bucket.day]
}

export function useAnalytics() {
  const route = useRoute()
  const router = useRouter()
  const { timeZone } = useSettings()
  const query = computed<operations['get_analytics_overview']['parameters']['query']>(() => {
    const q = route.query
    const window = Object.values(Window).find((value) => value === q.window) ?? Window.Value24h
    return {
      window,
      bucket:
        bucketsFor(window).find((value) => value === q.bucket) ??
        (window === Window.Value24h ? Bucket.hour : Bucket.day),
      timezone: timeZone.value,
      namespace: typeof q.namespace === 'string' && q.namespace !== '' ? q.namespace : undefined,
    }
  })
  const filters = reactive({ window: Window.Value24h, bucket: Bucket.hour, namespace: '' })
  watch(
    query,
    (q) => {
      if (q) Object.assign(filters, { window: q.window, bucket: q.bucket, namespace: q.namespace ?? '' })
    },
    { immediate: true },
  )
  function apply() {
    return router.replace({ query: { ...filters, namespace: filters.namespace.trim() || undefined } })
  }
  function changeWindow() {
    filters.bucket = filters.window === Window.Value24h ? Bucket.hour : Bucket.day
    void apply()
  }
  const resource = useResource(
    (signal) => get('/api/v1/analytics/overview', { signal, query: query.value }),
    () => route.name === 'analytics' ? JSON.stringify(query.value) : null,
    { keep: () => true },
  )
  return { ...resource, filters, buckets: computed(() => bucketsFor(filters.window)), apply, changeWindow }
}
