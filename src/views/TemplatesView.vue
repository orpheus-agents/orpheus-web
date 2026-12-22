<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useTemplates } from '../composables/useTemplates'
import CatalogPage from '../components/CatalogPage.vue'
import TemplatesTable from '../components/TemplatesTable.vue'
const { t } = useI18n()
const list = useTemplates()
</script>
<template>
  <CatalogPage kind="templates" :add="{ name: 'newTemplate' }" :list="list">
    <template #hint>
      <i18n-t keypath="templates.hint" tag="p" scope="global" class="max-w-3xl text-sm leading-6 text-muted">
        <template #agentbox>
          <a href="https://agentbox.ru/" target="_blank" rel="noopener noreferrer" class="text-accent-ink underline underline-offset-2">{{ t('templates.agentbox') }}</a>
        </template>
      </i18n-t>
    </template>
    <template #default="{ items }"><TemplatesTable :templates="items" /></template>
  </CatalogPage>
</template>
