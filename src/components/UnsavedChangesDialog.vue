<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useUnsavedGuard } from '../composables/useUnsavedChanges'
import ConfirmDialog from './ConfirmDialog.vue'
const { t } = useI18n()
const { asking, answer } = useUnsavedGuard()
</script>
<template>
  <ConfirmDialog
    :model-value="asking" danger :title="t('catalog.leaveTitle')" :hint="t('catalog.leaveHint')"
    :action="t('catalog.leave')" :cancel="t('catalog.stay')"
    @update:model-value="answer(false)" @confirm="answer(true)"
  />
</template>
