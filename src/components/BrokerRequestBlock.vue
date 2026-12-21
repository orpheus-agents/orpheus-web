<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight } from 'lucide-vue-next'
import { BrokerRequestOutcome, type BrokerRequest } from '../api/generated'
import { useSettings } from '../composables/useSettings'
import { formatMilliseconds, formatRequestTime } from '../format'
import CopyButton from './CopyButton.vue'

const props = defineProps<{ rows: BrokerRequest[]; expanded: ReadonlySet<string>; keepMounted: boolean; active: boolean }>()
const emit = defineEmits<{ toggleRow: [id: string, isOpen: boolean] }>()
const { t, locale } = useI18n()
const { timeZone } = useSettings()

function methodColor(method: string) {
  switch (method) {
    case 'GET':
    case 'HEAD': return 'text-muted'
    case 'POST':
    case 'PUT':
    case 'PATCH': return 'text-accent-ink'
    case 'DELETE': return 'text-danger-ink'
    default: return 'text-ink'
  }
}

const block = ref<HTMLElement>()
const visible = ref(typeof IntersectionObserver === 'undefined')
// Expanded targets can wrap to many lines after a resize. Keep the real
// disclosure in the layout instead of estimating its height.
const render = computed(() => visible.value || props.keepMounted || props.rows.some(row => props.expanded.has(row.id)))
const extraHeight = ref(0)
let observer: IntersectionObserver | undefined

// Measure before Vue removes the rows or v-show hides the whole tab.
// The intersection observer alone fires too late for a hidden panel.
watch(() => props.active && render.value, (shown) => {
  if (shown || !block.value) return
  const height = block.value.offsetHeight
  if (!height) return
  const rowHeight = parseFloat(getComputedStyle(block.value).getPropertyValue('--row-height'))
  extraHeight.value = height - block.value.childElementCount * rowHeight
})

onMounted(() => {
  if (visible.value) return
  observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    visible.value = entry.isIntersecting
  }, { rootMargin: '1000px 0px' })
  observer.observe(block.value!)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="block" class="request-block" :style="{ '--extra': (render ? 0 : extraHeight) + 'px', '--rows': rows.length }">
    <template v-if="render">
      <details
        v-for="row in rows" :key="row.id" v-memo="[row.id, row.service_code, locale, timeZone, expanded.has(row.id)]"
        class="group border-t border-line" :open="expanded.has(row.id)" @toggle="emit('toggleRow', row.id, ($event.target as HTMLDetailsElement).open)"
      >
        <summary :data-request-id="row.id" class="request-grid grid cursor-pointer list-none font-mono text-xs hover:bg-surface-subtle">
          <span class="flex min-w-0 items-center gap-3 @2xl:contents">
            <span class="flex items-center gap-1">
              <ChevronRight class="size-3 shrink-0 group-open:rotate-90" aria-hidden="true" />
              <time :datetime="row.started_at">{{ formatRequestTime(row.started_at, locale, timeZone) }}</time>
            </span>
            <span class="mr-auto wrap-anywhere">{{ row.service_code ?? row.service_id }}</span>
            <span class="shrink-0 text-right @2xl:col-start-5 @2xl:row-start-1">{{ formatMilliseconds(row.duration_ms, locale) }}</span>
          </span>
          <span class="flex min-w-0 items-center gap-3 @2xl:contents">
            <span class="flex min-w-0 flex-1 items-center gap-2">
              <span class="max-w-1/2 shrink-0 break-all font-semibold" :class="methodColor(row.method)">{{ row.method }}</span>
              <span v-if="row.request_target !== null" class="truncate font-code" :title="row.request_target">{{ row.request_target }}</span>
              <span v-else class="truncate text-muted">{{ t('broker.hidden') }}</span>
            </span>
            <span class="max-w-2/5 text-right @2xl:max-w-none @2xl:text-left" :class="{ 'text-danger-ink': row.outcome !== BrokerRequestOutcome.upstream || (row.http_status ?? 0) >= 400 }">
              {{ row.http_status === null ? '' : row.http_status + ' · ' }}{{ t(`broker.outcome.${row.outcome}`) }}
            </span>
          </span>
        </summary>
        <div class="space-y-2 bg-surface px-5 py-3 font-mono text-xs @2xl:px-6">
          <p class="break-all font-code">{{ row.request_target ?? t('broker.hidden') }}</p>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
            <span class="flex min-w-0 items-center gap-2"><span class="break-all">{{ t('broker.id') }} {{ row.id }}</span><CopyButton v-if="expanded.has(row.id)" :value="row.id" /></span>
            <span class="break-all">{{ t('broker.serviceId') }} {{ row.service_id }}</span>
            <span>{{ t('broker.phase') }} {{ row.phase }}</span>
            <time v-if="expanded.has(row.id)" :datetime="row.started_at">{{ formatRequestTime(row.started_at, locale, timeZone, true) }}</time>
          </div>
        </div>
      </details>
    </template>
  </div>
</template>

<style scoped>
/* Reserve space on the persistent element. Replacing a spacer with rows
   makes WebKit adjust the scroll position by a whole block. */
.request-block {
  --row-height: 65px;
  min-height: calc(var(--rows) * var(--row-height) + var(--extra));
}
@container (min-width: 42rem) {
  .request-block { --row-height: 41px; }
}
</style>
