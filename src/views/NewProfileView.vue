<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import DetailPage from '../components/DetailPage.vue'
import ProfileEditor from '../components/ProfileEditor.vue'
const { t } = useI18n()
</script>
<template>
  <DetailPage kind="profiles" :title="t('nav.newProfile')"><ProfileEditor /></DetailPage>
</template>
