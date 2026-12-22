<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { send } from '../api/client'
import type { LlmAccountDetails, Profile } from '../api/generated'
import { useCatalogMutation } from '../composables/useCatalogMutation'
import { forgetUnsavedChanges } from '../composables/useUnsavedChanges'
import { sectionLinks } from '../router'
import RecordControls from './RecordControls.vue'
const props = defineProps<{ kind: 'accounts' | 'profiles'; record: LlmAccountDetails | Profile }>()
const emit = defineEmits<{ changed: [record: LlmAccountDetails | Profile] }>()
const { t } = useI18n()
const router = useRouter()
const toggling = useCatalogMutation()
const removal = useCatalogMutation()
const pending = computed(() => toggling.pending.value || removal.pending.value)
async function toggle(active: boolean) {
  const { id, name } = props.record
  const result = await toggling.run<LlmAccountDetails | Profile>((signal) => props.kind === 'accounts'
    ? send('patch', '/api/v1/llm-accounts/{id}', { signal, path: { id }, body: { active } })
    : send('patch', '/api/v1/profiles/{id}', { signal, path: { id }, body: { active } }))
  if (!result.ok) return
  emit('changed', result.value)
  toggling.push('success', t(`${props.kind}.${active ? 'enabled' : 'disabled'}`, { name }))
}
async function remove() {
  const { id, name } = props.record
  const result = await removal.run<unknown>((signal) => props.kind === 'accounts'
    ? send('delete', '/api/v1/llm-accounts/{id}', { signal, path: { id } })
    : send('delete', '/api/v1/profiles/{id}', { signal, path: { id } }))
  if (!result.ok) return
  forgetUnsavedChanges()
  removal.push('success', t(`${props.kind}.deleted`, { name }))
  await router.push(sectionLinks[props.kind])
}
</script>
<template>
  <RecordControls :kind="kind" :name="record.name" :active="record.active" :pending="pending" @toggle="toggle" @remove="remove" />
</template>
