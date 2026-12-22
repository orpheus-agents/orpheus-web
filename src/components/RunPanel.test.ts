import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { get } from '../api/client'
import { streamEvents } from '../api/stream'
import { history, rid, run, sid } from '../test/fixtures'
import RunPanel from './RunPanel.vue'

vi.mock('../api/client', async (original) => ({ ...await original<typeof import('../api/client')>(), get: vi.fn() }))
vi.mock('../api/stream', () => ({ streamEvents: vi.fn() }))
vi.mock('../composables/useToasts', () => ({ useToasts: () => ({ push: vi.fn(), clear: vi.fn() }) }))

const brokerPath = '/api/v1/sessions/{sid}/runs/{rid}/broker-requests'
const brokerCalls = () => vi.mocked(get).mock.calls.filter(([path]) => path === brokerPath).length
let wrapper: ReturnType<typeof mount>
let router: ReturnType<typeof createRouter>

async function render(path = `/sessions/${sid}/runs/${rid}`) {
  router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/sessions/:sid/runs/:rid', component: { render: () => null } }] })
  await router.push(path)
  wrapper = mount(RunPanel, { props: { sid, run: run() }, global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
}
const tabs = () => wrapper.findAll('[role="tab"]')
const header = () => wrapper.get('[role="tablist"]').element.parentElement!
const panel = (name: string) => wrapper.get<HTMLElement>(`#run-panel-${name}`)

beforeEach(() => {
  vi.useFakeTimers()
  Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  vi.mocked(get).mockImplementation(async (path) => path.endsWith('/history') ? history() : { items: [], next_cursor: null })
  // An open stream that never delivers: the conversation stays live without further requests.
  vi.mocked(streamEvents).mockImplementation((_sid, _cursor, signal, _receive, connected) => {
    connected()
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))))
  })
})
afterEach(() => {
  wrapper.unmount()
  vi.useRealTimers()
  vi.resetAllMocks()
})

it('opens the conversation by default with its stream state in the header', async () => {
  await render()
  expect(tabs().map((tab) => [tab.text(), tab.attributes('aria-selected'), tab.attributes('tabindex')]))
    .toEqual([['Conversation', 'true', '0'], ['Broker', 'false', '-1']])
  expect(panel('dialog').attributes('aria-labelledby')).toBe('run-tab-dialog')
  expect(panel('dialog').findAll('article')).toHaveLength(3)
  expect(panel('dialog').text()).toContain('exec_command')
  expect(header().textContent).toContain('Live')
  expect(panel('broker').element.style.display).toBe('none')
  expect(panel('broker').element.children).toHaveLength(0)
  expect(brokerCalls()).toBe(0)
})

it('mounts the broker feed on its first visit, keeps it while hidden and polls only while shown', async () => {
  await render()
  await tabs()[1].trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({ tab: 'broker' })
  expect(tabs()[1].attributes('aria-selected')).toBe('true')
  expect(brokerCalls()).toBe(1)
  expect(header().textContent).toContain('Updated')
  expect(header().textContent).not.toContain('Live')
  await vi.advanceTimersByTimeAsync(5000)
  expect(brokerCalls()).toBe(2)

  await tabs()[0].trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
  expect(panel('broker').element.style.display).toBe('none')
  expect(panel('broker').text()).toContain('No broker requests recorded')
  expect(header().textContent).toContain('Live')
  await vi.advanceTimersByTimeAsync(30_000)
  expect(brokerCalls()).toBe(2)

  await tabs()[1].trigger('click')
  await flushPromises()
  expect(brokerCalls()).toBe(3)
})

it('opens the view named in the address and keeps other query parameters', async () => {
  await render(`/sessions/${sid}/runs/${rid}?tab=broker&from=list`)
  expect(tabs()[1].attributes('aria-selected')).toBe('true')
  expect(panel('dialog').element.style.display).toBe('none')
  expect(brokerCalls()).toBe(1)
  await tabs()[0].trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({ from: 'list' })
})

it('moves between views with arrow keys, Home and End, and focus follows the selection', async () => {
  await render()
  const list = wrapper.get('[role="tablist"]')
  for (const [key, selected] of [['ArrowRight', 1], ['ArrowRight', 0], ['ArrowLeft', 1], ['Home', 0], ['End', 1]] as const) {
    await list.trigger('keydown', { key })
    await flushPromises()
    expect(tabs()[selected].attributes('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(tabs()[selected].element)
  }
  await list.trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({ tab: 'broker' })
})

it('starts the next view at the top of the panel when its header is pinned', async () => {
  await render()
  const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  const rect = vi.spyOn(wrapper.element as HTMLElement, 'getBoundingClientRect')
  rect.mockReturnValue({ top: 120 } as DOMRect)
  await tabs()[1].trigger('click')
  await flushPromises()
  expect(scrollBy).not.toHaveBeenCalled()
  rect.mockReturnValue({ top: -640 } as DOMRect)
  await tabs()[1].trigger('click')
  await flushPromises()
  expect(scrollBy).not.toHaveBeenCalled()
  await tabs()[0].trigger('click')
  await flushPromises()
  expect(scrollBy).toHaveBeenCalledWith({ top: -640 })
})
