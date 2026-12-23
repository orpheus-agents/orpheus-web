<script setup lang="ts">
import { useServices } from '../composables/useServices'
import CatalogPage from '../components/CatalogPage.vue'
import ServicesTable from '../components/ServicesTable.vue'
const list = useServices()
</script>
<template>
  <CatalogPage kind="services" :add="{ name: 'newService' }" :list="list">
    <template #default="{ items }"><ServicesTable :services="items" /></template>
  </CatalogPage>
</template>
