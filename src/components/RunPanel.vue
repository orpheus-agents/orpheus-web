<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Run } from '../api/generated'
import { RUN_TABS, useRunTab, type RunTab } from '../composables/useRunTab'
import HistoryPanel from './HistoryPanel.vue'
import BrokerRequestsPanel from './BrokerRequestsPanel.vue'
defineProps<{ sid: string; run: Run; stale?: boolean }>()
defineEmits<{ changed: [] }>()
const { t } = useI18n()
const { tab, select } = useRunTab()
const panel = useTemplateRef<HTMLElement>('panel')
const header = useTemplateRef<HTMLElement>('header')
const actions = useTemplateRef<HTMLElement>('actions')
// The conversation streams from the start. The broker feed mounts on its first visit and then keeps
// its pages and expanded rows while hidden, polling only while it is shown.
const brokerMounted = ref(tab.value === 'broker')
watch(tab, (value) => { if (value === 'broker') brokerMounted.value = true })
const label = (item: RunTab) => (item === 'dialog' ? t('history.title') : t('broker.tab'))

function revealFocus(previousHeight = 0) {
  const target = document.activeElement
  if (!header.value || !target?.matches(':focus-visible') || !panel.value?.contains(target) || header.value.contains(target)) return
  const rect = target.getBoundingClientRect()
  const edge = header.value.getBoundingClientRect()
  // Don't pull readers back to a control they already scrolled past.
  if (rect.bottom <= edge.top + previousHeight) return
  const gap = rect.top - edge.bottom
  if (gap < 4) window.scrollBy({ top: gap - 4 })
}
function onFocus() {
  requestAnimationFrame(() => revealFocus())
}
watch(header, (element, _, onCleanup) => {
  if (!element || typeof ResizeObserver === 'undefined') return
  let height = element.offsetHeight
  const observer = new ResizeObserver(() => {
    const previous = height
    height = element.offsetHeight
    // Let WebKit finish scroll anchoring after the status wraps.
    if (height > previous) requestAnimationFrame(() => revealFocus(previous))
  })
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})
function choose(item: RunTab) {
  if (item === tab.value) return
  // With the header pinned, start the next view at its top instead of mid-way through a shorter list.
  const top = panel.value?.getBoundingClientRect().top ?? 0
  if (top < 0) window.scrollBy({ top })
  select(item)
}
function move(event: KeyboardEvent) {
  const index = RUN_TABS.indexOf(tab.value)
  const target = ({ ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: RUN_TABS.length - 1 } as Record<string, number>)[event.key]
  if (target === undefined) return
  event.preventDefault()
  const next = RUN_TABS[(target + RUN_TABS.length) % RUN_TABS.length]
  choose(next)
  panel.value?.querySelector<HTMLElement>(`#run-tab-${next}`)?.focus()
}
</script>
<template>
  <section ref="panel" class="panel min-w-0" @focusin="onFocus">
    <div ref="header" class="sticky top-0 z-10 flex flex-wrap-reverse items-stretch gap-x-6 border-b border-line bg-surface-raised px-5 sm:px-6">
      <div role="tablist" class="-mb-px flex gap-6" :aria-label="t('run.views')" @keydown="move">
        <button
          v-for="item in RUN_TABS" :id="`run-tab-${item}`" :key="item" type="button" role="tab"
          class="subnav-link h-14" :class="{ selected: tab === item }" :aria-selected="tab === item"
          :aria-controls="`run-panel-${item}`" :tabindex="tab === item ? 0 : -1" @click="choose(item)"
        >
          {{ label(item) }}
        </button>
      </div>
      <div ref="actions" class="ml-auto flex min-h-12 items-center" />
    </div>
    <div
      v-show="tab === 'dialog'" id="run-panel-dialog" role="tabpanel" aria-labelledby="run-tab-dialog"
      tabindex="0" class="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
    >
      <HistoryPanel :sid="sid" :rid="run.id" :active="!stale && tab === 'dialog'" :actions="actions" @changed="!stale && $emit('changed')" />
    </div>
    <div v-show="tab === 'broker'" id="run-panel-broker" role="tabpanel" aria-labelledby="run-tab-broker">
      <BrokerRequestsPanel
        v-if="brokerMounted" :sid="sid" :rid="run.id" :finished="run.finished_at !== null"
        :active="!stale && tab === 'broker'" :actions="actions"
      />
    </div>
  </section>
</template>
