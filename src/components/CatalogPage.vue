<script setup lang="ts" generic="T">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RouteLocationRaw } from 'vue-router'
import type { useCatalogList } from '../composables/useCatalogList'
import SearchField from './SearchField.vue'
import CatalogFilters from './CatalogFilters.vue'
import CatalogPager from './CatalogPager.vue'
import EmptyState from './EmptyState.vue'
import PageHeader from './PageHeader.vue'
import PageState from './PageState.vue'
/** A paged catalog with activity and name filters. `cards` lays the items out as separate panels. */
const props = defineProps<{ kind: 'accounts' | 'profiles' | 'templates' | 'services'; add: RouteLocationRaw; list: ReturnType<typeof useCatalogList<{ items: T[]; next_cursor: string | null; prev_cursor: string | null }>>; disconnected?: boolean; cards?: boolean }>()
const emit = defineEmits<{ refresh: [] }>()
const { t } = useI18n()
const { data, error, pending, stale, updatedAt, disconnected: offline, refresh, filters, state, invalidCursor, filtered } = props.list
const empty = computed(() => {
  if (data.value?.prev_cursor || data.value?.next_cursor) return { title: t('catalog.emptyPage') }
  if (!filtered.value) return { title: t(`${props.kind}.emptyTitle`), hint: t(`${props.kind}.emptyHint`) }
  if (state.value.search.trim()) return { title: t('catalog.nothingFound'), hint: t('catalog.emptyFiltered') }
  return state.value.activity === 'true' ? { title: t('catalog.noActive'), hint: t(`${props.kind}.emptyHint`) } : { title: t('catalog.noInactive') }
})
function refreshAll() { void refresh(); emit('refresh') }
</script>
<template>
  <div class="space-y-6">
    <PageHeader :section="kind" :updated-at="updatedAt" :disconnected="(offline && !invalidCursor) || !!disconnected" :pending="pending" @refresh="refreshAll">
      <RouterLink :to="add" class="button-primary">{{ t(`${kind}.add`) }}</RouterLink>
    </PageHeader>
    <slot name="hint" />
    <SearchField v-if="kind === 'services'" v-model="filters.search" :label="t('services.search')" @search="list.search" />
    <CatalogFilters v-else v-model:search="filters.search" :activity="state.activity" @activity="list.changeActivity" @search="list.search" />
    <div v-if="invalidCursor" class="panel" role="alert">
      <EmptyState :title="t('templates.invalidCursorTitle')" :hint="t('templates.invalidCursorHint')">
        <button type="button" class="button" @click="list.firstPage">{{ t('templates.firstPage') }}</button>
      </EmptyState>
    </div>
    <div v-else-if="data" class="transition-opacity" :class="[cards && data.items.length ? 'space-y-5' : 'panel overflow-hidden', { 'opacity-50': stale }]" :aria-busy="stale || undefined">
      <slot v-if="data.items.length" :items="data.items" />
      <EmptyState v-else :title="empty.title" :hint="empty.hint">
        <button v-if="filtered" type="button" class="button" @click="list.showAll">{{ t('catalog.showAll') }}</button>
      </EmptyState>
      <CatalogPager
        :class="cards && data.items.length ? 'pt-5' : 'border-t border-line px-4 py-4'"
        :limit="state.limit" :page="state.page" :next-cursor="data.next_cursor" :prev-cursor="data.prev_cursor" :pending="pending"
        @limit="list.changeLimit" @next="list.next" @previous="list.previous"
      />
    </div>
    <PageState v-else :loading="pending" :error="error" @retry="refresh" />
  </div>
</template>
