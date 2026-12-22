<script setup lang="ts">
import { useAccounts } from '../composables/useLLMCatalog'
import { useLimits } from '../composables/useLimits'
import { useCatalogs } from '../composables/useCatalogs'
import AccountLimitsCard from '../components/AccountLimitsCard.vue'
import CatalogPage from '../components/CatalogPage.vue'
const list = useAccounts()
const limits = useLimits(() => list.data.value?.items.map((account) => account.id) ?? [])
const catalogs = useCatalogs(() => list.data.value?.items.flatMap((account) => account.profiles) ?? [])
</script>
<template>
  <CatalogPage
    v-slot="{ items }" kind="accounts" cards :add="{ name: 'newAccount' }" :list="list"
    :disconnected="limits.disconnected.value || catalogs.disconnected.value" @refresh="limits.refresh(); catalogs.refresh()"
  >
    <AccountLimitsCard
      v-for="account in items" :key="account.id" :record="account" :limits-pending="limits.pending.value" :limits-failed="limits.disconnected.value"
      :account="limits.data.value?.items.find((item) => item.account_id === account.id)" :profiles="catalogs.profiles.value"
    />
  </CatalogPage>
</template>
