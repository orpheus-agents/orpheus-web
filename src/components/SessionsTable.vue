<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { SessionListItem } from '../api/generated'
import type { CatalogDescriptions } from '../composables/useCatalogs'
import { useRowLink } from '../composables/useRowLink'
import { formatCompactNumber, formatNumber } from '../format'
import DescribedName from './DescribedName.vue'
import StatusBadge from './StatusBadge.vue'
import RelativeTime from './RelativeTime.vue'
defineProps<{ sessions: SessionListItem[]; profiles?: CatalogDescriptions }>()
const { t, locale } = useI18n()
const open = useRowLink()
</script>
<template>
  <!-- Phones: the source goes under the session and the last run under the status. Tokens and then the profile appear as the page widens.
       The flexible column takes what the others leave and truncates. -->
  <div class="overflow-x-auto">
    <table class="data-table">
      <thead>
        <tr>
          <th>{{ t('sessions.session') }}</th>
          <th class="max-sm:hidden">{{ t('sessions.context') }}</th>
          <th class="max-lg:hidden">{{ t('sessions.profile') }}</th>
          <th>{{ t('sessions.status') }}</th>
          <th class="max-sm:hidden">{{ t('sessions.lastRun') }}</th>
          <th class="text-right max-md:hidden">{{ t('sessions.tokens') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="session in sessions" :key="session.id" class="cursor-pointer" @click="open(`/sessions/${session.id}`, $event)">
          <td class="max-sm:w-full max-sm:max-w-0">
            <RouterLink
              :to="`/sessions/${session.id}`"
              class="font-mono text-[13px] font-semibold text-accent-ink hover:underline"
              :title="session.id"
            >
              {{ session.id.slice(0, 8) }}
            </RouterLink>
            <div class="mt-1 text-xs sm:hidden">
              <p class="truncate" :title="session.namespace ?? undefined">{{ session.namespace ?? t('common.notSet') }}</p>
              <p class="truncate font-mono text-muted" :title="session.external_key ?? undefined">{{ session.external_key ?? t('common.notSet') }}</p>
            </div>
          </td>
          <td class="max-w-xs max-lg:w-full max-lg:max-w-0 max-sm:hidden">
            <p class="truncate font-medium" :title="session.namespace ?? undefined">
              {{ session.namespace ?? t('common.notSet') }}
            </p>
            <p class="mt-1 truncate font-mono text-xs text-muted" :title="session.external_key ?? undefined">
              {{ session.external_key ?? t('common.notSet') }}
            </p>
          </td>
          <td class="max-lg:hidden">
            <p><DescribedName :name="session.configuration.agent.profile" :description="profiles?.get(session.configuration.agent.profile)" /></p>
            <p class="mt-1 whitespace-nowrap font-mono text-xs text-muted">{{ session.configuration.agent.model }}</p>
          </td>
          <td>
            <StatusBadge :value="session.status" />
            <p v-if="session.phase" class="mt-1 text-xs text-muted">{{ t(`phase.${session.phase}`) }}</p>
            <p class="mt-1 whitespace-nowrap font-mono text-xs text-muted sm:hidden"><RelativeTime :timestamp="session.last_run_created_at" /></p>
          </td>
          <td class="whitespace-nowrap font-mono text-xs text-muted max-sm:hidden">
            <RelativeTime :timestamp="session.last_run_created_at" />
          </td>
          <td class="text-right font-mono text-[13px] tabular-nums max-md:hidden" :title="formatNumber(session.usage.total_tokens, locale)">
            {{ formatCompactNumber(session.usage.total_tokens, locale) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
