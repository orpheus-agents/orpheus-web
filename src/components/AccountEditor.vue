<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { CreateLLMAccountAuth_mode, CreateLLMAccountHarness, type LlmAccountDetails } from '../api/generated'
import keyProviders from '../api/opencode-key-providers.json'
import { kimiCodingPlan } from '../api/providers'
import { useAccountForm } from '../composables/useAccountForm'
import { sectionLinks } from '../router'
import ActiveField from './ActiveField.vue'
import EditorForm from './EditorForm.vue'
import FormField from './FormField.vue'
import PageState from './PageState.vue'
const JsonField = defineAsyncComponent(() => import('./JsonField.vue'))
const props = defineProps<{ record?: LlmAccountDetails }>()
const emit = defineEmits<{ saved: [record: LlmAccountDetails] }>()
const { t, locale } = useI18n()
const providers = computed(() => {
  const { compare } = new Intl.Collator(locale.value, { sensitivity: 'base', numeric: true })
  return keyProviders.map(({ id, name }) => ({ id, name: id === kimiCodingPlan ? t('accounts.kimiGlobalPlan') : name }))
    .sort((a, b) => compare(a.name, b.name) || compare(a.id, b.id))
})
const { form, dirty, reset, needsProvider, fieldErrors, pending, stores, submit } = useAccountForm(() => props.record, (record) => emit('saved', record))
</script>
<template>
  <EditorForm
    :dirty="dirty" :pending="pending" :create="record ? undefined : t('accounts.add')" :back="record ? undefined : sectionLinks.accounts"
    @submit="submit" @reset="reset(); fieldErrors = {}"
  >
    <div class="form-section">
      <FormField v-slot="{ attrs }" :label="t('catalog.name')" :error="fieldErrors.name"><input v-bind="attrs" v-model="form.name" class="field" required maxlength="255"></FormField>
      <template v-if="!record">
        <div class="grid items-start gap-5 sm:grid-cols-2">
          <FormField v-slot="{ attrs }" :label="t('accounts.harness')">
            <select v-bind="attrs" v-model="form.harness" class="field"><option v-for="value in CreateLLMAccountHarness" :key="value" :value="value">{{ value }}</option></select>
          </FormField>
          <FormField v-slot="{ attrs }" :label="t('accounts.authMode')">
            <select v-bind="attrs" v-model="form.auth_mode" class="field"><option v-for="value in CreateLLMAccountAuth_mode" :key="value" :value="value">{{ t(`accounts.mode.${value}`) }}</option></select>
          </FormField>
        </div>
        <template v-if="needsProvider">
          <FormField v-slot="{ attrs }" :label="t('accounts.provider')" :error="form.providerChoice === null ? undefined : fieldErrors.provider">
            <select v-bind="attrs" v-model="form.providerChoice" class="field" required @change="delete fieldErrors.provider">
              <option value="" disabled>{{ t('accounts.chooseProvider') }}</option>
              <option :value="null">{{ t('accounts.otherProvider') }}</option>
              <option v-for="provider in providers" :key="provider.id" :value="provider.id">{{ provider.name }} ({{ provider.id }})</option>
            </select>
          </FormField>
          <FormField v-if="form.providerChoice === null" v-slot="{ attrs }" :label="t('accounts.providerId')" :error="fieldErrors.provider">
            <input v-bind="attrs" v-model="form.customProviderId" class="field font-code" required maxlength="128">
          </FormField>
        </template>
        <template v-if="form.auth_mode === CreateLLMAccountAuth_mode.account">
          <FormField v-if="stores.data.value" v-slot="{ attrs }" :label="t('accounts.store')" :error="fieldErrors.credential_store" :hint="stores.data.value.items.length ? undefined : t('accounts.noStores')">
            <select v-bind="attrs" v-model="form.credential_store" class="field">
              <option value="" disabled>{{ t('accounts.chooseStore') }}</option>
              <option v-for="name in stores.data.value.items" :key="name" :value="name">{{ name }}</option>
            </select>
          </FormField>
          <PageState v-else :loading="stores.pending.value" :error="stores.error.value" @retry="stores.refresh" />
          <JsonField v-model="form.auth_file" :label="t('accounts.authFile')" :error="fieldErrors.auth_file" />
        </template>
        <FormField v-else v-slot="{ attrs }" :label="t('accounts.apiKey')" :error="fieldErrors.api_key">
          <input v-bind="attrs" v-model="form.api_key" type="password" class="field font-code" autocomplete="new-password">
        </FormField>
        <ActiveField v-model="form.active" :hint="t('accounts.activeHint')" />
      </template>
    </div>
  </EditorForm>
</template>
