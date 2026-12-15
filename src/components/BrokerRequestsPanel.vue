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
const { open, service, uuid, invalid, errorsOnly, services, items, incoming, cursor, pending, error,
  updatedAt, disconnected, refresh, more, reveal } = useBrokerRequests(props.sid, props.rid, toRef(props, 'finished'))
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
        <button v-if="incoming.length" class="button w-full" @click="reveal">{{ t('broker.new') }}</button>
        <div class="request-grid caps hidden text-[11px] text-muted @2xl:grid" aria-hidden="true">
          <span>{{ t('broker.time') }}</span><span>{{ t('broker.service') }}</span>
          <span>{{ t('broker.method') }}</span><span>{{ t('broker.result') }}</span>
          <span class="text-right">{{ t('broker.duration') }}</span>
        </div>
        <details v-for="row in items" :key="row.id" class="group border-t border-line">
          <summary class="request-grid grid cursor-pointer list-none font-mono text-xs hover:bg-surface-subtle">
            <span class="flex items-center gap-1">
              <ChevronRight class="size-3 shrink-0 group-open:rotate-90" aria-hidden="true" />
              <time :datetime="row.started_at">{{ formatRequestTime(row.started_at, locale, timeZone) }}</time>
            </span>
            <span class="break-all">{{ row.service_code ?? row.service_id }}</span>
            <span class="break-all">{{ row.method }}</span>
            <span class="col-span-2 @2xl:col-span-1" :class="{ 'text-danger-ink': row.outcome !== BrokerRequestOutcome.upstream || (row.http_status ?? 0) >= 400 }">
              {{ row.http_status === null ? '' : row.http_status + ' · ' }}{{ t(`broker.outcome.${row.outcome}`) }}
            </span>
            <span class="text-right">{{ formatMilliseconds(row.duration_ms, locale) }}</span>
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
        <div v-if="cursor" class="border-t border-line p-4 text-center">
          <button class="button" :disabled="pending" @click="more">{{ t('broker.more') }}</button>
        </div>
      </template>
    </div>
  </details>
</template>
<style scoped>
.request-grid {
  grid-template-columns: auto minmax(0, 1fr) minmax(4rem, auto);
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 0.75rem 1rem;
}
@container (min-width: 42rem) {
  .request-grid { grid-template-columns: 5.5rem minmax(0, 1fr) 4.5rem minmax(0, 1.2fr) 7rem; }
}
</style>
