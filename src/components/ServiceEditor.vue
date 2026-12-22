<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, ServiceDetailsDelivery } from '../api/generated'
import { useServiceEditor } from '../composables/useServiceEditor'
import { sectionLinks } from '../router'
import ConfirmDialog from './ConfirmDialog.vue'
import DetailPage from './DetailPage.vue'
import EditorForm from './EditorForm.vue'
import FormField from './FormField.vue'
import RecordControls from './RecordControls.vue'
import RecordFacts from './RecordFacts.vue'
import ServiceAssignments from './ServiceAssignments.vue'

const props = defineProps<{ id?: string }>()
const { t } = useI18n()
const { resource, record, form, active, errors, basic, keySource, pending, redirected, dirty, canSave, confirmDiscard, addCredential, submit, remove, reset } = useServiceEditor(props.id)
const title = computed(() => (props.id ? record.value?.name : t('nav.newService')))
const error = (key: string, message: string) => (errors.value.has(key) ? t(message) : undefined)
</script>
<template>
  <DetailPage kind="services" :title="title" :resource="id ? resource : undefined">
    <EditorForm
      :dirty="dirty" :pending="pending" :save-disabled="!canSave"
      :create="id ? undefined : t('services.add')" :back="id ? undefined : sectionLinks.services"
      @submit="submit()" @reset="reset()"
    >
      <div class="form-section">
        <div class="grid items-start gap-5 sm:grid-cols-2">
          <FormField v-slot="{ attrs }" :label="t('services.name')" :error="error('name', 'catalog.required')">
            <input v-bind="attrs" v-model="form.name" required class="field">
          </FormField>
          <FormField v-slot="{ attrs }" :label="t('services.code')" :hint="t('services.codeHint')" :error="error('code', 'services.codeError')">
            <input v-bind="attrs" v-model="form.code" class="field font-code" :disabled="!!id" required maxlength="64" spellcheck="false">
          </FormField>
        </div>
        <FormField v-slot="{ attrs }" :label="t('services.description')" :error="error('description', 'catalog.required')">
          <textarea v-bind="attrs" v-model="form.description" required class="field field-area" rows="3" />
        </FormField>
        <FormField v-slot="{ attrs }" :label="t('services.endpoint')" :error="error('endpoint', 'services.endpointError')">
          <input v-bind="attrs" v-model="form.endpoint" required class="field font-code" type="url" spellcheck="false">
        </FormField>
        <div class="grid items-start gap-5 sm:grid-cols-2">
          <FormField
            v-slot="{ attrs }" :label="t('services.delivery')" :class="{ 'sm:col-span-2': form.delivery === Delivery.direct }"
            :hint="t(form.delivery === Delivery.direct ? 'services.directHint' : 'services.brokerHint')" :error="error('delivery', 'catalog.invalidField')"
          >
            <select v-bind="attrs" v-model="form.delivery" class="field">
              <option :value="Delivery.broker">{{ t('services.brokerRecommended') }}</option>
              <option :value="Delivery.direct">{{ t('services.direct') }}</option>
            </select>
          </FormField>
          <div v-if="form.delivery === Delivery.broker" class="space-y-5">
            <FormField v-slot="{ attrs }" :label="t('services.auth')" :error="form.auth === Auth.header ? undefined : error('broker', 'services.brokerError')">
              <select v-bind="attrs" v-model="form.auth" class="field">
                <option v-for="method in Auth" :key="method" :value="method">{{ t(`services.${method}`) }}</option>
              </select>
            </FormField>
            <FormField v-if="form.auth === Auth.header" v-slot="{ attrs }" :label="t('services.headerName')" :error="error('broker', 'services.brokerError')">
              <input v-bind="attrs" v-model="form.header" required class="field font-code" spellcheck="false">
            </FormField>
          </div>
        </div>
      </div>
      <ServiceAssignments
        v-model:key-source="keySource" :model-value="active" :record="record" :basic="basic" :multiple="form.credentials.length > 1" :errors="errors"
        @add-credential="addCredential"
      />
      <p v-if="redirected" class="border-t border-line p-5 text-sm text-danger-ink" role="status">
        {{ t('services.reuse') }} {{ form.delivery === Delivery.direct ? t('services.expose') : '' }}
      </p>
    </EditorForm>
    <ConfirmDialog
      v-model="confirmDiscard" :title="t('services.discardTitle')" :hint="t('services.discardHint')"
      :action="t('services.saveVisible')" @confirm="submit(true)"
    />
    <template #aside>
      <template v-if="record">
        <RecordControls
          kind="services" :name="record.name" :pending="pending"
          :warning="record.delivery === ServiceDetailsDelivery.broker ? t('services.interrupt') : undefined" @remove="remove"
        />
        <RecordFacts :id="record.id" />
      </template>
    </template>
  </DetailPage>
</template>
