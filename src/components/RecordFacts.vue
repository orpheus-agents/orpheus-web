<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import CopyButton from './CopyButton.vue'
/** Read-only facts of a record: labelled values from the slot, then the record ID. */
defineProps<{ id: string }>()
const { t } = useI18n()
</script>
<template>
  <section class="panel p-5">
    <dl class="space-y-4 text-sm">
      <slot />
      <div>
        <dt class="field-label">{{ t('catalog.id') }}</dt>
        <dd class="flex items-center gap-2 font-mono text-xs break-all">{{ id }}<CopyButton :value="id" /></dd>
      </div>
    </dl>
  </section>
</template>
