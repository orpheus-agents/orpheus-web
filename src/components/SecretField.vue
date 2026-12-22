<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ServiceDetails } from '../api/generated'
import { saved, type credential } from '../composables/serviceDraft'
import FormField from './FormField.vue'
/** One write-only secret: stored ones are replaced explicitly, multiline ones are confirmed without being shown. */
const row = defineModel<ReturnType<typeof credential>>('row', { required: true })
const props = defineProps<{ record?: ServiceDetails; repeated: boolean; invalid: boolean }>()
const { t } = useI18n()
const stored = computed(() => saved(props.record, row.value.field) && !row.value.replacing)
const multiline = computed(() => /[\r\n]/.test(row.value.value))
const error = computed(() => (props.invalid ? t('services.secretError') : undefined))
function paste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text/plain')
  if (!text || !/[\r\n]/.test(text)) return
  event.preventDefault()
  const input = event.target as HTMLInputElement
  const { value } = row.value
  row.value.value = value.slice(0, input.selectionStart ?? 0) + text + value.slice(input.selectionEnd ?? value.length)
}
</script>
<template>
  <div class="min-w-0">
    <div v-if="stored || multiline">
      <span class="field-label" :class="{ 'sm:sr-only': repeated }">{{ t('services.secret') }}</span>
      <div class="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span class="text-sm" :class="{ 'text-muted': stored }">{{ t(stored ? 'services.set' : 'services.multiline') }}</span>
        <button v-if="stored" type="button" class="text-button" @click="row.replacing = true">{{ t('services.replace') }}</button>
        <button v-else type="button" class="text-button" @click="row.value = ''">{{ t('services.clear') }}</button>
      </div>
      <p v-if="error" class="field-error">{{ error }}</p>
    </div>
    <FormField v-else v-slot="{ attrs }" :label="t('services.secret')" :repeated="repeated" :error="error">
      <input v-bind="attrs" v-model="row.value" type="password" class="field font-code" autocomplete="new-password" required @paste="paste">
    </FormField>
    <button v-if="row.replacing" type="button" class="text-button mt-2" @click="row.value = ''; row.replacing = false">{{ t('services.cancelReplace') }}</button>
  </div>
</template>
