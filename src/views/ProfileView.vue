<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Profile } from '../api/generated'
import { useProfile } from '../composables/useLLMCatalog'
import CatalogControls from '../components/CatalogControls.vue'
import DetailPage from '../components/DetailPage.vue'
import ProfileEditor from '../components/ProfileEditor.vue'
import RecordFacts from '../components/RecordFacts.vue'
const props = defineProps<{ id: string }>()
const { t } = useI18n()
const resource = useProfile(() => props.id)
const { data, refresh } = resource
function changed(record: Profile) {
  data.value = record
  // Cancel reads started before this write so a late snapshot cannot undo the confirmed state.
  void refresh()
}
</script>
<template>
  <DetailPage kind="profiles" :title="data?.name" :resource="resource">
    <ProfileEditor v-if="data" :key="data.id" :record="data" @saved="changed" />
    <template #aside>
      <template v-if="data">
        <CatalogControls :key="data.id" kind="profiles" :record="data" @changed="changed($event as Profile)" />
        <RecordFacts :id="data.id">
          <div>
            <dt class="field-label">{{ t('profiles.account') }}</dt>
            <dd><RouterLink :to="{ name: 'account', params: { id: data.account_id } }" class="text-accent-ink wrap-anywhere hover:underline">{{ data.account_name }}</RouterLink></dd>
          </div>
          <div><dt class="field-label">{{ t('accounts.harness') }}</dt><dd class="font-mono text-[13px]">{{ data.harness }}</dd></div>
        </RecordFacts>
      </template>
    </template>
  </DetailPage>
</template>
