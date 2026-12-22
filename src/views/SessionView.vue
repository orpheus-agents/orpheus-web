<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCatalogs } from '../composables/useCatalogs'
import { useSession } from '../composables/useSession'
import { useTemplateReference } from '../composables/useTemplate'
import { sectionLinks } from '../router'
import { formatCompactNumber, formatNumber, shortenKey } from '../format'
import BackLink from '../components/BackLink.vue'
import EmptyState from '../components/EmptyState.vue'
import CopyButton from '../components/CopyButton.vue'
import DescribedName from '../components/DescribedName.vue'
import StatusBadge from '../components/StatusBadge.vue'
import SessionInfo from '../components/SessionInfo.vue'
import RunDetails from '../components/RunDetails.vue'
import RunTabs from '../components/RunTabs.vue'
import RunPanel from '../components/RunPanel.vue'
import PageState from '../components/PageState.vue'
import RefreshStatus from '../components/RefreshStatus.vue'
import ErrorDetails from '../components/ErrorDetails.vue'
import TokenUsageBreakdown from '../components/TokenUsageBreakdown.vue'
const { t, locale } = useI18n()
const props = defineProps<{ sid: string; rid?: string }>()
const sid = computed(() => props.sid.toLowerCase())
const rid = computed(() => props.rid?.toLowerCase())
const { data, missing, run, runError, runMissing, runPending, runStale, sessionPending, selected, error, pending, updatedAt, disconnected, refresh } = useSession(sid, rid)
const catalogs = useCatalogs(() => data.value ? [data.value.configuration.agent.profile] : [])
const template = useTemplateReference(() => data.value?.configuration.sandbox.template)
const catalogsDisconnected = computed(() => catalogs.disconnected.value || template.disconnected.value)
function refreshAll() {
  void refresh()
  catalogs.refresh()
  void template.refresh()
}
</script>
<template>
  <div class="space-y-6">
    <div class="flex min-h-8 items-center justify-between gap-4">
      <BackLink :to="sectionLinks.sessions">{{ t('session.back') }}</BackLink>
      <RefreshStatus v-if="!missing" compact :updated-at="updatedAt" :disconnected="disconnected || catalogsDisconnected" :pending="pending" @refresh="refreshAll" />
    </div>
    <div v-if="missing" class="panel" role="alert">
      <EmptyState :title="t('session.notFoundTitle')" :hint="t('session.notFoundHint')">
        <RouterLink :to="sectionLinks.sessions" class="button">{{ t('session.back') }}</RouterLink>
      </EmptyState>
    </div>
    <template v-else-if="data">
      <div>
        <p class="font-mono text-xs text-muted">{{ data.namespace ?? t('session.noNamespace') }}</p>
        <div class="title-row mt-2 font-display text-2xl font-bold tracking-title sm:text-3xl" :style="{ '--controls': data.external_key ? 2 : 1 }">
          <h1 class="wrap-anywhere" :title="data.external_key ?? undefined">{{ data.external_key ? shortenKey(data.external_key) : data.id.slice(0, 8) }}</h1><span>
            <CopyButton v-if="data.external_key" :value="data.external_key" />
            <DescribedName help :name="t('help.label')" :description="t('help.session')" />
          </span>
        </div>
        <p class="mt-2 flex items-center gap-2 break-all font-mono text-xs text-muted">
          {{ data.id }}<CopyButton :value="data.id" />
        </p>
        <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
          <StatusBadge :value="data.status" /><span :title="formatNumber(data.usage.total_tokens, locale)">{{
            t('session.totalTokens', { value: formatCompactNumber(data.usage.total_tokens, locale) })
          }}</span>
        </p>
        <TokenUsageBreakdown :usage="data.usage" compact class="mt-3 max-w-sm" />
      </div>
      <ErrorDetails v-if="data.error" :error="data.error" />
      <!-- Runs come first: they switch the panel. On wide screens they sit to its right, above the run details. -->
      <div class="grid items-start xl:grid-cols-[minmax(0,1fr)_360px] xl:grid-rows-[auto_1fr] xl:gap-x-6">
        <RunTabs class="xl:col-start-2 xl:row-start-1" :sid="sid" :selected="selected ?? ''" :current="run" :latest="data.last_run_id" />
        <div
          class="flex min-w-0 flex-col transition-opacity xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:self-stretch"
          :class="{ 'opacity-50': runStale }" :aria-busy="runStale || undefined" :inert="runStale"
        >
          <RunPanel v-if="run" :key="run.id" class="flex-1 max-xl:border-t-0" :sid="sid" :run="run" :stale="runStale" @changed="refresh" />
          <div v-else-if="runMissing" class="panel max-xl:border-t-0" role="alert">
            <EmptyState :title="t('run.notFoundTitle')" :hint="t('run.notFoundHint')">
              <RouterLink :to="`/sessions/${sid}`" class="button">{{ t('run.showLatest') }}</RouterLink>
            </EmptyState>
          </div>
          <PageState v-else class="max-xl:border-t-0" :loading="runPending" :error="runError" @retry="refresh" />
        </div>
        <aside class="mt-5 min-w-0 space-y-5 xl:col-start-2 xl:row-start-2">
          <RunDetails v-if="run" :key="run.id" :run="run" class="transition-opacity" :class="{ 'opacity-50': runStale }" :aria-busy="runStale || undefined" :inert="runStale" />
          <SessionInfo
            :session="data" :profiles="catalogs.profiles.value" :template="template.template.value"
          />
        </aside>
      </div>
    </template>
    <PageState v-else :loading="sessionPending" :error="error" @retry="refresh" />
  </div>
</template>
