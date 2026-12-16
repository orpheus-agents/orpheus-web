<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight } from 'lucide-vue-next'
import { BrokerRequestOutcome, type BrokerRequest } from '../api/generated'
import { useSettings } from '../composables/useSettings'
import { formatMilliseconds, formatRequestTime } from '../format'
import CopyButton from './CopyButton.vue'

defineProps<{ rows: BrokerRequest[]; expanded: ReadonlySet<string> }>()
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
const focused = ref(false)
const visible = ref(typeof IntersectionObserver === 'undefined')
const height = ref<number>()
let observer: IntersectionObserver | undefined

// Keep the space occupied by offscreen rows, including expanded details.
// Render ahead of the viewport so keyboard navigation reaches the next block.
onMounted(() => {
  if (visible.value) return
  observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    if (visible.value) height.value = entry.boundingClientRect.height
    visible.value = entry.isIntersecting
  }, { rootMargin: '1000px 0px' })
  observer.observe(block.value!)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="block" @focusin="focused = true" @focusout="focused = false">
    <template v-if="visible || focused">
      <details
        v-for="row in rows" :key="row.id" v-memo="[row.id, row.service_code, locale, timeZone, expanded.has(row.id)]"
        class="group border-t border-line" :open="expanded.has(row.id)" @toggle="emit('toggleRow', row.id, ($event.target as HTMLDetailsElement).open)"
      >
        <summary class="request-grid grid cursor-pointer list-none font-mono text-xs hover:bg-surface-subtle">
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
        <div v-if="expanded.has(row.id)" class="space-y-2 bg-surface px-4 py-3 font-mono text-xs">
          <p class="break-all font-code">{{ row.request_target ?? t('broker.hidden') }}</p>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
            <span class="flex min-w-0 items-center gap-2"><span class="break-all">{{ t('broker.id') }} {{ row.id }}</span><CopyButton :value="row.id" /></span>
            <span>{{ t('broker.phase') }} {{ row.phase }}</span>
            <time :datetime="row.started_at">{{ formatRequestTime(row.started_at, locale, timeZone, true) }}</time>
          </div>
        </div>
      </details>
    </template>
    <div v-else class="spacer" :style="{ height: height ? height + 'px' : undefined, '--rows': rows.length }" />
  </div>
</template>

<style scoped>
.spacer { height: calc(var(--rows) * 65px); }
@container (min-width: 42rem) {
  .spacer { height: calc(var(--rows) * 41px); }
}
</style>
