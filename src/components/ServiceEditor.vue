<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, ServiceDetailsDelivery } from '../api/generated'
import { useServiceEditor } from '../composables/useServiceEditor'
import ServiceAssignments from './ServiceAssignments.vue'
import CopyButton from './CopyButton.vue'
import EmptyState from './EmptyState.vue'
import PageState from './PageState.vue'

const props = defineProps<{ id?: string }>()
const { t } = useI18n()
const { record, form, active, basic, errors, changes, redirected, pending, error, missing, load, reset, submit, remove } = useServiceEditor(props.id)
const asking = ref(false)
const cancelButton = ref<HTMLButtonElement>()
const deleteButton = ref<HTMLButtonElement>()
async function dismiss() {
  asking.value = false
  await nextTick()
  deleteButton.value?.focus()
}
async function ask() {
  asking.value = true
  await nextTick()
  cancelButton.value?.focus()
}
</script>
<template>
  <div class="max-w-5xl space-y-6">
    <RouterLink :to="{ name: 'services' }" class="caps inline-flex items-center gap-2 text-muted hover:text-ink">
      <ArrowLeft class="h-4 w-4" aria-hidden="true" />{{ t('services.back') }}
    </RouterLink>
    <EmptyState v-if="missing" :title="t('services.missing')" :hint="t('services.missingHint')" />
    <PageState v-else-if="id && !record" :loading="pending" :error="error" @retry="load" />
    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="section-title wrap-anywhere">{{ record?.name ?? t('nav.newService') }}</h1>
        <span v-if="record" class="flex items-center gap-2 font-mono text-xs text-muted">
          <span class="break-all">{{ record.id }}</span><CopyButton :value="record.id" />
        </span>
      </div>
      <form autocomplete="off" @submit.prevent="submit">
        <fieldset :disabled="pending || asking" class="min-w-0 space-y-5">
          <div class="panel grid gap-5 p-5 sm:grid-cols-2">
            <label>
              <span class="field-label">{{ t('services.code') }}</span>
              <input v-model="form.code" class="field font-mono" :readonly="!!id" :disabled="!!id" required maxlength="64">
              <span v-if="errors.has('code')" class="field-error" role="alert">{{ t('services.codeError') }}</span>
            </label>
            <label>
              <span class="field-label">{{ t('services.name') }}</span>
              <input v-model="form.name" required class="field">
              <span v-if="errors.has('name')" class="field-error" role="alert">{{ t('catalog.invalidField') }}</span>
            </label>
            <label class="sm:col-span-2">
              <span class="field-label">{{ t('services.description') }}</span>
              <textarea v-model="form.description" required class="field field-area" />
              <span v-if="errors.has('description')" class="field-error" role="alert">{{ t('catalog.invalidField') }}</span>
            </label>
            <label class="sm:col-span-2">
              <span class="field-label">{{ t('services.endpoint') }}</span>
              <input v-model="form.endpoint" required class="field font-mono" type="url">
              <span v-if="errors.has('endpoint')" class="field-error" role="alert">{{ t('services.endpointError') }}</span>
            </label>
            <label>
              <span class="field-label">{{ t('services.delivery') }}</span>
              <select v-model="form.delivery" class="field">
                <option v-for="mode in Delivery" :key="mode" :value="mode">{{ t(`services.${mode}`) }}</option>
              </select>
              <span v-if="errors.has('delivery')" class="field-error" role="alert">{{ t('catalog.invalidField') }}</span>
            </label>
            <template v-if="form.delivery === Delivery.broker">
              <label>
                <span class="field-label">{{ t('services.auth') }}</span>
                <select v-model="form.auth" class="field">
                  <option v-for="method in Auth" :key="method" :value="method">{{ t(`services.${method}`) }}</option>
                </select>
              </label>
              <label v-if="form.auth === Auth.header" class="sm:col-span-2">
                <span class="field-label">{{ t('services.headerName') }}</span>
                <input v-model="form.header" required class="field font-mono">
              </label>
              <p v-if="errors.has('broker')" class="field-error sm:col-span-2" role="alert">{{ t('services.brokerError') }}</p>
            </template>
            <p class="text-sm text-muted sm:col-span-2">{{ t(form.delivery === Delivery.direct ? 'services.directHint' : 'services.brokerHint') }}</p>
          </div>
          <ServiceAssignments :model-value="active" :record="record" :basic="basic" :errors="errors" />
          <p v-if="redirected" class="border-l-2 border-danger pl-4 text-sm text-danger-ink" role="status">
            {{ t('services.reuse') }} {{ form.delivery === Delivery.direct ? t('services.expose') : '' }}
          </p>
          <div class="flex flex-wrap items-center gap-3">
            <button type="submit" class="button-primary" :disabled="changes && !Object.keys(changes).length">{{ t(id ? 'services.save' : 'services.add') }}</button>
            <button v-if="id" type="button" class="button" @click="reset">{{ t('services.reset') }}</button>
            <RouterLink v-else class="button" :to="{ name: 'services' }">{{ t('services.cancel') }}</RouterLink>
            <button v-if="id && !asking" ref="deleteButton" type="button" class="button-danger ml-auto" @click="ask">{{ t('services.delete') }}</button>
          </div>
        </fieldset>
      </form>
      <section v-if="asking" role="alertdialog" aria-labelledby="delete-service" class="space-y-4 border border-danger p-5">
        <h2 id="delete-service" class="panel-title wrap-anywhere">{{ t('services.confirm', { code: record?.code }) }}</h2>
        <p class="text-sm text-muted">{{ t('services.deleteHint') }}</p>
        <p v-if="record?.delivery === ServiceDetailsDelivery.broker" class="text-sm text-danger-ink">{{ t('services.interrupt') }}</p>
        <div class="flex flex-wrap gap-3">
          <button class="button-danger" :disabled="pending" @click="remove">{{ t('services.delete') }}</button>
          <button ref="cancelButton" class="button" :disabled="pending" @click="dismiss">{{ t('services.cancel') }}</button>
        </div>
      </section>
    </template>
  </div>
</template>
