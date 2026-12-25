import { expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useDraft } from './useDraft'

function setup() {
  const record = ref({ name: 'a', updated: 1 })
  const draft = effectScope().run(() => useDraft(() => record.value, ({ name }) => ({ name })))!
  return { record, ...draft }
}
it('follows the record until the reader edits it', async () => {
  const { record, form, dirty, reset } = setup()
  record.value = { name: 'b', updated: 2 }
  await nextTick()
  expect(form.value.name).toBe('b')
  form.value.name = 'mine'
  expect(dirty.value).toBe(true)
  record.value = { name: 'c', updated: 3 }
  await nextTick()
  expect(form.value.name).toBe('mine')
  reset()
  expect(form.value.name).toBe('c')
  expect(dirty.value).toBe(false)
})
it('shows a deferred refresh when edits are undone by hand', async () => {
  const { record, form, dirty } = setup()
  form.value.name = 'mine'
  record.value = { name: 'b', updated: 2 }
  await nextTick()
  expect(form.value.name).toBe('mine')
  form.value.name = 'a'
  await nextTick()
  expect(form.value.name).toBe('b')
  record.value = { name: 'b', updated: 3 }
  await nextTick()
  expect(form.value.name).toBe('b')
  expect(dirty.value).toBe(false)
})
it('is clean once the record matches the edits or a saved record replaces them', async () => {
  const { record, form, dirty, reset } = setup()
  form.value.name = 'b'
  record.value = { name: 'b', updated: 2 }
  await nextTick()
  expect(dirty.value).toBe(false)
  form.value.name = ' c '
  reset({ name: 'c', updated: 3 })
  expect(form.value.name).toBe('c')
  expect(dirty.value).toBe(false)
})

it('compares edited fields with their original values across a concurrent refresh', async () => {
  const record = ref({ name: 'old', choices: ['first'] })
  const draft = effectScope().run(() => useDraft(() => record.value, value => ({ ...value, choices: [...value.choices] })))!
  draft.form.value.name = 'mine'
  record.value = { name: 'old', choices: ['second'] }
  await nextTick()
  expect(draft.changed('name')).toBe(true)
  expect(draft.changed('choices')).toBe(false)
  draft.reset()
  expect(draft.form.value.choices).toEqual(['second'])
  expect(draft.changed('name')).toBe(false)
  draft.form.value.choices.push('first')
  expect(draft.changed('choices')).toBe(true)
})
