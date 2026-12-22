<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Trash2 } from 'lucide-vue-next'
import { CreateServiceDelivery as Delivery, type ServiceDetails } from '../api/generated'
import { assignment, type ServiceDraft } from '../composables/serviceDraft'
import EnvironmentValue from './EnvironmentValue.vue'
import FormField from './FormField.vue'
import SecretField from './SecretField.vue'

const form = defineModel<ServiceDraft>({ required: true })
const keySource = defineModel<Delivery>('keySource')
defineProps<{ record?: ServiceDetails; basic: boolean; errors: Set<string>; multiple: boolean }>()
const emit = defineEmits<{ addCredential: [] }>()
const { t } = useI18n()
const sources = ['endpoint', 'endpoint_host', 'literal'] as const
const inlineValue = (row: ServiceDraft['environment'][number]) => row.source === 'literal' && !row.multiline
</script>
<template>
  <section class="form-section">
    <h2 class="panel-title">{{ t('services.environment') }}</h2>
    <p class="text-sm text-muted">{{ t('services.publicHint') }}</p>
    <!-- On wide screens the first row carries the column labels; on narrow ones every row is a separate block. -->
    <div class="space-y-3 max-sm:divide-y max-sm:divide-line">
      <div v-for="(row, index) in form.environment" :key="index" class="assignment assignment-env">
        <FormField v-slot="{ attrs }" :label="t('services.variable')" :repeated="index > 0" :error="errors.has('environment.' + index) ? t('services.envError') : undefined">
          <input v-bind="attrs" v-model="row.name" class="field font-code" required spellcheck="false">
        </FormField>
        <FormField v-slot="{ attrs }" :label="t('services.source')" :repeated="index > 0">
          <select v-bind="attrs" v-model="row.source" class="field">
            <option v-for="source in sources" :key="source" :value="source">{{ t(`services.sources.${source}`) }}</option>
          </select>
        </FormField>
        <span v-if="index === 0 && !inlineValue(row) && form.environment.some(inlineValue)" aria-hidden="true" class="field-label max-sm:hidden">
          {{ t('services.value') }}
        </span>
        <EnvironmentValue v-if="row.source === 'literal'" :row="row" :repeated="index > 0" />
        <button
          type="button" class="icon-button mt-1 max-sm:mt-6.5" :class="{ 'mt-6.5': index === 0 }"
          :disabled="form.environment.length === 1" :title="t('services.removeEnv', { n: index + 1 })" :aria-label="t('services.removeEnv', { n: index + 1 })"
          @click="form.environment.splice(index, 1)"
        >
          <Trash2 class="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
    <p v-if="errors.has('environment')" class="field-error">{{ t('services.environmentError') }}</p>
    <button class="button" type="button" @click="form.environment.push(assignment())">{{ t('services.addEnv') }}</button>
  </section>
  <section class="form-section">
    <h2 class="panel-title">{{ t('services.credentials') }}</h2>
    <p v-if="form.delivery === Delivery.direct" class="text-sm text-muted">{{ t('services.keysHint') }}</p>
    <p v-else-if="basic" class="text-sm text-muted">{{ t('services.basicHint') }}</p>
    <p v-else-if="multiple" class="text-sm text-danger-ink" role="status">{{ t('services.singleWarning') }}</p>
    <FormField v-else-if="keySource" v-slot="{ attrs }" :label="t('services.keySource')">
      <select v-bind="attrs" v-model="keySource" class="field">
        <option :value="Delivery.broker">{{ t('services.brokerKey') }}</option>
        <option :value="Delivery.direct">{{ t('services.directKey') }}</option>
      </select>
    </FormField>
    <div v-if="form.credentials.length" class="space-y-3 max-sm:divide-y max-sm:divide-line">
      <div
        v-for="(row, index) in form.credentials" :key="row.field" class="grid items-start gap-3 max-sm:not-last:pb-4"
        :class="form.delivery === Delivery.direct ? 'assignment' : 'sm:grid-cols-2'"
      >
        <FormField
          v-slot="{ attrs }" :label="t('services.variable')" :repeated="!basic && index > 0"
          :error="errors.has('credentials.' + index) ? t('services.keyError') : undefined"
        >
          <input v-bind="attrs" v-model="row.name" class="field font-code" required spellcheck="false">
        </FormField>
        <SecretField
          :row="row" :record="record" :repeated="!basic && index > 0" :invalid="errors.has('secrets.' + index)"
          :label="basic ? t(row.field === 'username' ? 'services.username' : 'services.password') : t('services.secret')"
        />
        <button
          v-if="form.delivery === Delivery.direct" type="button" class="icon-button mt-1 max-sm:mt-6.5" :class="{ 'mt-6.5': index === 0 }"
          :title="t('services.removeKey', { n: index + 1 })" :aria-label="t('services.removeKey', { n: index + 1 })" @click="form.credentials.splice(index, 1)"
        >
          <Trash2 aria-hidden="true" class="size-4" />
        </button>
      </div>
    </div>
    <p v-if="errors.has('credentials') || errors.has('secrets')" class="field-error">{{ t('services.credentialsError') }}</p>
    <button v-if="form.delivery === Delivery.direct" class="button" type="button" @click="emit('addCredential')">
      {{ t('services.addKey') }}
    </button>
  </section>
</template>
