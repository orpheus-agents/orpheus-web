<script setup lang="ts">
import { computed, nextTick, reactive, ref, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { BrokerRequest } from '../api/generated'
import { useBrokerRequests } from '../composables/useBrokerRequests'
import BrokerRequestBlock from './BrokerRequestBlock.vue'
import RefreshStatus from './RefreshStatus.vue'
import EmptyState from './EmptyState.vue'
import PageState from './PageState.vue'

const props = defineProps<{ sid: string; rid: string; finished: boolean }>()
const { t } = useI18n()
const { open, service, uuid, invalid, errorsOnly, services, items, cursor, pending, error,
  updatedAt, disconnected, refresh, more } = useBrokerRequests(props.sid, props.rid, toRef(props, 'finished'))

// A delayed insert must not move a focused row into a different component.
const blockKey = (id: string) => String(BigInt(id) / 25n)
const blocks = computed(() => {
  const groups = new Map<string, BrokerRequest[]>()
  for (const row of items.value) {
    const key = blockKey(row.id)
    const group = groups.get(key)
    if (group) group.push(row)
    else groups.set(key, [row])
  }
  return Array.from(groups)
})
// Keep both neighbours in the tab order even if the user scrolls away.
const focused = ref<string>()
const focusedIndex = computed(() => blocks.value.findIndex(([key]) => key === focused.value))
const expanded = reactive(new Set<string>())
watch([service, uuid, errorsOnly], () => expanded.clear())

function keepMounted(index: number) {
  // Tab and Shift+Tab can enter from either end of the feed.
  return index === 0 || index === blocks.value.length - 1
    || (focusedIndex.value >= 0 && Math.abs(index - focusedIndex.value) <= 1)
}

function leaveBlock(event: FocusEvent) {
  // Focusout fires before focusin. Keep the destination mounted during Tab.
  if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest('.request-block'))) {
    focused.value = undefined
  }
}

async function loadMore(event: MouseEvent) {
  if (pending.value) return
  const button = event.currentTarget as HTMLButtonElement
  const panel = button.closest('details')
  const start = items.value.length
  await more()
  const first = items.value[start]
  if (!first || event.detail !== 0 || !panel?.open) return
  // On the last page the button disappears. Respect Tab away during loading.
  if (document.activeElement !== button && (button.isConnected || document.activeElement !== document.body)) return
  focused.value = blockKey(first.id)
  await nextTick()
  panel.querySelector<HTMLElement>(`[data-request-id="${first.id}"]`)?.focus()
}

function toggleRow(id: string, isOpen: boolean) {
  if (isOpen) expanded.add(id)
  else expanded.delete(id)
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
        <div class="request-grid caps hidden text-[11px] text-muted @2xl:grid" aria-hidden="true">
          <span>{{ t('broker.time') }}</span><span>{{ t('broker.service') }}</span>
          <span>{{ t('broker.request') }}</span><span>{{ t('broker.result') }}</span>
          <span class="text-right">{{ t('broker.duration') }}</span>
        </div>
        <BrokerRequestBlock
          v-for="([key, block], index) in blocks" :key="key" :rows="block" :expanded="expanded"
          :keep-mounted="keepMounted(index)"
          @focusin="focused = key" @focusout="leaveBlock" @toggle-row="toggleRow"
        />
        <div v-if="cursor" class="border-t border-line p-4 text-center">
          <button class="button aria-disabled:opacity-50" :aria-disabled="pending" @click="loadMore">{{ t('broker.more') }}</button>
        </div>
      </template>
    </div>
  </details>
</template>
<style scoped>
:deep(.request-grid) {
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem 0.75rem;
  padding: 0.75rem 1rem;
}
@container (min-width: 42rem) {
  :deep(.request-grid) { grid-template-columns: 5rem min(11rem, 22%) minmax(0, 1fr) min(9rem, 16%) 6rem; }
}
</style>
