import { onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { send } from '../api/client'
import type { Template } from '../api/generated'
import { useDraft } from './useDraft'
import { useTemplateErrors, type TemplateField } from './useTemplateActions'
import { forgetUnsavedChanges } from './useUnsavedChanges'

const fields = (record?: Template) => ({ template_name: record?.template_name ?? '', tag: record?.tag ?? '', description: record?.description ?? '', active: true })

/** Registers a template after AgentBox has checked its name and tag, or edits the description of a stored one. */
export function useTemplateForm(record: () => Template | undefined, saved: (record: Template) => void) {
  const { t } = useI18n()
  const router = useRouter()
  const { push, ...errors } = useTemplateErrors()
  const { form, dirty, reset } = useDraft(record, fields)
  const fieldErrors = ref<Partial<Record<TemplateField, string>>>({})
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
    pending.value = true
    const tag = form.value.tag.trim()
    const description = form.value.description.trim() ? form.value.description : null
    const current = record()
    try {
      if (current) {
        const result = await send('patch', '/api/v1/templates/{id}', { signal, path: { id: current.id }, body: { description } })
        reset(result)
        saved(result)
        push('success', t('templates.saved'))
      } else {
        const created = await send('post', '/api/v1/templates', {
          signal, body: { template_name: form.value.template_name.trim(), tag: tag || null, description, active: form.value.active },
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
  return { form, dirty, reset, fieldErrors, pending, submit }
}
