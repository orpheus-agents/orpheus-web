<script setup lang="ts">
import { toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight } from 'lucide-vue-next'
import { BrokerRequestOutcome } from '../api/generated'
import { useBrokerRequests } from '../composables/useBrokerRequests'
import { useSettings } from '../composables/useSettings'
import { formatMilliseconds, formatRequestTime } from '../format'
import RefreshStatus from './RefreshStatus.vue'
import EmptyState from './EmptyState.vue'
import PageState from './PageState.vue'
import CopyButton from './CopyButton.vue'

const props = defineProps<{ sid: string; rid: string; finished: boolean }>()
const { t, locale } = useI18n()
const { timeZone } = useSettings()
const { open, service, uuid, invalid, errorsOnly, services, items, cursor, pending, error,
  updatedAt, disconnected, refresh, more } = useBrokerRequests(props.sid, props.rid, toRef(props, 'finished'))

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
</script>
<template>
  <details class="panel @container" @toggle.self="open = ($event.target as HTMLDetailsElement).open">
    <summary class="caps cursor-pointer px-6 py-4 font-semibold">{{ t('broker.title') }}</summary>
    <div v-if="open" class="border-t border-line">
      <div class="flex flex-wrap items-center gap-4 p-4">
        <select v-model="service" class="field max-w-full @sm:w-auto" :aria-label="t('broker.service')">
          <option value="">{{ t('broker.all') }}</option>
          <option v-for="[id, code] in services" :key="id" :value="id">{{ code }}</option>
          <option value="custom">{{ t('broker.byId') }}</option>
        </select>
        <input
          v-if="service === 'custom'" v-model.trim="uuid" class="field min-w-0 @sm:max-w-sm" :placeholder="t('broker.byId')"
          :aria-label="t('broker.byId')" :aria-invalid="invalid"
        >
        <label class="flex items-center gap-2 text-sm"><input v-model="errorsOnly" type="checkbox">{{ t('broker.errors') }}</label>
        <RefreshStatus v-if="!invalid" class="ml-auto" :updated-at="updatedAt" :disconnected="disconnected" :pending="pending" @refresh="refresh" />
      </div>
      <p v-if="invalid" class="px-4 pb-4 text-sm text-muted">{{ t('broker.enterId') }}</p>
      <PageState v-else-if="!updatedAt" :loading="pending" :error="error" @retry="refresh" />
      <EmptyState v-else-if="!items.length" :title="t('broker.empty')" />
      <template v-else>
        <div v-if="cursor" class="border-t border-line p-4 text-center">
          <button class="button" :disabled="pending" @click="more">{{ t('broker.more') }}</button>
        </div>
        <div class="request-grid caps hidden text-[11px] text-muted @2xl:grid" aria-hidden="true">
          <span>{{ t('broker.time') }}</span><span>{{ t('broker.service') }}</span>
          <span>{{ t('broker.request') }}</span><span>{{ t('broker.result') }}</span>
          <span class="text-right">{{ t('broker.duration') }}</span>
        </div>
        <details v-for="row in items" :key="row.id" class="group border-t border-line">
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
          <div class="space-y-2 bg-surface px-4 py-3 font-mono text-xs">
            <p class="break-all font-code">{{ row.request_target ?? t('broker.hidden') }}</p>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
              <span class="flex min-w-0 items-center gap-2"><span class="break-all">{{ t('broker.id') }} {{ row.id }}</span><CopyButton :value="row.id" /></span>
              <span>{{ t('broker.phase') }} {{ row.phase }}</span>
              <time :datetime="row.started_at">{{ formatRequestTime(row.started_at, locale, timeZone, true) }}</time>
            </div>
          </div>
        </details>
      </template>
    </div>
  </details>
</template>
<style scoped>
.request-grid {
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem 0.75rem;
  padding: 0.75rem 1rem;
}
@container (min-width: 42rem) {
  .request-grid { grid-template-columns: 5rem min(11rem, 22%) minmax(0, 1fr) min(9rem, 16%) 6rem; }
}
</style>
