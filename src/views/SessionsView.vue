<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PathsApiV1SessionsGetParametersQueryActivity as Activity } from '../api/generated'
import { useCatalogs } from '../composables/useCatalogs'
import { useSessions } from '../composables/useSessions'
import SessionsTable from '../components/SessionsTable.vue'
import PageState from '../components/PageState.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import SegmentedControl from '../components/SegmentedControl.vue'
const { t } = useI18n()
const {
  data, error, pending, stale, updatedAt, disconnected, refresh, fromLocal, toLocal, filters, filtered, statuses,
  apply, applyFilters, showAll, changeActivity, changePeriod, page, hasCursor, invalidCursor,
} = useSessions()
const activities = computed(() => [Activity.active, Activity.inactive].map((value) => ({ value, label: t(`sessions.${value}`) })))
const catalogs = useCatalogs()
const profileNames = computed(() => {
  const names = new Set(catalogs.profiles.value.keys())
  for (const session of data.value?.items ?? []) names.add(session.configuration.agent.profile)
  if (filters.profile) names.add(filters.profile)
  return [...names].sort()
})
</script>
<template>
  <div class="space-y-6">
    <PageHeader section="sessions" :updated-at="updatedAt" :disconnected="(disconnected && !invalidCursor) || catalogs.disconnected.value" :pending="pending" @refresh="refresh(); catalogs.refresh()" />
    <SegmentedControl :model-value="filters.activity" :label="t('sessions.activity')" :options="activities" @update:model-value="changeActivity" />
    <form class="filters" @submit.prevent="apply()">
      <label><span class="field-label">{{ t('filters.namespace') }}</span><input
        v-model="filters.namespace"
        :aria-label="t('filters.namespace')"
        class="field"
        :placeholder="t('filters.contains')"
        @keydown.enter.prevent="applyFilters"
      ></label>
      <label><span class="field-label">{{ t('filters.externalKey') }}</span><input
        v-model="filters.external_key"
        :aria-label="t('filters.externalKey')"
        class="field"
        :placeholder="t('filters.exactKey')"
        @keydown.enter.prevent="applyFilters"
        @change="applyFilters"
      ></label>
      <label><span class="field-label">{{ t('filters.profile') }}</span><select v-model="filters.profile" :aria-label="t('filters.profile')" class="field" @change="applyFilters">
        <option value="">{{ t('filters.allProfiles') }}</option>
        <option v-for="name in profileNames" :key="name" :value="name">{{ name }}</option>
      </select></label>
      <label><span class="field-label">{{ t('profiles.model') }}</span><input
        v-model="filters.model"
        :aria-label="t('profiles.model')"
        class="field"
        :placeholder="t('filters.contains')"
        @keydown.enter.prevent="applyFilters"
      ></label>
      <label><span class="field-label">{{ t('sessions.status') }}</span><select v-model="filters.status" :aria-label="t('sessions.status')" class="field" @change="applyFilters">
        <option value="">{{ t('filters.allStatuses') }}</option>
        <option v-for="value in statuses" :key="value" :value="value">
          {{ t(`status.${value}`) }}
        </option>
      </select></label>
      <label v-if="filters.activity === Activity.inactive"><span class="field-label">{{ t('filters.period') }}</span><select v-model="filters.period" :aria-label="t('filters.period')" class="field" @change="changePeriod">
        <option v-for="period in ['all', '24h', '7d', '30d', 'custom']" :key="period" :value="period">
          {{ t(`period.${period}`) }}
        </option>
      </select></label>
      <template v-if="filters.activity === Activity.inactive && filters.period === 'custom'">
        <label><span class="field-label">{{ t('filters.from') }}</span><input v-model="fromLocal" type="datetime-local" class="field" required :max="toLocal || undefined"></label><label><span class="field-label">{{ t('filters.to') }}</span><input v-model="toLocal" type="datetime-local" class="field" required :min="fromLocal || undefined"></label>
        <!-- The two ends make sense only together, so they are applied on request. -->
        <button class="button" type="submit">{{ t('filters.apply') }}</button>
      </template>
    </form>
    <div v-if="invalidCursor" class="panel" role="alert">
      <EmptyState :title="t('templates.invalidCursorTitle')" :hint="t('templates.invalidCursorHint')">
        <button type="button" class="button" @click="page()">{{ t('templates.firstPage') }}</button>
      </EmptyState>
    </div>
    <div v-else-if="data" class="panel overflow-hidden transition-opacity" :class="{ 'opacity-50': stale }" :aria-busy="stale || undefined">
      <SessionsTable v-if="data.items.length" :sessions="data.items" :profiles="catalogs.profiles.value" />
      <EmptyState v-else-if="filtered" :title="t('catalog.nothingFound')" :hint="t('catalog.emptyFiltered')">
        <button type="button" class="button" @click="showAll">{{ t('catalog.showAll') }}</button>
      </EmptyState>
      <EmptyState v-else :title="t(`sessions.empty.${filters.activity}.title`)" :hint="t(`sessions.empty.${filters.activity}.hint`)" />
      <div v-if="data.items.length || hasCursor" class="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-4">
        <p class="font-mono text-xs text-muted">{{ t('sessions.shown', data.items.length) }}</p>
        <div v-if="hasCursor || data.next_cursor" class="flex flex-wrap gap-3">
          <button v-if="hasCursor" class="button" @click="page()">{{ t('common.firstPage') }}</button><button class="button" :disabled="!data.next_cursor || pending" @click="page(data.next_cursor)">
            {{ t('common.nextPage') }}
          </button>
        </div>
      </div>
    </div>
    <PageState v-else :loading="pending" :error="error" @retry="refresh" />
  </div>
</template>
