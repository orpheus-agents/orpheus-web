<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { LlmAccountDetails } from '../api/generated'
import { useCatalogs } from '../composables/useCatalogs'
import { useAccount } from '../composables/useLLMCatalog'
import AccountEditor from '../components/AccountEditor.vue'
import AccountAuthEditor from '../components/AccountAuthEditor.vue'
import CatalogControls from '../components/CatalogControls.vue'
import DetailPage from '../components/DetailPage.vue'
import RecordFacts from '../components/RecordFacts.vue'
const props = defineProps<{ id: string }>()
const { t } = useI18n()
const resource = useAccount(() => props.id)
const { data, refresh } = resource
const { ids } = useCatalogs(() => data.value?.profiles ?? [])
function changed(record: LlmAccountDetails) {
  data.value = record
  // Cancel reads started before this write so a late snapshot cannot undo the confirmed state.
  void refresh()
}
</script>
<template>
  <DetailPage kind="accounts" :title="data?.name" :resource="resource">
    <template v-if="data">
      <AccountEditor :key="data.id" :record="data" @saved="changed" />
      <AccountAuthEditor :key="data.id" :record="data" @saved="refresh" />
    </template>
    <template #aside>
      <template v-if="data">
        <CatalogControls :key="data.id" kind="accounts" :record="data" @changed="changed($event as LlmAccountDetails)" />
        <RecordFacts :id="data.id">
          <div><dt class="field-label">{{ t('accounts.harness') }}</dt><dd class="font-mono text-[13px]">{{ data.harness }}</dd></div>
          <div><dt class="field-label">{{ t('accounts.provider') }}</dt><dd class="font-mono text-[13px] wrap-anywhere">{{ data.provider }}</dd></div>
          <div><dt class="field-label">{{ t('accounts.authMode') }}</dt><dd>{{ t(`accounts.mode.${data.auth_mode}`) }}</dd></div>
          <div v-if="data.credential_store"><dt class="field-label">{{ t('accounts.store') }}</dt><dd class="font-mono text-[13px] wrap-anywhere">{{ data.credential_store }}</dd></div>
          <div>
            <dt class="field-label">{{ t('limits.profiles') }}</dt>
            <dd v-if="!data.profiles.length">{{ t('common.notSet') }}</dd>
            <dd v-else class="font-mono text-[13px] wrap-anywhere">
              <template v-for="(name, index) in data.profiles" :key="name">
                {{ index ? ', ' : '' }}<RouterLink v-if="ids.get(name)" :to="{ name: 'profile', params: { id: ids.get(name) } }" class="text-accent-ink hover:underline">{{ name }}</RouterLink><template v-else>{{ name }}</template>
              </template>
            </dd>
          </div>
        </RecordFacts>
      </template>
    </template>
  </DetailPage>
</template>
