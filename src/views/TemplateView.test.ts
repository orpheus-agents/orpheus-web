import { afterEach, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { ApiError, get, send } from '../api/client'
import { TemplateHarnesses as Harness } from '../api/generated'
import { template, templateId } from '../test/fixtures'
import { provideToasts } from '../composables/useToasts'
import TemplateView from './TemplateView.vue'

vi.mock('../api/client', async (original) => ({ ...await original<typeof import('../api/client')>(), get: vi.fn(), send: vi.fn() }))
let wrapper: ReturnType<typeof mount>
afterEach(() => { wrapper?.unmount(); vi.useRealTimers(); vi.resetAllMocks() })

async function openTemplate() {
  const router = createRouter({ history: createMemoryHistory(), routes: [
    { path: '/settings/templates/:id', name: 'template', component: TemplateView, props: true },
    { path: '/settings/templates', name: 'templates', component: { render: () => null } },
  ] })
  await router.push(`/settings/templates/${templateId}`)
  await flushPromises()
  let toasts!: ReturnType<typeof provideToasts>
  wrapper = mount(defineComponent({ setup() { toasts = provideToasts(); return () => h(RouterView) } }), { global: { plugins: [router] } })
  await flushPromises()
  return toasts
}

it('keeps a failed deletion on screen when another change of the same record succeeds', async () => {
  vi.mocked(get).mockResolvedValue(template())
  const toasts = await openTemplate()
  async function confirm(name: string) {
    await wrapper.findAll('button').find((button) => button.text() === name)!.trigger('click')
    await wrapper.get('[role="alertdialog"][open]').findAll('button').find((button) => button.text() !== 'Cancel')!.trigger('click')
    await flushPromises()
  }
  const kinds = () => toasts.toasts.value.map(({ kind }) => kind)
  vi.mocked(send).mockRejectedValueOnce(new ApiError(503))
  await confirm('Delete')
  expect(kinds()).toEqual(['error'])
  vi.mocked(send).mockResolvedValueOnce(template({ active: false }))
  await confirm('Disable')
  expect(kinds()).toEqual(['error', 'success'])
  vi.mocked(send).mockResolvedValueOnce(undefined)
  await confirm('Delete')
  expect(kinds()).toEqual(['success', 'success'])
})

it('keeps a confirmed write when an earlier poll completes late', async () => {
  vi.useFakeTimers()
  Object.defineProperty(document, 'hidden', { value: false, configurable: true })
  let finishOld!: (value: ReturnType<typeof template>) => void
  let finishNew!: (value: ReturnType<typeof template>) => void
  vi.mocked(get)
    .mockResolvedValueOnce(template())
    .mockImplementationOnce(() => new Promise((resolve) => { finishOld = resolve }))
    .mockImplementationOnce(() => new Promise((resolve) => { finishNew = resolve }))
  vi.mocked(send).mockResolvedValue(template({ active: false }))
  await openTemplate()
  await vi.advanceTimersByTimeAsync(30_000)
  const oldSignal = vi.mocked(get).mock.calls[1]![1].signal
  await wrapper.findAll('button').find((button) => button.text() === 'Disable')!.trigger('click')
  await flushPromises()
  expect(send).not.toHaveBeenCalled()
  await wrapper.get('[role="alertdialog"]').findAll('button').find((button) => button.text() === 'Disable')!.trigger('click')
  await flushPromises()
  expect(oldSignal.aborted).toBe(true)
  expect(get).toHaveBeenCalledTimes(3)
  // Even a transport that delivers an aborted response must not restore active=true.
  finishOld(template())
  await flushPromises()
  expect(wrapper.findAll('button').some((button) => button.text() === 'Enable')).toBe(true)
  expect(wrapper.findAll('button').some((button) => button.text() === 'Disable')).toBe(false)
  finishNew(template({ active: false }))
  await flushPromises()
})

it('saves only the edited description after a poll changes the supported harnesses', async () => {
  vi.useFakeTimers()
  Object.defineProperty(document, 'hidden', { value: false, configurable: true })
  const updated = template({ harnesses: [Harness.opencode] })
  const saved = { ...updated, description: 'Local edit' }
  vi.mocked(get).mockResolvedValueOnce(template()).mockResolvedValueOnce(updated).mockResolvedValue(saved)
  vi.mocked(send).mockResolvedValue(saved)
  await openTemplate()
  await wrapper.get('textarea').setValue(saved.description)
  await vi.advanceTimersByTimeAsync(30_000)
  await flushPromises()
  expect(get).toHaveBeenCalledTimes(2)
  await wrapper.get('form').trigger('submit')
  await flushPromises()
  expect(send).toHaveBeenCalledWith('patch', '/api/v1/templates/{id}', expect.objectContaining({
    path: { id: templateId }, body: { description: saved.description },
  }))
  expect(wrapper.get<HTMLInputElement>(`input[value="${Harness.opencode}"]`).element.checked).toBe(true)
  expect(wrapper.get<HTMLInputElement>(`input[value="${Harness.codex}"]`).element.checked).toBe(false)
})
