<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Template } from '../api/generated'
import { useRowLink } from '../composables/useRowLink'
import ActiveBadge from './ActiveBadge.vue'
defineProps<{ templates: Template[] }>()
const { t } = useI18n()
const open = useRowLink()
const harnessNames = (record: Template) => record.harnesses.map(value => t(`templates.harnessNames.${value}`)).join(', ')
</script>
<template>
  <div class="overflow-x-auto">
    <table class="data-table">
      <thead>
        <tr>
          <th>{{ t('templates.name') }}</th>
          <th class="max-sm:hidden">{{ t('templates.harnesses') }}</th>
          <th class="max-sm:hidden">{{ t('templates.description') }}</th>
          <th>{{ t('templates.state') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="template in templates" :key="template.id" class="cursor-pointer" @click="open({ name: 'template', params: { id: template.id } }, $event)">
          <td>
            <RouterLink :to="{ name: 'template', params: { id: template.id } }" class="font-mono text-[13px] font-semibold text-accent-ink wrap-anywhere hover:underline">{{ template.name }}</RouterLink>
            <p class="mt-1 text-xs text-muted sm:hidden">{{ harnessNames(template) }}</p>
          </td>
          <td class="max-sm:hidden">{{ harnessNames(template) }}</td>
          <td class="max-w-md max-sm:hidden">
            <p class="line-clamp-2" :class="{ 'text-muted': !template.description }">{{ template.description ?? t('common.notSet') }}</p>
          </td>
          <td><ActiveBadge :active="template.active" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
