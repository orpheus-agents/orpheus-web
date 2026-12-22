<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Profile } from '../api/generated'
import { useRowLink } from '../composables/useRowLink'
import ActiveBadge from './ActiveBadge.vue'
defineProps<{ profiles: Profile[] }>()
const { t } = useI18n()
const open = useRowLink()
</script>
<template>
  <div class="overflow-x-auto">
    <table class="data-table">
      <thead>
        <tr>
          <th>{{ t('catalog.name') }}</th>
          <th class="max-sm:hidden">{{ t('profiles.account') }}</th>
          <th class="max-sm:hidden">{{ t('profiles.model') }}</th>
          <th class="max-lg:hidden">{{ t('templates.description') }}</th>
          <th>{{ t('templates.state') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="profile in profiles" :key="profile.id" class="cursor-pointer" @click="open({ name: 'profile', params: { id: profile.id } }, $event)">
          <td>
            <RouterLink :to="{ name: 'profile', params: { id: profile.id } }" class="font-mono text-[13px] font-semibold text-accent-ink wrap-anywhere hover:underline">{{ profile.name }}</RouterLink>
            <p class="mt-1 font-mono text-xs text-muted wrap-anywhere sm:hidden">{{ profile.account_name }} · {{ profile.model }}</p>
          </td>
          <td class="max-sm:hidden">
            <RouterLink :to="{ name: 'account', params: { id: profile.account_id } }" class="text-accent-ink hover:underline">{{ profile.account_name }}</RouterLink>
          </td>
          <td class="font-mono text-[13px] max-sm:hidden">{{ profile.model }}</td>
          <td class="max-w-md max-lg:hidden">
            <p class="line-clamp-2" :class="{ 'text-muted': !profile.description }">{{ profile.description ?? t('common.notSet') }}</p>
          </td>
          <td>
            <ActiveBadge :active="profile.active" />
            <p v-if="!profile.account_active" class="mt-1 text-xs text-danger-ink">{{ t('profiles.accountInactive') }}</p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
