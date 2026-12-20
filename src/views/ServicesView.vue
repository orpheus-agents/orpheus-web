<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useServices } from '../composables/useServices'
import EmptyState from '../components/EmptyState.vue'
import PageState from '../components/PageState.vue'
import RefreshStatus from '../components/RefreshStatus.vue'
const { t } = useI18n()
const router = useRouter()
const { data, pending, error, refresh, updatedAt, disconnected } = useServices()
const query = ref('')
const items = computed(() => {
  const text = query.value.toLowerCase().trim()
  return data.value?.items.filter(item => item.code.includes(text) || item.name.toLowerCase().includes(text)) ?? []
})
function open(id: string, event: MouseEvent) {
  if ((event.target as HTMLElement).closest('a, button') || window.getSelection()?.toString()) return
  const to = { name: 'service', params: { id } }
  if (event.metaKey || event.ctrlKey) window.open(router.resolve(to).href, '_blank', 'noopener')
  else void router.push(to)
}
</script>
<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="section-title">{{ t('services.title') }}</h1>
      <div class="flex flex-wrap items-center gap-4">
        <RefreshStatus :updated-at="updatedAt" :disconnected="disconnected" :pending="pending" @refresh="refresh" />
        <RouterLink :to="{ name: 'newService' }" class="button-primary">{{ t('services.add') }}</RouterLink>
      </div>
    </div>
    <label v-if="data?.items.length" class="block max-w-sm">
      <span class="field-label">{{ t('services.search') }}</span>
      <input v-model="query" type="search" class="field">
    </label>
    <div v-if="data" class="panel overflow-x-auto">
      <table v-if="items.length" class="data-table">
        <thead>
          <tr>
            <th>{{ t('services.name') }}</th><th>{{ t('services.code') }}</th>
            <th>{{ t('services.delivery') }}</th><th>{{ t('services.auth') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id" class="cursor-pointer" @click="open(item.id, $event)">
            <td><RouterLink :to="{ name: 'service', params: { id: item.id } }" class="font-semibold text-accent-ink hover:underline">{{ item.name }}</RouterLink></td>
            <td class="font-mono">{{ item.code }}</td>
            <td>{{ t(`services.${item.delivery}`) }}</td>
            <td>{{ item.broker ? item.broker.header ?? t(`services.${item.broker.auth}`) : t('common.notSet') }}</td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-else :title="t('services.noItems')" :hint="t(query ? 'services.noMatch' : 'services.start')" />
    </div>
    <PageState v-else :loading="pending" :error="error" @retry="refresh" />
  </div>
</template>
