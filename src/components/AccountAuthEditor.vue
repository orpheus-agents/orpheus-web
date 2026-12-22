<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { LLMAccountDetailsAuth_mode, type LlmAccountDetails } from '../api/generated'
import { useAccountAuth } from '../composables/useAccountAuth'
import EditorForm from './EditorForm.vue'
import FormField from './FormField.vue'
const JsonField = defineAsyncComponent(() => import('./JsonField.vue'))
const props = defineProps<{ record: LlmAccountDetails }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const { opened, text, key, dirty, pending, fieldErrors, load, close, saveFile, saveKey } = useAccountAuth(() => props.record.id, () => emit('saved'))
</script>
<template>
  <section v-if="record.auth_mode === LLMAccountDetailsAuth_mode.account && !opened" class="panel space-y-4 p-5">
    <h2 class="panel-title">{{ t('accounts.authorization') }}</h2>
    <p class="text-sm text-muted">{{ t('accounts.authHint') }}</p>
    <button type="button" class="button" :disabled="pending" @click="load">{{ t('accounts.editAuth') }}</button>
  </section>
  <EditorForm v-else-if="opened" :dirty="dirty" :pending="pending" @submit="saveFile">
    <div class="form-section">
      <h2 class="panel-title">{{ t('accounts.authorization') }}</h2>
      <p class="text-sm text-muted">{{ t('accounts.authHint') }}</p>
      <JsonField v-model="text" :label="t('accounts.authFile')" :error="fieldErrors.auth_file" />
    </div>
    <template #actions>
      <button type="button" class="button" :disabled="pending" @click="close">{{ t('templates.cancel') }}</button>
      <button type="button" class="button" :disabled="pending" @click="load">{{ t('accounts.reloadAuth') }}</button>
    </template>
  </EditorForm>
  <EditorForm v-else :dirty="!!key" :pending="pending" @submit="saveKey" @reset="close">
    <div class="form-section">
      <h2 class="panel-title">{{ t('accounts.authorization') }}</h2>
      <p class="text-sm">{{ t('accounts.currentKey') }} <span class="font-mono">{{ record.api_key_mask }}</span></p>
      <FormField v-slot="{ attrs }" :label="t('accounts.replaceKey')" :error="fieldErrors.api_key">
        <input v-bind="attrs" v-model="key" class="field font-code" type="password" autocomplete="new-password">
      </FormField>
    </div>
  </EditorForm>
</template>
