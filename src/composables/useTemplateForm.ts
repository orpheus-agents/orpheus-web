import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { send } from '../api/client'
import type { Template, UpdateTemplate } from '../api/generated'
import { useDraft } from './useDraft'
import { useTemplateErrors, type TemplateField } from './useTemplateActions'
import { forgetUnsavedChanges } from './useUnsavedChanges'

const fields = (record?: Template) => ({
  template_name: record?.template_name ?? '', tag: record?.tag ?? '',
  description: record?.description ?? '', active: true,
  harnesses: record ? [...record.harnesses].sort() : [],
})

/** Registers a template after AgentBox has checked its name and tag, or edits a stored record. */
export function useTemplateForm(record: () => Template | undefined, saved: (record: Template) => void) {
  const { t } = useI18n()
  const router = useRouter()
  const { push, ...errors } = useTemplateErrors()
  const { form, dirty, reset, changed } = useDraft(record, fields)
  const fieldErrors = ref<Partial<Record<TemplateField, string>>>({})
  // The order of checkbox clicks does not change the set of supported harnesses.
  const selection = computed({
    get: () => form.value.harnesses,
    set: (values: Template['harnesses']) => {
      form.value.harnesses = [...values].sort()
      delete fieldErrors.value.harnesses
    },
  })
  const pending = ref(false)
  const controller = new AbortController()
  const { signal } = controller
  onUnmounted(() => controller.abort())
  async function submit() {
    if (pending.value) return
    fieldErrors.value = {}
    if (!form.value.template_name.trim()) {
      fieldErrors.value = { template_name: t('templates.errors.required') }
      return
    }
    const harnesses = form.value.harnesses
    if (!harnesses.length) {
      fieldErrors.value = { harnesses: t('templates.errors.harnesses') }
      return
    }
    pending.value = true
    const tag = form.value.tag.trim()
    const description = form.value.description.trim() ? form.value.description : null
    const current = record()
    try {
      if (current) {
        const body: UpdateTemplate = {}
        if (changed('description')) body.description = description
        if (changed('harnesses')) body.harnesses = harnesses
        const result = await send('patch', '/api/v1/templates/{id}', { signal, path: { id: current.id }, body })
        reset(result)
        saved(result)
        push('success', t('templates.saved'))
      } else {
        const created = await send('post', '/api/v1/templates', {
          signal, body: { template_name: form.value.template_name.trim(), tag: tag || null, description, harnesses, active: form.value.active },
        })
        forgetUnsavedChanges()
        push('success', t('templates.created', { name: created.name }))
        await router.push({ name: 'template', params: { id: created.id } })
      }
    } catch (error) {
      if (signal.aborted) return
      fieldErrors.value = errors.fields(error, !tag)
      if (!Object.keys(fieldErrors.value).length) errors.report(error)
    } finally {
      pending.value = false
    }
  }
  return { form, selection, dirty, reset, fieldErrors, pending, submit }
}
