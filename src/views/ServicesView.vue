<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useServices } from '../composables/useServices'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import PageState from '../components/PageState.vue'
import SearchField from '../components/SearchField.vue'
import ServicesTable from '../components/ServicesTable.vue'
const { t } = useI18n()
const { data, pending, error, refresh, updatedAt, disconnected, search, items } = useServices()
</script>
<template>
  <div class="space-y-6">
    <PageHeader section="services" :updated-at="updatedAt" :disconnected="disconnected" :pending="pending" @refresh="refresh">
      <RouterLink :to="{ name: 'newService' }" class="button-primary">{{ t('services.add') }}</RouterLink>
    </PageHeader>
    <SearchField v-model="search" :label="t('services.search')" />
    <div v-if="data" class="panel overflow-hidden">
      <ServicesTable v-if="items.length" :services="items" />
      <EmptyState v-else-if="!search.trim()" :title="t('services.emptyTitle')" :hint="t('services.emptyHint')" />
      <EmptyState v-else :title="t('catalog.nothingFound')" :hint="t('catalog.emptyFiltered')">
        <button type="button" class="button" @click="search = ''">{{ t('catalog.showAll') }}</button>
      </EmptyState>
    </div>
    <PageState v-else :loading="pending" :error="error" @retry="refresh" />
  </div>
</template>
