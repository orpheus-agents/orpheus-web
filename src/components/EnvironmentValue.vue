<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Maximize2, Minimize2 } from 'lucide-vue-next'
import { hasBreaks, mixedEndings, type assignment } from '../composables/serviceDraft'
import FormField from './FormField.vue'
/** A literal ENV value: one line in the row, or a full-width block that shows every line as it is stored. */
const row = defineModel<ReturnType<typeof assignment>>('row', { required: true })
defineProps<{ repeated: boolean }>()
const { t } = useI18n()
const field = ref<HTMLInputElement | HTMLTextAreaElement>()
const broken = computed(() => hasBreaks(row.value.value))
const lines = computed(() => row.value.value.split(/\r\n?|\n/).length)
async function open(multiline: boolean, caret = row.value.value.length) {
  row.value.multiline = multiline
  await nextTick()
  field.value?.focus()
  field.value?.setSelectionRange(caret, caret)
}
/** Preserve every pasted line, including trailing blank lines that a single-line input would drop. */
function paste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text/plain').replace(/\r\n?/g, '\n')
  if (!text || !hasBreaks(text)) return
  event.preventDefault()
  const input = event.target as HTMLInputElement
  const { value } = row.value
  const start = input.selectionStart ?? value.length
  row.value.value = value.slice(0, start) + text + value.slice(input.selectionEnd ?? value.length)
  void open(true, start + text.length)
}
</script>
<template>
  <FormField v-if="row.multiline" v-slot="{ attrs }" class="sm:col-span-3" :label="t('services.value')" :hint="mixedEndings(row.original) ? t('services.lineEndings') : undefined">
    <textarea v-bind="attrs" ref="field" v-model="row.value" rows="4" wrap="off" class="field field-lines font-code" spellcheck="false" />
    <div class="mt-1.5 flex min-h-5 items-center justify-between gap-3 text-xs text-muted">
      <span>{{ t('services.lines', lines) }}</span>
      <button v-if="!broken" type="button" class="inline-flex items-center gap-1.5 text-accent-ink hover:underline" @click="open(false)">
        <Minimize2 class="size-3.5" aria-hidden="true" />{{ t('services.singleLine') }}
      </button>
    </div>
  </FormField>
  <FormField v-else v-slot="{ attrs }" :label="t('services.value')" :repeated="repeated">
    <div class="relative">
      <input v-bind="attrs" ref="field" v-model="row.value" class="field pr-10 font-code" spellcheck="false" @paste="paste">
      <button
        type="button" class="icon-button absolute top-1 right-1" :title="t('services.multipleLines')" :aria-label="t('services.multipleLines')"
        @click="open(true)"
      >
        <Maximize2 class="size-4" aria-hidden="true" />
      </button>
    </div>
  </FormField>
</template>
