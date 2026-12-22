<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import DescribedName from './DescribedName.vue'
import RefreshStatus from './RefreshStatus.vue'
/** The title of a list or an overview with its refresh state; the slot holds the main action. */
type Section = 'analytics' | 'sessions' | 'accounts' | 'profiles' | 'templates' | 'services'
defineProps<{ section: Section; updatedAt: string | null; disconnected: boolean; pending: boolean }>()
defineEmits<{ refresh: [] }>()
const { t } = useI18n()
</script>
<template>
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div class="section-title title-row">
      <h1>{{ t(`${section}.title`) }}</h1><span><DescribedName help :name="t('help.label')" :description="t(`help.${section}`)" /></span>
    </div>
    <div class="flex flex-wrap items-center gap-4">
      <RefreshStatus :updated-at="updatedAt" :disconnected="disconnected" :pending="pending" @refresh="$emit('refresh')" />
      <slot />
    </div>
  </div>
</template>
