import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ApiError, get, send } from '../api/client'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, type ServiceDetails } from '../api/generated'
import { sectionLinks } from '../router'
import { credential, draft, nextCredential, serviceBody, servicePatch, validateService } from './serviceDraft'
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
  const basic = computed(() => form.value.delivery === Delivery.broker && form.value.auth === Auth.basic)
  function basicFields() {
    return ['username', 'password'].map(field => credential(field, record.value?.credentials[field]))
  }
  const basicOnly = ref(basicFields())
  // A single-key broker can reuse one mapping, but must never choose among several.
  const single = ref(credential('key'))
  const singleEdited = computed(() => !!(single.value.name || single.value.value))
  function addCredential() {
    const rows = form.value.credentials
    rows.push(nextCredential(singleEdited.value ? [...rows, single.value] : rows, record.value))
    if (!singleEdited.value) single.value = nextCredential(rows, record.value)
  }
  const active = computed(() => {
    const current = form.value
    if (current.delivery === Delivery.direct) return current
    if (!basic.value) return current.credentials.length === 1 ? current : { ...current, credentials: [single.value] }
    const credentials = basicOnly.value.map(row => current.credentials.find(item => item.field === row.field) ?? row)
    return { ...current, credentials }
  })
  watch(() => form.value.delivery, delivery => {
    const current = form.value
    if (delivery === Delivery.direct && !current.credentials.length && singleEdited.value) {
      current.credentials.push(single.value)
      single.value = nextCredential(current.credentials, record.value)
    }
  })
  watch([
    () => form.value.environment.length, () => form.value.credentials.length,
    () => form.value.delivery, () => form.value.auth,
  ], () => {
    for (const key of errors.value) {
      if (['environment', 'credentials', 'secrets', 'broker'].includes(key.split('.')[0])) errors.value.delete(key)
    }
  })
  const blank = JSON.stringify(draft())
  const changes = computed(() => record.value && servicePatch(active.value, record.value))
  const canSave = computed(() => !changes.value || Object.keys(changes.value).length > 0)
  // Guard every draft against polling and navigation. Only the visible assignments may be saved.
  const dirty = computed(() => {
    const current = record.value
    if (singleEdited.value || basicOnly.value.some(row =>
      row.replacing || row.value || row.name !== (current?.credentials[row.field] ?? ''))) return true
    if (!current) return JSON.stringify(form.value) !== blank
    return canSave.value || (active.value !== form.value && Object.keys(servicePatch(form.value, current)).length > 0)
  })
  const redirected = computed(() => {
    const patch = changes.value
    const current = record.value
    return !!current && !!patch && !!(patch.endpoint !== undefined || patch.delivery || patch.broker || patch.credentials || patch.environment)
      && active.value.credentials.some(row => !row.replacing && Object.hasOwn(current.credentials, row.field))
  })
  function reset(next = resource.data.value ?? record.value) {
    record.value = next
    for (const row of basicOnly.value) row.value = ''
    basicOnly.value = basicFields()
    for (const row of form.value.credentials) row.value = ''
    form.value = draft(next)
    single.value.value = ''
    single.value = nextCredential(form.value.credentials, next)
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
  async function submit() {
    if (pending.value || !canSave.value) return
    errors.value = validateService(active.value, record.value)
    if (errors.value.size) return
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
  return { resource, record, form, active, errors, basic, pending, redirected, dirty, canSave, addCredential, submit, remove, reset }
}
