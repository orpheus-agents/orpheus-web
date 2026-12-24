import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { ApiError, get } from '../api/client'
import { RunStatus, SessionExclude, type operations } from '../api/generated'
import { useSessions } from './useSessions'
import { useSettings } from './useSettings'

vi.mock('../api/client', async (original) => ({ ...await original<typeof import('../api/client')>(), get: vi.fn() }))
let wrapper: ReturnType<typeof mount>
let state: ReturnType<typeof useSessions>
const screen = defineComponent({ setup() { state = useSessions(); return () => null } })
async function start(url: string) {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/sessions', name: 'sessions', component: screen }] })
  await router.push(url)
  await flushPromises()
  wrapper = mount(defineComponent({ render: () => h(RouterView) }), { global: { plugins: [router] } })
  await flushPromises()
  return router
}
const query = () => vi.mocked(get).mock.calls.at(-1)![1].query! as NonNullable<operations['list_sessions']['parameters']['query']>
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-09-25T12:00:00Z'))
  Object.defineProperty(document, 'hidden', { value: false, configurable: true })
  vi.mocked(get).mockResolvedValue({ items: [], next_cursor: 'next' })
})
afterEach(() => { wrapper?.unmount(); vi.useRealTimers(); vi.resetAllMocks() })
it.each(['/sessions', '/sessions?activity=inactive'])('omits large fields on %s including refresh and pagination', async (path) => {
  const router = await start(path)
  const exclude = [SessionExclude.configuration_agent_instructions, SessionExclude.configuration_hooks, SessionExclude.final_message]
  expect(query().exclude).toEqual(exclude)
  await vi.advanceTimersByTimeAsync(5000)
  expect(get).toHaveBeenCalledTimes(2)
  expect(query().exclude).toEqual(exclude)
  await state.page('next')
  await flushPromises()
  expect(query()).toMatchObject({ cursor: 'next', exclude })
  expect(router.currentRoute.value.query).not.toHaveProperty('exclude')
})
it('filters by substrings while typing, waits for a whole external key and forgets pending text when the list is left', async () => {
  const router = await start('/sessions?cursor=c')
  state.filters.model = 'gp'
  await vi.advanceTimersByTimeAsync(200)
  state.filters.model = 'gpt '
  await vi.advanceTimersByTimeAsync(299)
  expect(get).toHaveBeenCalledTimes(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(query()).toMatchObject({ model_contains: 'gpt', cursor: undefined })
  // The space typed between two words must survive its own request.
  expect(state.filters.model).toBe('gpt ')
  state.filters.external_key = 'issue:4'
  await vi.advanceTimersByTimeAsync(1000)
  expect(get).toHaveBeenCalledTimes(2)
  state.filters.namespace = 'late'
  await flushPromises()
  wrapper.unmount()
  await vi.advanceTimersByTimeAsync(1000)
  expect(router.currentRoute.value.query).not.toHaveProperty('namespace')
})
it('keeps spaces in exact external keys but omits a blank key', async () => {
  await start('/sessions')
  state.filters.external_key = ' issue:405 '
  await state.applyFilters()
  await flushPromises()
  expect(query().external_key).toBe(' issue:405 ')
  state.filters.external_key = '  '
  await state.applyFilters()
  await flushPromises()
  expect(query().external_key).toBeUndefined()
})
it('keeps a date draft separate from automatic filters until Apply', async () => {
  const router = await start('/sessions?activity=inactive')
  state.filters.period = 'custom'
  state.changePeriod()
  state.filters.from = '2026-09-10T00:00:00Z'
  state.filters.namespace = 'test'
  await vi.advanceTimersByTimeAsync(350)
  expect(query()).toMatchObject({ namespace_contains: 'test', last_run_created_from: undefined, last_run_created_to: undefined })
  expect(state.filters).toMatchObject({ period: 'custom', from: '2026-09-10T00:00:00Z' })
  state.filters.to = '2026-09-11T00:00:00Z'
  await state.apply()
  await flushPromises()
  state.filters.from = '2026-09-09T00:00:00Z'
  state.filters.profile = 'default'
  await state.applyFilters()
  await flushPromises()
  expect(query()).toMatchObject({ profile: 'default', last_run_created_from: '2026-09-10T00:00:00Z', last_run_created_to: '2026-09-11T00:00:00Z' })
  expect(state.filters.from).toBe('2026-09-09T00:00:00Z')
  await router.push('/sessions?activity=inactive&period=custom&from=2026-09-10T00:00:00Z')
  await flushPromises()
  expect(query().last_run_created_from).toBeUndefined()
})
it('tells a filtered list from an empty one and clears the filters without leaving past sessions', async () => {
  const router = await start('/sessions?activity=inactive&period=7d&status=failed&namespace=x&external_key=k')
  expect(state.filtered.value).toBe(true)
  await state.showAll()
  await flushPromises()
  expect(router.currentRoute.value.query).toMatchObject({ activity: 'inactive', period: 'all' })
  expect(query()).toMatchObject({ activity: 'inactive', namespace_contains: undefined, external_key: undefined, status: undefined })
  expect(state.filtered.value).toBe(false)
  await router.push('/sessions?activity=inactive&period=24h')
  expect(state.filtered.value).toBe(true)
  await router.push('/sessions?period=24h')
  expect(state.filtered.value).toBe(false)
})
it('offers the first page instead of retrying a rejected cursor', async () => {
  vi.mocked(get).mockRejectedValue(new ApiError(422))
  await start('/sessions?namespace=x&cursor=old')
  expect(state.invalidCursor.value).toBe(true)
  vi.mocked(get).mockResolvedValue({ items: [], next_cursor: null })
  await state.page()
  await flushPromises()
  expect(state.invalidCursor.value).toBe(false)
  expect(query()).toMatchObject({ namespace_contains: 'x', cursor: undefined })
})
it('sends stored profile and substring filters, preserves them across pages, and resets the cursor on apply', async () => {
  const router = await start('/sessions?namespace=TEAM&profile=default&model=GPT%25_')
  expect(state.filters).toMatchObject({ namespace: 'TEAM', profile: 'default', model: 'GPT%_' })
  const expected = { namespace_contains: 'TEAM', profile: 'default', model_contains: 'GPT%_' }
  expect(query()).toMatchObject(expected)
  expect(query()).not.toHaveProperty('namespace')
  expect(query()).not.toHaveProperty('model')
  await state.page('next')
  await flushPromises()
  expect(query()).toMatchObject({ ...expected, cursor: 'next' })
  Object.assign(state.filters, { namespace: ' ', profile: '', model: '  mini  ' })
  await state.apply()
  await flushPromises()
  expect(router.currentRoute.value.query).toMatchObject({ model: '  mini  ' })
  expect(query()).toMatchObject({ model_contains: 'mini', namespace_contains: undefined, profile: undefined, cursor: undefined })
})
it.each(['24h', '7d', '30d'])('rolls %s on polling and reload while pinning cursors to the successful page window', async (period) => {
  const router = await start(`/sessions?activity=inactive&period=${period}`)
  const first = { ...query() }
  await vi.advanceTimersByTimeAsync(5000)
  const second = { ...query() }
  expect(Date.parse(second.last_run_created_to as string) - Date.parse(first.last_run_created_to as string)).toBe(5000)
  await state.page('next')
  await flushPromises()
  expect(router.currentRoute.value.query).not.toHaveProperty('from')
  expect(router.currentRoute.value.query.at).toBe(second.last_run_created_to)
  expect(query()).toMatchObject({ cursor: 'next', last_run_created_from: second.last_run_created_from, last_run_created_to: second.last_run_created_to })
  await vi.advanceTimersByTimeAsync(5000)
  expect(query().last_run_created_to).toBe(second.last_run_created_to)
  const pinnedURL = router.currentRoute.value.fullPath
  wrapper.unmount()
  vi.setSystemTime(new Date('2026-09-26T12:00:00Z'))
  await start(pinnedURL)
  expect(query().last_run_created_to).toBe(second.last_run_created_to)
  await state.page()
  await flushPromises()
  expect(query().last_run_created_to).toBe('2026-09-26T12:00:00.000Z')
  wrapper.unmount()
  await start(`/sessions?activity=inactive&period=${period}`)
  expect(query().last_run_created_to).toBe('2026-09-26T12:00:00.000Z')
})
it('keeps absolute dates only for custom periods and current sessions offer only active statuses', async () => {
  const router = await start('/sessions?activity=inactive&period=custom&from=2026-09-01T00:00:00Z&to=2026-09-02T00:00:00Z')
  const first = { ...query() }
  await vi.advanceTimersByTimeAsync(5000)
  expect(query()).toEqual(first)
  state.filters.period = '24h'
  state.changePeriod()
  await flushPromises()
  expect(router.currentRoute.value.query).not.toHaveProperty('from')
  expect(router.currentRoute.value.query).not.toHaveProperty('to')
  await router.push('/sessions?status=completed')
  await flushPromises()
  expect(state.statuses.value).toEqual([RunStatus.accepted, RunStatus.starting, RunStatus.running, RunStatus.cancelling, RunStatus.finalizing])
  expect(query().status).toBeUndefined()
  expect(query().last_run_created_from).toBeUndefined()
})
it('offers only terminal statuses for past sessions and ignores incompatible URL statuses', async () => {
  const router = await start('/sessions?activity=inactive&status=running')
  expect(state.statuses.value).toEqual([RunStatus.completed, RunStatus.failed, RunStatus.cancelled])
  expect(state.filters.status).toBe('')
  expect(query().status).toBeUndefined()
  for (const status of [RunStatus.completed, RunStatus.failed, RunStatus.cancelled]) {
    await router.push(`/sessions?activity=inactive&status=${status}`)
    await flushPromises()
    expect(state.filters.status).toBe(status)
    expect(query().status).toBe(status)
  }
})
it('reads and writes the custom range in the time zone chosen in the header, whatever the browser zone is', async () => {
  const settings = useSettings()
  settings.setTimeZone('Asia/Tokyo')
  await start('/sessions?activity=inactive&period=custom&from=2026-09-01T00:00:00Z&to=2026-09-02T00:00:00Z')
  expect(state.fromLocal.value).toBe('2026-09-01T09:00')
  expect(state.toLocal.value).toBe('2026-09-02T09:00')
  state.fromLocal.value = '2026-09-25T10:00'
  expect(state.filters.from).toBe('2026-09-25T01:00:00.000Z')
  settings.setTimeZone('America/New_York')
  expect(state.fromLocal.value).toBe('2026-09-24T21:00')
  state.toLocal.value = '2026-09-25T10:00'
  expect(state.filters.to).toBe('2026-09-25T14:00:00.000Z')
  await state.apply()
  await flushPromises()
  expect(query()).toMatchObject({ last_run_created_from: '2026-09-25T01:00:00.000Z', last_run_created_to: '2026-09-25T14:00:00.000Z' })
  settings.setTimeZone('UTC')
})
