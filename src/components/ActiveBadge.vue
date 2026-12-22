<script setup lang="ts">
import { useI18n } from 'vue-i18n'
defineProps<{ active: boolean }>()
const { t } = useI18n()
</script>
<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs" :class="active ? 'font-semibold text-ink' : 'text-muted'">
    <span class="marker" :class="active ? 'bg-accent' : 'border border-muted'" aria-hidden="true" />{{ t(active ? 'templates.active' : 'templates.inactive') }}
  </span>
</template>
