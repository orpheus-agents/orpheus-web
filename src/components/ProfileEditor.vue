<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { CodexProfileEffort, CodexProfileSummary, CodexProfilePersonality, type Profile } from '../api/generated'
import { useProfileForm } from '../composables/useProfileForm'
import { sectionLinks } from '../router'
import AccountChoice from './AccountChoice.vue'
import ActiveField from './ActiveField.vue'
import EditorForm from './EditorForm.vue'
import FormField from './FormField.vue'
const props = defineProps<{ record?: Profile }>()
const emit = defineEmits<{ saved: [record: Profile] }>()
const { t } = useI18n()
const { form, dirty, reset, accounts, harness, pending, fieldErrors, submit } = useProfileForm(() => props.record, (record) => emit('saved', record))
</script>
<template>
  <EditorForm
    :dirty="dirty" :pending="pending" :create="record ? undefined : t('profiles.add')" :back="record ? undefined : sectionLinks.profiles"
    @submit="submit" @reset="reset(); fieldErrors = {}"
  >
    <div class="form-section">
      <FormField v-slot="{ attrs }" :label="t('catalog.name')" :hint="t('profiles.nameHint')" :error="fieldErrors.name">
        <input v-bind="attrs" v-model="form.name" class="field font-code" required maxlength="255" :disabled="!!record">
      </FormField>
      <FormField v-slot="{ attrs }" :label="t('templates.description')" :error="fieldErrors.description">
        <textarea v-bind="attrs" v-model="form.description" class="field field-area" rows="3" maxlength="4096" />
      </FormField>
      <AccountChoice v-model="form.account_id" :accounts="accounts" :hint="record && t('profiles.rebindHint')" :error="fieldErrors.account_id" />
      <FormField v-slot="{ attrs }" :label="t('profiles.model')" :error="fieldErrors.model"><input v-bind="attrs" v-model="form.model" class="field font-code" required maxlength="255"></FormField>
      <div v-if="harness === 'codex'" class="grid items-start gap-5 sm:grid-cols-2">
        <FormField v-slot="{ attrs }" :label="t('profiles.effort')">
          <select v-bind="attrs" v-model="form.codex.effort" class="field"><option :value="undefined">{{ t('profiles.default') }}</option><option v-for="value in CodexProfileEffort" :key="value" :value="value">{{ value }}</option></select>
        </FormField>
        <FormField v-slot="{ attrs }" :label="t('profiles.summary')">
          <select v-bind="attrs" v-model="form.codex.summary" class="field"><option :value="undefined">{{ t('profiles.default') }}</option><option v-for="value in CodexProfileSummary" :key="value" :value="value">{{ value }}</option></select>
        </FormField>
        <FormField v-slot="{ attrs }" :label="t('profiles.personality')">
          <select v-bind="attrs" v-model="form.codex.personality" class="field"><option :value="undefined">{{ t('profiles.default') }}</option><option v-for="value in CodexProfilePersonality" :key="value" :value="value">{{ value }}</option></select>
        </FormField>
        <FormField v-slot="{ attrs }" :label="t('profiles.serviceTier')" :error="fieldErrors.codex">
          <input v-bind="attrs" v-model="form.codex.service_tier" class="field font-code" :placeholder="t('profiles.default')">
        </FormField>
      </div>
      <FormField v-if="harness === 'opencode'" v-slot="{ attrs }" :label="t('profiles.effort')" :hint="t('profiles.variantHint')" :error="fieldErrors.opencode">
        <input v-bind="attrs" v-model="form.variant" class="field font-code" maxlength="255">
      </FormField>
      <FormField v-slot="{ attrs }" :label="t('profiles.instructions')" :error="fieldErrors.instructions">
        <textarea v-bind="attrs" v-model="form.instructions" class="field field-area font-code text-xs" rows="8" />
      </FormField>
      <ActiveField v-if="!record" v-model="form.active" :hint="t('profiles.activeHint')" />
    </div>
  </EditorForm>
</template>
