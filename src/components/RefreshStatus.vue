<script setup lang="ts">
import { RefreshCw } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import RelativeTime from './RelativeTime.vue'
// `compact` keeps only the marker of a healthy update on narrow screens; reconnecting stays spelled out.
defineProps<{ updatedAt: string | null; disconnected: boolean; pending: boolean; disabled?: boolean; compact?: boolean }>()
defineEmits<{ refresh: [] }>()
const { t } = useI18n()
</script>
<template>
  <div class="flex flex-wrap items-center gap-3 font-mono text-xs text-muted" role="status">
    <span v-if="disconnected" class="flex items-center gap-2"><span class="marker border border-muted" aria-hidden="true" />{{ t('common.reconnecting') }}</span>
    <span v-if="updatedAt" class="flex items-center gap-2"><span v-if="!disconnected" class="marker bg-accent" aria-hidden="true" /><span :class="{ 'max-sm:sr-only': compact && !disconnected }">{{ t('common.updated') }}
      <RelativeTime :timestamp="updatedAt" /></span></span>
    <button class="icon-button" :disabled="pending || disabled" :aria-label="t('common.refresh')" @click="$emit('refresh')">
      <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': pending }" aria-hidden="true" />
    </button>
  </div>
</template>
