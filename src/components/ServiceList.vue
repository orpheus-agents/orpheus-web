<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ServiceRef } from '../api/generated'
defineProps<{ services: ServiceRef[] }>()
const { t } = useI18n()
</script>
<template>
  <span v-if="!services.length">{{ t('services.empty') }}</span>
  <ul v-else class="flex flex-wrap gap-x-1.5 gap-y-1 font-mono">
    <li v-for="({ id, code }, index) in services" :key="code" class="min-w-0 wrap-anywhere">
      <RouterLink v-if="id" :to="{ name: 'service', params: { id } }" class="text-accent-ink hover:underline">{{ code }}</RouterLink>
      <template v-else>{{ code }}</template><span v-if="index < services.length - 1" aria-hidden="true">,</span>
    </li>
  </ul>
</template>
