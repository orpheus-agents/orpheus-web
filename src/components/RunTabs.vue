<script setup lang="ts">
import { computed, toRef, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronRight, ChevronsLeft } from 'lucide-vue-next'
import type { Run } from '../api/generated'
import { useRuns } from '../composables/useRuns'
import StatusBadge from './StatusBadge.vue'
import RelativeTime from './RelativeTime.vue'
import PageState from './PageState.vue'
import SkeletonBlock from './SkeletonBlock.vue'
const props = defineProps<{ sid: string; selected: string; current?: Run | null; latest?: string | null }>()
const { t } = useI18n()
const route = useRoute()
const { data, error, pending, stale, refresh, cursor } = useRuns(toRef(props, 'sid'))
// A shared link can open a run outside the visible page.
const tabs = computed(() => {
  const page = data.value?.items ?? []
  const current = props.current
  if (!current || current.id !== props.selected) return page
  const index = page.findIndex(item => item.id === current.id)
  return index < 0 ? [current, ...page] : page.map(item => item.id === current.id ? current : item)
})
const list = useTemplateRef<HTMLElement>('list')
// Paging can move the selected link. Routine polling at the same position keeps manual scrolling.
const selectedIndex = computed(() => tabs.value.findIndex(item => item.id === props.selected))
function revealSelected() {
  const box = list.value
  const tab = box?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!box || !tab || box.scrollWidth <= box.clientWidth) return
  const left = tab.getBoundingClientRect().left - box.getBoundingClientRect().left
  if (left < 0) box.scrollLeft += left
  else if (left + tab.offsetWidth > box.clientWidth) box.scrollLeft += left + tab.offsetWidth - box.clientWidth
}
// A page replacement clears stale even when the open run stays at index zero.
watch([() => props.selected, selectedIndex, stale], () => {
  if (!stale.value) revealSelected()
}, { flush: 'post' })
watch(list, (box, _, onCleanup) => {
  if (!box || typeof ResizeObserver === 'undefined') return
  const observer = new ResizeObserver(revealSelected)
  observer.observe(box)
  onCleanup(() => observer.disconnect())
})
</script>
<template>
  <nav class="min-w-0" :aria-label="t('run.list')">
    <div class="flex h-10 items-center justify-between gap-3 xl:h-14 xl:border-x xl:border-t xl:border-line xl:bg-surface-raised xl:px-5">
      <h2 class="caps text-muted xl:font-semibold xl:text-ink">{{ t('run.list') }}</h2>
      <RouterLink
        v-if="latest && selected !== latest" :to="{ path: `/sessions/${sid}`, query: route.query }"
        class="ml-auto text-xs text-accent-ink hover:underline"
      >
        {{ t('run.showLatest') }}
      </RouterLink>
      <div v-if="data && (cursor || data.next_cursor)" class="flex items-center">
        <button v-if="cursor" class="icon-button" :aria-label="t('common.firstPage')" @click="cursor = undefined">
          <ChevronsLeft class="h-4 w-4" aria-hidden="true" />
        </button><button class="icon-button" :disabled="!data.next_cursor || pending" :aria-label="t('common.nextPage')" @click="cursor = data.next_cursor ?? undefined">
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
    <div v-if="tabs.length" ref="list" class="run-tabs">
      <RouterLink
        v-for="run in tabs" :key="run.id" :to="{ path: `/sessions/${sid}/runs/${run.id}`, query: route.query }"
        class="run-tab" :class="{ selected: run.id === selected }" :aria-current="run.id === selected ? 'page' : undefined"
      >
        <span class="min-w-0 text-xs"><span class="block font-mono font-semibold">{{ t('run.title', { number: run.number }) }}</span><RelativeTime class="mt-1 hidden text-muted xl:block" :timestamp="run.created_at" /></span><StatusBadge :value="run.status" />
      </RouterLink>
    </div>
    <!-- One tab-sized placeholder keeps the run details from moving up and down on the first load. -->
    <div v-else-if="!data && !error" class="run-tabs" :aria-label="t('common.loading')">
      <span class="run-tab selected"><SkeletonBlock width="5rem" height="0.75rem" /><SkeletonBlock width="7rem" height="0.75rem" /></span>
    </div>
    <PageState v-if="!data && error" :loading="false" :error="error" @retry="refresh" />
  </nav>
</template>
<style scoped>
/* Narrow screens: a strip of tabs on top of the run panel; the selected tab opens into it. */
.run-tabs { display: flex; overflow-x: auto; }
.run-tabs::after { content: ''; flex: 1 0 0; border-bottom: 1px solid var(--color-line); }
.run-tab {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.625rem 1rem;
  border: 1px solid var(--color-line);
  border-left-width: 0;
  outline-offset: -2px;
}
.run-tab:first-child { border-left-width: 1px; }
.run-tab:hover { background: var(--color-surface-subtle); }
.run-tab.selected { background: var(--color-surface-raised); border-bottom-color: transparent; }

/* Two columns: tabs to the right of the panel. The selected tab bridges the column gap
   (1.5rem, `xl:gap-x-6` in SessionView) and both borders, so it reads as part of the panel. */
@media (width >= 80rem) {
  .run-tabs { flex-direction: column; overflow: visible; border: 1px solid var(--color-line); border-top-width: 0; }
  .run-tabs::after { display: none; }
  .run-tab, .run-tab:first-child {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1.25rem;
    border-width: 1px 0 0;
  }
  .run-tab.selected { position: relative; }
  /* Above the panel column even while it is dimmed (opacity) during a run switch. */
  .run-tab.selected::before {
    content: '';
    position: absolute;
    z-index: 1;
    top: -1px;
    bottom: -1px;
    right: 100%;
    width: calc(1.5rem + 2px);
    border-block: 1px solid var(--color-line);
    background: var(--color-surface-raised);
  }
}
</style>
