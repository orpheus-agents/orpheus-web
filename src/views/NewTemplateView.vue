<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import DetailPage from '../components/DetailPage.vue'
import TemplateEditor from '../components/TemplateEditor.vue'
const { t } = useI18n()
</script>
<template>
  <DetailPage kind="templates" :title="t('nav.newTemplate')"><TemplateEditor /></DetailPage>
</template>
