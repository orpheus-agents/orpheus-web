<script setup lang="ts">
import { Copy } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useToasts } from '../composables/useToasts'
const props = defineProps<{ value: string }>()
const { t } = useI18n()
// The clipboard holds one value, so all copy buttons share one outcome.
const toasts = useToasts('copy')
async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    toasts.push('success', t('common.copied'))
  } catch {
    toasts.push('error', t('common.copyFailed'))
  }
}
</script>
<template>
  <button class="icon-button" :aria-label="t('common.copy')" @click="copy">
    <Copy class="h-3.5 w-3.5" aria-hidden="true" />
  </button>
</template>
