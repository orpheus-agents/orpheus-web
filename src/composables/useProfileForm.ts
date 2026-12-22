import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { send } from '../api/client'
import type { CodexProfile, Profile, UpdateProfile } from '../api/generated'
import { useAccountOptions } from './useAccountOptions'
import { useCatalogMutation } from './useCatalogMutation'
import { useDraft } from './useDraft'
import { forgetUnsavedChanges } from './useUnsavedChanges'

function fields(record?: Profile) {
  const { effort, summary, personality, service_tier = '' } = record?.codex ?? {} as CodexProfile
  return {
    name: record?.name ?? '', account_id: record?.account_id ?? '', description: record?.description ?? '', model: record?.model ?? '',
    instructions: record?.instructions ?? '', active: true, variant: record?.opencode?.variant ?? '',
    codex: { effort, summary, personality, service_tier } as CodexProfile,
  }
}
export function useProfileForm(record: () => Profile | undefined, saved: (record: Profile) => void) {
  const { t } = useI18n()
  const router = useRouter()
  const { push, ...mutation } = useCatalogMutation()
  const { form, dirty, reset } = useDraft(record, fields)
  const accounts = useAccountOptions(() => form.value.account_id)
  const harness = computed(() => record()?.harness ?? accounts.current.value?.harness)
  async function submit() {
    const { account_id, description, instructions, active, codex } = form.value
    mutation.fieldErrors.value = {}
    for (const field of ['name', 'account_id', 'model'] as const) if (!form.value[field].trim()) mutation.fieldErrors.value[field] = t('catalog.required')
    if (Object.keys(mutation.fieldErrors.value).length) return
    const body = { account_id, description: description || null, model: form.value.model.trim(), instructions }
    const variant = form.value.variant.trim()
    const name = form.value.name.trim()
    const current = record()
    const result = await mutation.run((signal) => {
      if (current) {
        // Explicit null removes an old optional setting; omission preserves it in PATCH.
        const patch: UpdateProfile = { ...body }
        if (harness.value === 'codex') patch.codex = { effort: codex.effort ?? null, summary: codex.summary ?? null, personality: codex.personality ?? null, service_tier: codex.service_tier || null }
        if (harness.value === 'opencode') patch.opencode = { variant: variant || null }
        return send('patch', '/api/v1/profiles/{id}', { signal, path: { id: current.id }, body: patch })
      }
      const created = { ...codex }
      if (!created.service_tier) delete created.service_tier
      return send('post', '/api/v1/profiles', { signal, body: { ...body, ...(harness.value === 'codex' && { codex: created }), ...(harness.value === 'opencode' && variant && { opencode: { variant } }), name, active } })
    })
    if (!result.ok) return
    if (current) {
      reset(result.value)
      saved(result.value)
      push('success', t('catalog.saved'))
    } else {
      forgetUnsavedChanges()
      push('success', t('profiles.created', { name }))
      await router.push({ name: 'profile', params: { id: result.value.id } })
    }
  }
  return { ...mutation, form, dirty, reset, accounts, harness, submit }
}
