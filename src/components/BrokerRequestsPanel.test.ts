import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { BrokerRequestOutcome, type BrokerRequest } from '../api/generated'
import { rid, sid, timestamp } from '../test/fixtures'
import { createTestI18n } from '../test/i18n'
import BrokerRequestsPanel from './BrokerRequestsPanel.vue'

const push = vi.fn()
const clear = vi.fn()
vi.mock('../composables/useToasts', () => ({ useToasts: () => ({ push, clear }) }))

const fetcher = vi.fn<typeof fetch>()
function page(ids: string[], next_cursor: string | null = null, method = 'GET') {
  const items = ids.map((id): BrokerRequest => ({
    id, service_id: sid, service_code: 'helpdesk', started_at: timestamp, duration_ms: 43,
    phase: 'agent', outcome: BrokerRequestOutcome.upstream, http_status: 403, method, request_target: '/tickets/' + id,
  }))
  return Response.json({ items, next_cursor })
}
const render = (actions: HTMLElement | null = null) => mount(BrokerRequestsPanel, {
  props: { sid, rid, finished: false, active: false, actions },
  global: { plugins: [createTestI18n()], stubs: { CopyButton: true } },
})
let panel: ReturnType<typeof render>
async function toggle(active: boolean) {
  await panel.setProps({ active })
  await flushPromises()
}
beforeEach(() => {
  push.mockClear()
  clear.mockClear()
  vi.useFakeTimers()
  Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  vi.stubGlobal('fetch', fetcher.mockReset())
  panel = render()
})
afterEach(() => {
  panel.unmount()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('automatically appends multiple pages of new requests without collapsing earlier rows', async () => {
  expect(fetcher).not.toHaveBeenCalled()
  fetcher.mockResolvedValueOnce(page(['1'], 'next')).mockResolvedValueOnce(page(['2', '3']))
    .mockResolvedValueOnce(page(['6', '5'], 'between')).mockResolvedValueOnce(page(['4', '3'], 'more')).mockResolvedValueOnce(page(['2', '1']))
  await toggle(true)
  expect(fetcher.mock.calls[0][0]).toContain('order=asc')
  expect(panel.findAll('details.group')).toHaveLength(1)
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[1][0]).toContain('cursor=next')
  const first = panel.get('details.group')
  expect(first.text()).toContain('/tickets/1')
  first.element.setAttribute('open', '')
  await first.trigger('toggle')
  await vi.advanceTimersByTimeAsync(5000)
  expect(first.attributes('open')).toBeDefined()
  expect(panel.get('details.group').element).toBe(first.element)
  expect(fetcher.mock.calls[3][0]).toContain('cursor=between')
  expect(panel.find('button.button').exists()).toBe(false)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual([1, 2, 3, 4, 5, 6].map(id => '/tickets/' + id))
  await toggle(false)
  await vi.advanceTimersByTimeAsync(10000)
  expect(fetcher).toHaveBeenCalledTimes(5)
})

it('shows its refresh state in the run panel header only while its tab is shown', async () => {
  panel.unmount()
  const actions = document.createElement('div')
  document.body.append(actions)
  panel = render(actions)
  fetcher.mockResolvedValue(page(['1']))
  expect(actions.textContent).toBe('')
  await toggle(true)
  expect(actions.textContent).toContain('Updated')
  expect(actions.querySelector('button[aria-label="Refresh"]')).not.toBeNull()
  expect(panel.text()).not.toContain('Updated')
  await panel.get('select').setValue('custom')
  expect(actions.textContent).toContain('Updated')
  expect(actions.querySelector('button')?.disabled).toBe(true)
  await panel.get('select').setValue('')
  await toggle(false)
  expect(actions.textContent).toBe('')
  actions.remove()
})

it('follows a burst across pages after opening an empty feed', async () => {
  fetcher.mockResolvedValueOnce(page([])).mockResolvedValueOnce(page(['2'], 'next')).mockResolvedValueOnce(page(['1']))
  await toggle(true)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group')).toHaveLength(2)
  expect(panel.find('button.button').exists()).toBe(false)
})

it('bounds each live refresh at its first ID while new writes continue', async () => {
  let highest = 1
  fetcher.mockImplementation(async url => {
    const query = new URL(String(url), 'https://example.test').searchParams
    const before = Number(query.get('cursor') ?? (highest + 1))
    highest++
    return page([String(before - 1)], before > 2 ? String(before - 1) : null)
  })
  await toggle(true)
  await vi.advanceTimersByTimeAsync(5000)
  expect(fetcher.mock.calls.slice(1).map(([url]) => new URL(String(url), 'https://example.test').searchParams.get('order')))
    .toEqual(['desc', 'desc'])
  expect(panel.findAll('details.group')).toHaveLength(2)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual([1, 2, 3, 4].map(id => '/tickets/' + id))
})

it('reports failed pagination once and retries from the same cursor', async () => {
  fetcher.mockResolvedValueOnce(page(['1'], 'next')).mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(page(['2']))
  await toggle(true)
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(push).toHaveBeenCalledTimes(1)
  expect(clear).not.toHaveBeenCalled()
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[2][0]).toBe(fetcher.mock.calls[1][0])
  expect(clear).toHaveBeenCalledTimes(1)
  expect(panel.findAll('details.group')).toHaveLength(2)
})

it('retains the page during a service change and uses only the replacement cursor', async () => {
  let release!: (response: Response) => void
  fetcher.mockResolvedValueOnce(page(['1', '2'], 'previous'))
    .mockReturnValueOnce(new Promise(resolve => { release = resolve }))
    .mockResolvedValueOnce(page(['5']))
  await toggle(true)
  await panel.get('select').setValue(sid)
  expect(panel.get('[inert]').findAll('summary')).toHaveLength(2)
  expect(panel.attributes('aria-busy')).toBe('true')
  expect(panel.get('button.button').attributes('aria-disabled')).toBe('true')
  expect(panel.get('button.button').classes()).not.toContain('opacity-50')
  expect(fetcher.mock.calls[1][0]).toContain(`?order=asc&service_id=${sid}&errors_only=false`)
  release(page(['4'], 'replacement'))
  await flushPromises()
  expect(panel.find('[inert]').exists()).toBe(false)
  expect(panel.findAll('summary')).toHaveLength(1)
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[2][0]).toContain('cursor=replacement')
  expect(panel.findAll('summary').map(row => row.attributes('data-request-id'))).toEqual(['4', '5'])
})

it('discards the previous filter on failure and retries the first page of the new filter', async () => {
  fetcher.mockResolvedValueOnce(page(['1'])).mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(page(['2']))
  await toggle(true)
  await panel.get('input[type="checkbox"]').setValue(true)
  await flushPromises()
  expect(panel.find('summary').exists()).toBe(false)
  await panel.get('[role="alert"] button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[2][0]).toContain('?order=asc&errors_only=true')
  expect(panel.get('summary').attributes('data-request-id')).toBe('2')
})

it('restarts an interrupted filter change from the first page when the tab reopens', async () => {
  fetcher.mockResolvedValueOnce(page([])).mockReturnValueOnce(new Promise(() => {}))
    .mockResolvedValueOnce(page(['4']))
  await toggle(true)
  await panel.get('input[type="checkbox"]').setValue(true)
  expect(panel.get('[inert]').text()).toContain('No broker requests recorded')
  await toggle(false)
  expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(true)
  await toggle(true)
  expect(fetcher.mock.calls[2][0]).toContain('?order=asc&errors_only=true')
  expect(panel.find('[inert]').exists()).toBe(false)
  expect(panel.get('summary').attributes('data-request-id')).toBe('4')
})

it('filters on the server and ignores stale responses on filter changes and unmount', async () => {
  let resolveStale!: (value: Response) => void
  const stale = new Promise<Response>(resolve => { resolveStale = resolve })
  fetcher.mockResolvedValueOnce(page(['9'], 'nextPage')).mockReturnValueOnce(stale).mockResolvedValueOnce(page([]))
  await toggle(true)
  await panel.get('select').setValue(sid)
  await panel.get('input').setValue(true)
  await flushPromises()
  expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(true)
  expect(fetcher.mock.calls[2][0]).toBe(`/api/v1/sessions/${sid}/runs/${rid}/broker-requests?order=asc&service_id=${sid}&errors_only=true`)
  resolveStale(page(['10']))
  await flushPromises()
  expect(panel.text()).toContain('Nothing found')
  expect(panel.findAll('details.group')).toHaveLength(0)
  fetcher.mockReturnValueOnce(new Promise(() => {}))
  await vi.advanceTimersByTimeAsync(5000)
  panel.unmount()
  expect(fetcher.mock.calls[3][1]?.signal?.aborted).toBe(true)
})

it('distinguishes failure from empty and refreshes after the last history write', async () => {
  fetcher.mockResolvedValueOnce(new Response(null, { status: 503 })).mockResolvedValueOnce(page([]))
    .mockResolvedValueOnce(page([])).mockResolvedValueOnce(page([])).mockResolvedValueOnce(page(['1']))
  await toggle(true)
  expect(panel.find('[role=alert]').exists()).toBe(true)
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(panel.text()).toContain('No broker requests recorded')
  await panel.setProps({ finished: true })
  await flushPromises()
  expect(fetcher).toHaveBeenCalledTimes(3)
  await vi.advanceTimersByTimeAsync(10000)
  expect(fetcher).toHaveBeenCalledTimes(5)
  expect(panel.text()).toContain('403 · service')
})

it('reconciles delayed commits below the newest ID without losing the next page at completion', async () => {
  let complete!: (value: Response) => void
  const nextPage = new Promise<Response>(resolve => { complete = resolve })
  fetcher.mockResolvedValueOnce(page(['1', '3'], 'next')).mockReturnValueOnce(nextPage)
    .mockResolvedValueOnce(page(['5', '4', '3'], 'next')).mockResolvedValueOnce(page(['2', '1']))
  await toggle(true)
  await panel.get('button.button').trigger('click')
  await panel.setProps({ finished: true })
  expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(false)
  complete(page(['4', '5']))
  await flushPromises()
  expect(panel.findAll('details.group')).toHaveLength(4)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual([1, 2, 3, 4, 5].map(id => '/tickets/' + id))
})

it('accepts a service UUID outside the loaded pages', async () => {
  let release!: (response: Response) => void
  fetcher.mockResolvedValueOnce(page(['5'], 'nextPage')).mockReturnValueOnce(new Promise(resolve => { release = resolve }))
  await toggle(true)
  await panel.get('select').setValue('custom')
  await panel.get('input.field').setValue('abc')
  await panel.get('input[type="checkbox"]').setValue(true)
  expect(panel.text()).toContain('Enter a complete service UUID.')
  expect(panel.get('[inert] summary').attributes('data-request-id')).toBe('5')
  expect(fetcher).toHaveBeenCalledTimes(1)
  await panel.get('input.field').setValue(rid)
  expect(panel.get('[inert] summary').attributes('data-request-id')).toBe('5')
  expect(fetcher.mock.calls[1][0]).toContain(`service_id=${rid}&errors_only=true`)
  release(page([]))
  await flushPromises()
  expect(panel.text()).toContain('Nothing found')
  expect(panel.find('[inert]').exists()).toBe(false)
  fetcher.mockImplementation(async () => page(['5']))
  await panel.findAll('button').find((button) => button.text() === 'Show all')!.trigger('click')
  await flushPromises()
  expect(fetcher.mock.lastCall![0]).toContain('?order=asc&errors_only=false')
  expect(panel.get('summary').attributes('data-request-id')).toBe('5')
})

it('fills gaps without loading unseen pages until the reader asks for more', async () => {
  fetcher.mockResolvedValueOnce(page(['1', '3'], 'next'))
    .mockResolvedValueOnce(page(['1', '2'], 'shifted')).mockResolvedValueOnce(page(['3', '4'], 'later'))
    .mockResolvedValueOnce(page(['4', '5']))
  await toggle(true)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual(['/tickets/1', '/tickets/2', '/tickets/3'])
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[3][0]).toContain('cursor=next')
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual([1, 2, 3, 4, 5].map(id => '/tickets/' + id))
})

it.each([
  ['GET', 'text-muted'], ['HEAD', 'text-muted'],
  ['POST', 'text-accent-ink'], ['PUT', 'text-accent-ink'], ['PATCH', 'text-accent-ink'],
  ['DELETE', 'text-danger-ink'], ['OPTIONS', 'text-ink'],
])('styles %s and shows the recorded target in the summary', async (method, color) => {
  fetcher.mockResolvedValueOnce(page(['1'], null, method))
  await toggle(true)
  const summary = panel.get('details.group summary')
  expect(summary.get('.' + color).text()).toBe(method)
  expect(summary.get('[title="/tickets/1"]').text()).toBe('/tickets/1')
})

it('distinguishes different IDs for a reused service code', async () => {
  const result = await page(['1', '2']).json()
  result.items[1].service_id = rid
  fetcher.mockResolvedValueOnce(Response.json(result))
  await toggle(true)
  expect(panel.get(`option[value="${sid}"]`).text()).toBe(`helpdesk · ${sid}`)
  expect(panel.get(`option[value="${rid}"]`).text()).toBe(`helpdesk · ${rid}`)
  const rows = panel.findAll('details.group')
  expect(rows[0].text()).toContain('Service ID ' + sid)
  expect(rows[1].text()).toContain('Service ID ' + rid)
})
