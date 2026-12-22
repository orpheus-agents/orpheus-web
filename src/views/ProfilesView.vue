<script setup lang="ts">
import { useProfiles } from '../composables/useLLMCatalog'
import CatalogPage from '../components/CatalogPage.vue'
import ProfilesTable from '../components/ProfilesTable.vue'
const list = useProfiles()
</script>
<template>
  <CatalogPage v-slot="{ items }" kind="profiles" :add="{ name: 'newProfile' }" :list="list"><ProfilesTable :profiles="items" /></CatalogPage>
</template>
