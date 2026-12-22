import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { get, send } from '../api/client'
import { createFileAccount } from '../api/accountAuth'
import { CreateLLMAccountAuth_mode, CreateLLMAccountHarness, type LlmAccountDetails } from '../api/generated'
import { useCatalogMutation } from './useCatalogMutation'
import { useDraft } from './useDraft'
import { useResource } from './useResource'
import { forgetUnsavedChanges } from './useUnsavedChanges'

export function validAuthJSON(text: string) {
  if (new TextEncoder().encode(text).length > 1024 * 1024) return false
  try { const value: unknown = JSON.parse(text); return value !== null && typeof value === 'object' && !Array.isArray(value) } catch { return false }
}
// An empty choice is the placeholder. The manual option uses null so every native ID stays selectable.
const fields = (record?: LlmAccountDetails) => ({
  name: record?.name ?? '', harness: CreateLLMAccountHarness.codex, auth_mode: CreateLLMAccountAuth_mode.account, active: true,
  providerChoice: '' as string | null, customProviderId: '', credential_store: '', auth_file: '', api_key: '',
})
export function useAccountForm(record: () => LlmAccountDetails | undefined, saved: (record: LlmAccountDetails) => void) {
  const { t } = useI18n()
  const router = useRouter()
  const { push, ...mutation } = useCatalogMutation()
  const { form, dirty, reset } = useDraft(record, fields)
  const needsProvider = computed(() => !record() && form.value.harness === CreateLLMAccountHarness.opencode && form.value.auth_mode === CreateLLMAccountAuth_mode.api_key)
  const stores = useResource((signal) => get('/api/v1/credential-stores', { signal }), () => record() ? null : 'credential-stores', { interval: 30_000 })
  function validate() {
    const { name, auth_mode, credential_store, auth_file, api_key, providerChoice, customProviderId } = form.value
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = t('catalog.required')
    if (record()) return errors
    if (auth_mode === CreateLLMAccountAuth_mode.account) {
      if (!credential_store) errors.credential_store = t('catalog.required')
      if (!validAuthJSON(auth_file)) errors.auth_file = t('accounts.invalidAuth')
    } else if (!api_key.trim()) errors.api_key = t('catalog.required')
    if (needsProvider.value && !(providerChoice ?? customProviderId.trim())) errors.provider = t('catalog.required')
    return errors
  }
  async function submit() {
    mutation.fieldErrors.value = validate()
    if (Object.keys(mutation.fieldErrors.value).length) return
    const { harness, auth_mode, active, credential_store, auth_file, api_key, providerChoice, customProviderId } = form.value
    const name = form.value.name.trim()
    const current = record()
    const result = await mutation.run((signal) => {
      if (current) return send('patch', '/api/v1/llm-accounts/{id}', { signal, path: { id: current.id }, body: { name } })
      const body = { name, harness, auth_mode, active }
      return auth_mode === CreateLLMAccountAuth_mode.account
        ? createFileAccount({ ...body, credential_store }, auth_file, signal)
        : send('post', '/api/v1/llm-accounts', { signal, body: { ...body, ...(needsProvider.value && { provider: providerChoice ?? customProviderId.trim() }), api_key } })
    })
    if (!result.ok) return
    if (current) {
      reset(result.value)
      saved(result.value)
      push('success', t('catalog.saved'))
    } else {
      reset()
      forgetUnsavedChanges()
      push('success', t('accounts.created', { name }))
      await router.push({ name: 'account', params: { id: result.value.id } })
    }
  }
  return { ...mutation, form, dirty, reset, needsProvider, stores, submit }
}
