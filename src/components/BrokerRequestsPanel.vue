<script setup lang="ts">
import { computed, nextTick, reactive, ref, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { BrokerRequest } from '../api/generated'
import { useBrokerRequests } from '../composables/useBrokerRequests'
import BrokerRequestBlock from './BrokerRequestBlock.vue'
import RefreshStatus from './RefreshStatus.vue'
import EmptyState from './EmptyState.vue'
import PageState from './PageState.vue'

// `actions` is the header slot of the run panel; the active tab shows its refresh state there.
const props = defineProps<{ sid: string; rid: string; finished: boolean; active: boolean; actions: HTMLElement | null }>()
const { t } = useI18n()
const { service, uuid, invalid, errorsOnly, filtered, showAll, services, items, cursor, pending, stale, error,
  updatedAt, disconnected, refresh, more } = useBrokerRequests(props.sid, props.rid, toRef(props, 'finished'), toRef(props, 'active'))
const root = ref<HTMLElement>()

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
// Keep expanded rows at their original height until the replacement arrives.
watch(stale, (retained) => {
  if (!retained) expanded.clear()
})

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

function loadMore(event: MouseEvent) {
  if (pending.value) return
  const button = event.currentTarget as HTMLButtonElement
  const keyboard = event.detail === 0
  more((id) => {
    // Check focus before Vue removes the button on the final page.
    if (!keyboard || document.activeElement !== button) return
    focused.value = blockKey(id)
    void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-request-id="${id}"]`)?.focus())
  })
}

function toggleRow(id: string, isOpen: boolean) {
  if (isOpen) expanded.add(id)
  else expanded.delete(id)
}
</script>
<template>
  <div ref="root" class="@container" :aria-busy="(stale && pending) || undefined">
    <Teleport v-if="active && actions" :to="actions">
      <RefreshStatus compact :updated-at="updatedAt" :disconnected="disconnected" :pending="pending" :disabled="invalid" @refresh="refresh" />
    </Teleport>
    <div class="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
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
    </div>
    <p v-if="invalid" class="px-5 pb-4 text-sm text-muted sm:px-6">{{ t('broker.enterId') }}</p>
    <PageState v-if="!updatedAt && !invalid" class="border-x-0 border-b-0" :loading="pending" :error="error" @retry="refresh" />
    <div v-if="updatedAt" class="transition-opacity motion-reduce:duration-0" :class="{ 'delay-150 opacity-50': stale }" :inert="stale || undefined">
      <EmptyState v-if="!items.length && filtered" class="border-t border-line" :title="t('catalog.nothingFound')" :hint="t('catalog.emptyFiltered')">
        <button type="button" class="button" @click="showAll">{{ t('catalog.showAll') }}</button>
      </EmptyState>
      <EmptyState v-else-if="!items.length" class="border-t border-line" :title="t('broker.empty')" />
      <div v-else class="request-grid caps hidden border-t border-line text-[11px] text-muted @2xl:grid" aria-hidden="true">
        <span>{{ t('broker.time') }}</span><span>{{ t('broker.service') }}</span>
        <span>{{ t('broker.request') }}</span><span>{{ t('broker.result') }}</span>
        <span class="text-right">{{ t('broker.duration') }}</span>
      </div>
      <BrokerRequestBlock
        v-for="([key, block], index) in blocks" :key="key" :rows="block" :expanded="expanded"
        :keep-mounted="keepMounted(index)" :active="active"
        @focusin="focused = key" @focusout="leaveBlock" @toggle-row="toggleRow"
      />
      <div v-if="cursor" class="border-t border-line p-4 text-center">
        <button class="button" :class="{ 'opacity-50': pending && !stale }" :aria-disabled="pending || stale" @click="loadMore">{{ t('broker.more') }}</button>
      </div>
    </div>
  </div>
</template>
<style scoped>
:deep(.request-grid) {
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem 0.75rem;
  padding: 0.75rem 1.25rem;
}
@container (min-width: 42rem) {
  :deep(.request-grid) { grid-template-columns: 5rem min(11rem, 22%) minmax(0, 1fr) min(9rem, 16%) 6rem; padding-inline: 1.5rem; }
}
</style>
