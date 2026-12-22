import { computed, ref, watch, type Ref } from 'vue'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, type ServiceDetails } from '../api/generated'
import { credential, nextCredential, type ServiceDraft } from './serviceDraft'

export function useServiceCredentials(form: Ref<ServiceDraft>, record: Readonly<Ref<ServiceDetails | undefined>>) {
  const basic = computed(() => form.value.delivery === Delivery.broker && form.value.auth === Auth.basic)
  function basicFields() {
    return ['username', 'password'].map(field => credential(field, record.value?.credentials[field]))
  }
  const basicOnly = ref(basicFields())
  // A single-key broker can reuse one mapping, but must never choose among several.
  const single = ref(credential('key'))
  const singleEdited = computed(() => !!(single.value.name || single.value.value))
  // Choose only when two distinct drafts exist. Clearing an input must not switch keys mid-edit.
  const keySource = ref<Delivery>()
  watch(() => form.value.credentials.length, count => {
    keySource.value = count === 1 && singleEdited.value ? Delivery.broker : undefined
    if (!singleEdited.value) single.value = nextCredential(form.value.credentials, record.value)
  })
  function addCredential() {
    const rows = form.value.credentials
    rows.push(nextCredential(singleEdited.value ? [...rows, single.value] : rows, record.value))
  }
  const active = computed(() => {
    const current = form.value
    if (current.delivery === Delivery.direct) return current
    if (!basic.value) {
      if (current.credentials.length === 1 && keySource.value !== Delivery.broker) return current
      return { ...current, credentials: [single.value] }
    }
    const credentials = basicOnly.value.map(row => current.credentials.find(item => item.field === row.field) ?? row)
    return { ...current, credentials }
  })
  // Only seed Direct the first time a new service visits it. An empty list can be intentional.
  let visitedDirect = false
  watch(() => form.value.delivery, delivery => {
    const current = form.value
    if (delivery !== Delivery.direct || record.value || visitedDirect) return
    visitedDirect = true
    if (singleEdited.value) {
      current.credentials.push(single.value)
      single.value = nextCredential(current.credentials, record.value)
    }
  })

  const hiddenEdits = computed(() => {
    const visible = active.value.credentials
    return [...form.value.credentials, ...basicOnly.value, single.value].some(row =>
      !visible.includes(row) && (row.replacing || row.value || row.name !== (record.value?.credentials[row.field] ?? '')))
  })
  function resetCredentials() {
    visitedDirect = false
    keySource.value = undefined
    for (const row of [...basicOnly.value, ...form.value.credentials, single.value]) row.value = ''
    basicOnly.value = basicFields()
    single.value = nextCredential([], record.value)
  }
  return { active, basic, keySource, addCredential, hiddenEdits, resetCredentials }
}
