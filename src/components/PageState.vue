<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ApiError } from '../api/client'
import EmptyState from './EmptyState.vue'
import SkeletonBlock from './SkeletonBlock.vue'
defineProps<{ loading: boolean; error: unknown }>()
defineEmits<{ retry: [] }>()
const { t } = useI18n()
</script>
<template>
  <div class="panel p-6">
    <div v-if="loading && !error" class="space-y-5" :aria-label="t('common.loading')">
      <SkeletonBlock width="40%" height="2rem" /><SkeletonBlock height="12rem" />
    </div>
    <div v-else role="alert">
      <EmptyState
        :title="t('common.requestFailed')"
        :hint="error instanceof ApiError ? t('common.serverHint', { message: error.message }) : t('common.retryHint')"
      >
        <button type="button" class="button" @click="$emit('retry')">{{ t('common.retry') }}</button>
      </EmptyState>
    </div>
  </div>
</template>
