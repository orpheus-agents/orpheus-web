<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { useResource } from '../composables/useResource'
import { sectionLinks } from '../router'
import BackLink from './BackLink.vue'
import EmptyState from './EmptyState.vue'
import PageState from './PageState.vue'
import RefreshStatus from './RefreshStatus.vue'
/** The shell of a settings record: a new one has a `title` only, a stored one follows its `resource`. */
defineProps<{
  kind: 'accounts' | 'profiles' | 'templates' | 'services'
  title?: string
  resource?: Omit<ReturnType<typeof useResource<unknown, string | null>>, 'data'>
}>()
const { t } = useI18n()
</script>
<template>
  <div class="space-y-6">
    <div class="flex min-h-8 items-center justify-between gap-4">
      <BackLink :to="sectionLinks[kind]">{{ t(`${kind}.back`) }}</BackLink>
      <RefreshStatus
        v-if="resource && !resource.missing.value" compact :updated-at="resource.updatedAt.value" :disconnected="resource.disconnected.value"
        :pending="resource.pending.value" @refresh="resource.refresh"
      />
    </div>
    <div v-if="resource?.missing.value" class="panel" role="alert">
      <EmptyState :title="t(`${kind}.notFoundTitle`)" :hint="t(`${kind}.notFoundHint`)">
        <RouterLink :to="sectionLinks[kind]" class="button">{{ t(`${kind}.back`) }}</RouterLink>
      </EmptyState>
    </div>
    <template v-else-if="title !== undefined">
      <h1 class="font-display text-2xl font-bold tracking-title wrap-anywhere sm:text-3xl">{{ title }}</h1>
      <!-- A new record keeps the empty column, so its form does not move once the record exists. -->
      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div class="min-w-0 space-y-5"><slot /></div>
        <aside v-if="$slots.aside" class="min-w-0 space-y-5"><slot name="aside" /></aside>
      </div>
    </template>
    <PageState v-else-if="resource" :loading="resource.pending.value" :error="resource.error.value" @retry="resource.refresh" />
  </div>
</template>
