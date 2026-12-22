<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import type { Template } from '../api/generated'
import { useTemplate } from '../composables/useTemplate'
import { useTemplateActions } from '../composables/useTemplateActions'
import { forgetUnsavedChanges } from '../composables/useUnsavedChanges'
import { sectionLinks } from '../router'
import DetailPage from '../components/DetailPage.vue'
import RecordControls from '../components/RecordControls.vue'
import RecordFacts from '../components/RecordFacts.vue'
import TemplateEditor from '../components/TemplateEditor.vue'
const props = defineProps<{ id: string }>()
const { t } = useI18n()
const router = useRouter()
const resource = useTemplate(() => props.id)
const { data, refresh } = resource
const toggling = useTemplateActions()
const removal = useTemplateActions()
function changed(record: Template) {
  data.value = record
  // Cancel reads started before this write so a late snapshot cannot undo the confirmed state.
  void refresh()
}
async function toggle(active: boolean) {
  const result = await toggling.update(props.id, { active })
  if (!result.ok) return
  changed(result.value)
  toggling.push('success', t(active ? 'templates.enabled' : 'templates.disabled', { name: result.value.name }))
}
async function remove() {
  const name = data.value?.name
  if (!(await removal.remove(props.id)).ok) return
  forgetUnsavedChanges()
  removal.push('success', t('templates.deleted', { name }))
  await router.push(sectionLinks.templates)
}
</script>
<template>
  <DetailPage kind="templates" :title="data?.name" :resource="resource">
    <TemplateEditor v-if="data" :key="data.id" :record="data" @saved="changed" />
    <template #aside>
      <template v-if="data">
        <RecordControls :key="data.id" kind="templates" :name="data.name" :active="data.active" :pending="toggling.busy(id) || removal.busy(id)" @toggle="toggle" @remove="remove" />
        <RecordFacts :id="data.id" />
      </template>
    </template>
  </DetailPage>
</template>
