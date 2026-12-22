<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Template } from '../api/generated'
import { useTemplateForm } from '../composables/useTemplateForm'
import { sectionLinks } from '../router'
import ActiveField from './ActiveField.vue'
import EditorForm from './EditorForm.vue'
import FormField from './FormField.vue'
const props = defineProps<{ record?: Template }>()
const emit = defineEmits<{ saved: [record: Template] }>()
const { t } = useI18n()
const { form, dirty, reset, fieldErrors, pending, submit } = useTemplateForm(() => props.record, (record) => emit('saved', record))
</script>
<template>
  <EditorForm
    :dirty="dirty" :pending="pending" :create="record ? undefined : t('templates.add')" :back="record ? undefined : sectionLinks.templates"
    :pending-label="record ? undefined : t('templates.checking')" @submit="submit" @reset="reset(); fieldErrors = {}"
  >
    <div class="form-section">
      <p v-if="!record" class="text-sm text-muted">{{ t('templates.newHint') }}</p>
      <div class="grid items-start gap-5 sm:grid-cols-2">
        <FormField :label="t('templates.templateName')" :error="fieldErrors.template_name">
          <template #default="{ attrs }">
            <input v-bind="attrs" v-model="form.template_name" class="field font-code" required maxlength="255" autocomplete="off" spellcheck="false" :disabled="!!record">
          </template>
          <template v-if="!record" #hint>
            <i18n-t keypath="templates.nameHint" tag="span" scope="global"><template #example><code class="font-code">{{ t('templates.nameExample') }}</code></template></i18n-t>
          </template>
        </FormField>
        <FormField :label="t('templates.tag')" :error="fieldErrors.tag">
          <template #default="{ attrs }">
            <input
              v-bind="attrs" v-model="form.tag" class="field font-code" maxlength="128" autocomplete="off" spellcheck="false" :disabled="!!record"
              :placeholder="record ? t('templates.noTag') : undefined"
            >
          </template>
          <template v-if="!record" #hint>
            <i18n-t keypath="templates.tagHint" tag="span" scope="global"><template #tag><code class="font-code">{{ t('templates.defaultTag') }}</code></template></i18n-t>
          </template>
        </FormField>
      </div>
      <p v-if="record" class="text-xs text-muted">{{ t('templates.fixedHint') }}</p>
      <FormField v-slot="{ attrs }" :label="t('templates.description')" :error="fieldErrors.description">
        <textarea v-bind="attrs" v-model="form.description" class="field field-area" maxlength="4096" rows="4" />
      </FormField>
      <ActiveField v-if="!record" v-model="form.active" :hint="t('templates.activeHint')" />
    </div>
  </EditorForm>
</template>
