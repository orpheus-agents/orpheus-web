import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ApiError, get, send } from '../api/client'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, type ServiceDetails } from '../api/generated'
import { credential, draft, serviceBody, servicePatch, validateRows } from './serviceDraft'
import { useToasts } from './useToasts'

export function useServiceEditor(id: string | undefined) {
  const router = useRouter()
  const { t } = useI18n()
  const { push } = useToasts()
  const record = shallowRef<ServiceDetails>()
  const form = ref(draft())
  const errors = ref(new Set<string>())
  const error = shallowRef<unknown>()
  const pending = ref(false)
  const missing = computed(() => error.value instanceof ApiError && [404, 422].includes(error.value.status))
  const controller = new AbortController()
  const { signal } = controller
  const basic = computed(() => form.value.delivery === Delivery.broker && form.value.auth === Auth.basic)
  const changes = computed(() => record.value && servicePatch(form.value, record.value))
  const redirected = computed(() => {
    const patch = changes.value
    const current = record.value
    return current && patch && (patch.endpoint !== undefined || patch.delivery || patch.broker || patch.credentials || patch.environment)
      && form.value.credentials.some(row => !row.replacing && Object.hasOwn(current.credentials, row.field))
  })
  let regular: typeof form.value.credentials | undefined
  watch(basic, active => {
    if (active) {
      const current = form.value.credentials
      regular = current
      form.value.credentials = ['username', 'password'].map(field => current.find(item => item.field === field)
        ?? credential(field, record.value?.credentials[field]))
    } else if (regular) {
      form.value.credentials = regular
      regular = undefined
    }
  }, { flush: 'sync' })
  function reset() {
    for (const row of regular ?? []) row.value = ''
    regular = undefined
    for (const row of form.value.credentials) row.value = ''
    form.value = draft(record.value)
    errors.value.clear()
  }
  onUnmounted(() => { controller.abort(); reset() })
  const path = { id: id ?? '' }
  async function load() {
    if (!id || pending.value) return
    pending.value = true
    error.value = undefined
    try {
      const data = await get('/api/v1/services/{id}', { path, signal })
      if (!signal.aborted) {
        record.value = data
        reset()
      }
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally { pending.value = false }
  }
  void load()

  function report(cause: unknown) {
    if (signal.aborted) return
    if (cause instanceof ApiError) {
      if (cause.status === 404) {
        reset()
        error.value = cause
        return
      }
      if (cause.status === 409) errors.value.add('code')
      if (cause.status === 422) {
        for (const { path: [, group, key] } of cause.problem?.details ?? []) {
          if (typeof group !== 'string') continue
          const index = group === 'environment' ? form.value.environment.findIndex(item => item.name === key)
            : group === 'credentials' || group === 'secrets' ? form.value.credentials.findIndex(item => item.field === key) : -1
          errors.value.add(index >= 0 ? group + '.' + index : group)
        }
      }
    }
    push(t(errors.value.size ? 'services.check' : 'services.failed'))
  }
  async function submit() {
    if (pending.value || (changes.value && !Object.keys(changes.value).length)) return
    errors.value = validateRows(form.value, record.value)
    if (errors.value.size) return push(t('services.check'))
    pending.value = true
    try {
      const result = changes.value
        ? await send('patch', '/api/v1/services/{id}', { path, signal, body: changes.value })
        : await send('post', '/api/v1/services', { signal, body: serviceBody(form.value) })
      if (signal.aborted) return
      record.value = result
      reset()
      push(t('services.saved'))
      if (!id) await router.replace({ name: 'service', params: { id: result.id } })
    } catch (cause) { report(cause) }
    finally { pending.value = false }
  }
  async function remove() {
    if (!record.value || pending.value) return
    pending.value = true
    errors.value.clear()
    try {
      await send('delete', '/api/v1/services/{id}', { path, signal })
      if (signal.aborted) return
      reset()
      push(t('services.deleted'))
      await router.push({ name: 'services' })
    } catch (cause) { report(cause) }
    finally { pending.value = false }
  }
  return { record, form, errors, basic, error, missing, pending, redirected, changes, submit, remove, reset, load }
}
