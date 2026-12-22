<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import AccountEditor from '../components/AccountEditor.vue'
import DetailPage from '../components/DetailPage.vue'
const { t } = useI18n()
</script>
<template>
  <DetailPage kind="accounts" :title="t('nav.newAccount')"><AccountEditor /></DetailPage>
</template>
