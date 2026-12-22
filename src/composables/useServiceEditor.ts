import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ApiError, get, send } from '../api/client'
import type { ServiceDetails } from '../api/generated'
import { sectionLinks } from '../router'
import { useServiceCredentials } from './useServiceCredentials'
import { credential, draft, serviceBody, servicePatch, validateService } from './serviceDraft'
import { useResource } from './useResource'
import { useToasts } from './useToasts'
import { forgetUnsavedChanges } from './useUnsavedChanges'

export function useServiceEditor(id: string | undefined) {
  const router = useRouter()
  const { t } = useI18n()
  const saving = useToasts()
  const removal = useToasts()
  const path = { id: id ?? '' }
  const resource = useResource((signal) => get('/api/v1/services/{id}', { path, signal }), () => id ?? null, { interval: 30_000 })
  // The record the form was filled from. A refresh replaces it only while nobody has started editing.
  const record = shallowRef<ServiceDetails>()
  const form = ref(draft())
  const errors = ref(new Set<string>())
  const pending = ref(false)
  const controller = new AbortController()
  const { signal } = controller
  const { active, basic, keySource, addCredential, hiddenEdits, resetCredentials } = useServiceCredentials(form, record)
  const confirmDiscard = ref(false)
  watch([
    () => form.value.environment.length, () => form.value.credentials.length,
    () => form.value.delivery, () => form.value.auth, keySource,
  ], () => {
    for (const key of errors.value) {
      if (['environment', 'credentials', 'secrets', 'broker'].includes(key.split('.')[0])) errors.value.delete(key)
    }
  })
  const blank = JSON.stringify({ ...draft(), credentials: [credential('key')] })
  const changes = computed(() => record.value && servicePatch(active.value, record.value))
  const canSave = computed(() => !changes.value || Object.keys(changes.value).length > 0)
  const dirty = computed(() => hiddenEdits.value || (record.value ? canSave.value : JSON.stringify(active.value) !== blank))
  const redirected = computed(() => {
    const patch = changes.value
    const current = record.value
    return !!current && !!patch && !!(patch.endpoint !== undefined || patch.delivery || patch.broker || patch.credentials || patch.environment)
      && active.value.credentials.some(row => !row.replacing && Object.hasOwn(current.credentials, row.field))
  })
  function reset(next = resource.data.value ?? record.value) {
    record.value = next
    confirmDiscard.value = false
    resetCredentials()
    form.value = draft(next)
    errors.value.clear()
  }
  watch([resource.data, dirty], ([next, editing]) => {
    if (next && !(record.value && editing) && JSON.stringify(next) !== JSON.stringify(record.value)) reset(next)
  })
  onUnmounted(() => { controller.abort(); reset() })

  function report(cause: unknown, { push }: ReturnType<typeof useToasts>) {
    if (signal.aborted) return
    if (cause instanceof ApiError) {
      if (cause.status === 404) {
        reset()
        resource.error.value = cause
        return
      }
      if (cause.status === 409) errors.value.add('code')
      if (cause.status === 422) {
        for (const { path: [, group, key] } of cause.problem?.details ?? []) {
          if (typeof group !== 'string') continue
          const index = group === 'environment' ? form.value.environment.findIndex(item => item.name === key)
            : group === 'credentials' || group === 'secrets' ? active.value.credentials.findIndex(item => item.field === key) : -1
          errors.value.add(index >= 0 ? group + '.' + index : group)
        }
      }
    }
    if (!errors.value.size) push('error', t('services.failed'))
  }
  async function submit(discardHidden = false) {
    if (pending.value || !canSave.value) return
    errors.value = validateService(active.value, record.value)
    if (errors.value.size) return
    if (hiddenEdits.value && !discardHidden) {
      confirmDiscard.value = true
      return
    }
    confirmDiscard.value = false
    pending.value = true
    try {
      const result = changes.value
        ? await send('patch', '/api/v1/services/{id}', { path, signal, body: changes.value })
        : await send('post', '/api/v1/services', { signal, body: serviceBody(active.value) })
      if (signal.aborted) return
      reset(result)
      if (id) {
        saving.push('success', t('catalog.saved'))
        resource.data.value = result
        // Cancel reads started before this write so a late snapshot cannot undo the confirmed state.
        void resource.refresh()
      } else {
        forgetUnsavedChanges()
        saving.push('success', t('services.created', { name: result.name }))
        await router.replace({ name: 'service', params: { id: result.id } })
      }
    } catch (cause) { report(cause, saving) }
    finally { pending.value = false }
  }
  async function remove() {
    if (!record.value || pending.value) return
    const { name } = record.value
    pending.value = true
    errors.value.clear()
    try {
      await send('delete', '/api/v1/services/{id}', { path, signal })
      if (signal.aborted) return
      reset()
      forgetUnsavedChanges()
      removal.push('success', t('services.deleted', { name }))
      await router.push(sectionLinks.services)
    } catch (cause) { report(cause, removal) }
    finally { pending.value = false }
  }
  return { resource, record, form, active, errors, basic, keySource, pending, redirected, dirty, canSave, confirmDiscard, addCredential, submit, remove, reset }
}
