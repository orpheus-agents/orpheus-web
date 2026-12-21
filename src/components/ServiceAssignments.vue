<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Trash2 } from 'lucide-vue-next'
import { CreateServiceDelivery as Delivery, type ServiceDetails } from '../api/generated'
import { assignment, credential, saved, type ServiceDraft } from '../composables/serviceDraft'

const form = defineModel<ServiceDraft>({ required: true })
defineProps<{ record?: ServiceDetails; basic: boolean; errors: Set<string> }>()
const { t } = useI18n()
const sources = ['endpoint', 'endpoint_host', 'literal'] as const
function pasteSecret(event: ClipboardEvent, row: ReturnType<typeof credential>) {
  const text = event.clipboardData?.getData('text/plain')
  if (!text || !/[\r\n]/.test(text)) return
  event.preventDefault()
  const input = event.target as HTMLInputElement
  row.value = row.value.slice(0, input.selectionStart ?? 0) + text + row.value.slice(input.selectionEnd ?? row.value.length)
}
</script>
<template>
  <section class="panel space-y-4 p-5">
    <h2 class="panel-title">{{ t('services.environment') }}</h2>
    <p class="text-sm text-muted">{{ t('services.publicHint') }}</p>
    <div v-for="(row, index) in form.environment" :key="index" class="grid items-start gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <label class="min-w-0">
        <span class="field-label">{{ t('services.variable') }}</span>
        <input v-model="row.name" class="field font-mono" required>
      </label>
      <label>
        <span class="field-label">{{ t('services.source') }}</span>
        <select v-model="row.source" class="field">
          <option v-for="source in sources" :key="source" :value="source">{{ t(`services.sources.${source}`) }}</option>
        </select>
      </label>
      <label v-if="row.source === 'literal'">
        <span class="field-label">{{ t('services.value') }}</span>
        <textarea v-model="row.value" rows="2" class="field font-mono" />
      </label>
      <button
        type="button" class="icon-button justify-self-end sm:col-start-4 sm:mt-6"
        :disabled="form.environment.length === 1" :aria-label="t('services.removeEnv', { n: index + 1 })"
        @click="form.environment.splice(index, 1)"
      >
        <Trash2 class="size-4" aria-hidden="true" />
      </button>
      <p v-if="errors.has('environment.' + index)" role="alert" class="field-error sm:col-span-4">{{ t('services.envError') }}</p>
    </div>
    <p v-if="form.environment.some(row => row.source === 'literal')" class="text-sm text-muted">{{ t('services.lineEndings') }}</p>
    <p v-if="errors.has('environment')" role="alert" class="field-error">{{ t('services.environmentError') }}</p>
    <button class="button" type="button" @click="form.environment.push(assignment())">{{ t('services.addEnv') }}</button>
  </section>
  <section class="panel space-y-4 p-5">
    <h2 class="panel-title">{{ t('services.credentials') }}</h2>
    <p class="text-sm text-muted">{{ t(basic ? 'services.basicHint' : form.delivery === Delivery.direct ? 'services.keysHint' : 'services.singleHint') }}</p>
    <div v-for="(row, index) in form.credentials" :key="index" class="grid items-start gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <label class="min-w-0">
        <span class="field-label">{{ t('services.role') }}</span>
        <input v-model="row.field" class="field font-mono" required :disabled="basic" @input="row.value = ''; row.replacing = false">
      </label>
      <label class="min-w-0">
        <span class="field-label">{{ t('services.variable') }}</span>
        <input v-model="row.name" class="field font-mono" required>
      </label>
      <div class="min-w-0">
        <template v-if="saved(record, row.field) && !row.replacing">
          <span class="field-label">{{ t('services.secret') }}</span>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm text-muted">{{ t('services.set') }}</span>
            <button type="button" class="button" @click="row.replacing = true">{{ t('services.replace') }}</button>
          </div>
        </template>
        <template v-else>
          <div v-if="/[\r\n]/.test(row.value)" class="flex flex-col items-start">
            <span class="field-label">{{ t('services.secret') }}</span>
            <span class="text-sm">{{ t('services.multiline') }}</span>
            <button type="button" class="text-sm text-accent-ink hover:underline" @click="row.value = ''">{{ t('services.clear') }}</button>
          </div>
          <label v-else>
            <span class="field-label">{{ t('services.secret') }}</span>
            <input v-model="row.value" type="password" class="field font-mono" autocomplete="new-password" required @paste="pasteSecret($event, row)">
          </label>
          <button v-if="row.replacing" type="button" class="mt-2 text-sm text-accent-ink hover:underline" @click="row.value = ''; row.replacing = false">
            {{ t('services.cancelReplace') }}
          </button>
        </template>
        <p v-if="errors.has('secrets.' + index)" role="alert" class="field-error">{{ t('services.secretError') }}</p>
      </div>
      <button
        v-if="!basic" type="button" class="icon-button justify-self-end sm:col-start-4 sm:mt-6"
        :aria-label="t('services.removeKey', { n: index + 1 })" @click="form.credentials.splice(index, 1)"
      >
        <Trash2 aria-hidden="true" class="size-4" />
      </button>
      <p v-if="errors.has('credentials.' + index)" role="alert" class="field-error sm:col-span-4">{{ t('services.keyError') }}</p>
    </div>
    <p v-if="errors.has('credentials') || errors.has('secrets')" role="alert" class="field-error">{{ t('services.credentialsError') }}</p>
    <button v-if="form.delivery === Delivery.direct || !form.credentials.length" class="button" type="button" @click="form.credentials.push(credential())">
      {{ t('services.addKey') }}
    </button>
  </section>
</template>
