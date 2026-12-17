import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { get } from '../api/client'
import { RunStatus } from '../api/generated'
import { rid, run, sid } from '../test/fixtures'
import RunTabs from './RunTabs.vue'

vi.mock('../api/client', async (original) => ({ ...await original<typeof import('../api/client')>(), get: vi.fn() }))

const older = '44444444-4444-4444-8444-444444444444'
let wrapper: ReturnType<typeof mount>

async function render(path: string, selected = rid) {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/sessions/:sid/:rest(.*)*', component: { render: () => null } }] })
  await router.push(path)
  wrapper = mount(RunTabs, { props: { sid, selected }, global: { plugins: [router] } })
  await flushPromises()
}
const links = () => wrapper.findAll('a')

beforeEach(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  vi.mocked(get).mockImplementation(async (_path, options) => {
    const cursor = (options as { query?: { cursor?: string } }).query?.cursor
    return cursor
      ? { items: [run({ id: '55555555-5555-4555-8555-555555555555', number: 1, status: RunStatus.failed })], next_cursor: null }
      : { items: [run(), run({ id: older, number: 2, status: RunStatus.completed })], next_cursor: 'older' }
  })
})
afterEach(() => {
  wrapper.unmount()
  vi.resetAllMocks()
})

it('lists runs as links that mark the open run and keep the open view', async () => {
  await render(`/sessions/${sid}?tab=broker`)
  expect(wrapper.get('nav').attributes('aria-label')).toBe('Runs')
  expect(links().map((link) => [link.text().replace(/\s+/g, ' '), link.attributes('href'), link.attributes('aria-current') ?? null]))
    .toEqual([
      [expect.stringMatching(/^Run #3.*Running$/), `/sessions/${sid}/runs/${rid}?tab=broker`, 'page'],
      [expect.stringMatching(/^Run #2.*Completed$/), `/sessions/${sid}/runs/${older}?tab=broker`, null],
    ])
  expect(links()[0].classes()).toContain('selected')
  expect(links()[1].classes()).not.toContain('selected')
})

it('pages through older runs and returns to the first page', async () => {
  await render(`/sessions/${sid}`, older)
  expect(wrapper.find('button[aria-label="First page"]').exists()).toBe(false)
  await wrapper.get('button[aria-label="Next page"]').trigger('click')
  await flushPromises()
  expect(vi.mocked(get).mock.calls.at(-1)?.[1]).toMatchObject({ query: { cursor: 'older', order: 'desc', limit: 10 } })
  expect(links().map((link) => link.text())).toEqual([expect.stringContaining('Run #1')])
  expect(wrapper.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined()
  await wrapper.get('button[aria-label="First page"]').trigger('click')
  await flushPromises()
  expect(links()).toHaveLength(2)
  expect(wrapper.find('button[aria-label="First page"]').exists()).toBe(false)
})

it('holds a tab-sized placeholder while loading and offers a retry after a failure', async () => {
  let fail!: (cause: Error) => void
  vi.mocked(get).mockReturnValueOnce(new Promise((_, reject) => { fail = reject })).mockResolvedValue({ items: [run()], next_cursor: null })
  await render(`/sessions/${sid}`)
  expect(wrapper.get('[aria-label="Loading…"]').classes()).toContain('run-tabs')
  expect(links()).toHaveLength(0)
  fail(new Error('offline'))
  await flushPromises()
  expect(wrapper.get('[role="alert"]').text()).toContain('Could not load data')
  await wrapper.get('[role="alert"] button').trigger('click')
  await flushPromises()
  expect(links()).toHaveLength(1)
})

it('hides the pager when every run fits on one page', async () => {
  vi.mocked(get).mockResolvedValue({ items: [run()], next_cursor: null })
  await render(`/sessions/${sid}`)
  expect(wrapper.find('button').exists()).toBe(false)
  expect(links()).toHaveLength(1)
})
