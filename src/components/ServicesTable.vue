<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Service } from '../api/generated'
import { useRowLink } from '../composables/useRowLink'
defineProps<{ services: Service[] }>()
const { t } = useI18n()
const open = useRowLink()
</script>
<template>
  <div class="overflow-x-auto">
    <table class="data-table">
      <thead>
        <tr>
          <th>{{ t('services.name') }}</th>
          <th class="max-sm:hidden">{{ t('services.code') }}</th>
          <th class="max-lg:hidden">{{ t('services.description') }}</th>
          <th>{{ t('services.delivery') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in services" :key="item.id" class="cursor-pointer" @click="open({ name: 'service', params: { id: item.id } }, $event)">
          <td>
            <RouterLink :to="{ name: 'service', params: { id: item.id } }" class="font-semibold text-accent-ink hover:underline">{{ item.name }}</RouterLink>
            <p class="mt-1 font-mono text-xs text-muted wrap-anywhere sm:hidden">{{ item.code }}</p>
          </td>
          <td class="font-mono text-[13px] max-sm:hidden">{{ item.code }}</td>
          <td class="max-w-md max-lg:hidden"><p class="line-clamp-2">{{ item.description }}</p></td>
          <td>
            <span class="whitespace-nowrap">{{ t(`services.${item.delivery}`) }}</span>
            <span v-if="item.broker" class="font-mono text-xs text-muted max-sm:mt-1 max-sm:block sm:ml-2">{{ item.broker.header ?? t(`services.${item.broker.auth}`) }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
