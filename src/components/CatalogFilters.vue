<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { CATALOG_ACTIVITY, type CatalogActivity } from '../composables/useCatalogList'
import SegmentedControl from './SegmentedControl.vue'
import SearchField from './SearchField.vue'
defineProps<{ activity: CatalogActivity }>()
const search = defineModel<string>('search', { required: true })
const emit = defineEmits<{ activity: [value: CatalogActivity]; search: [] }>()
const { t } = useI18n()
const options = computed(() => CATALOG_ACTIVITY.map((value) => ({ value, label: t(`templates.activity.${value}`) })))
</script>
<template>
  <div class="flex flex-wrap items-center gap-3">
    <SearchField v-model="search" :label="t('catalog.search')" @search="emit('search')" />
    <SegmentedControl :model-value="activity" :label="t('templates.activity.label')" :options="options" @update:model-value="emit('activity', $event)" />
  </div>
</template>
