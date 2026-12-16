import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { BrokerRequestOutcome, type BrokerRequest } from '../api/generated'
import { rid, sid, timestamp } from '../test/fixtures'
import { createTestI18n } from '../test/i18n'
import BrokerRequestsPanel from './BrokerRequestsPanel.vue'

const fetcher = vi.fn<typeof fetch>()
function page(ids: string[], next_cursor: string | null = null, method = 'GET') {
  const items = ids.map((id): BrokerRequest => ({
    id, service_id: sid, service_code: 'helpdesk', started_at: timestamp, duration_ms: 43,
    phase: 'agent', outcome: BrokerRequestOutcome.upstream, http_status: 403, method, request_target: '/tickets/' + id,
  }))
  return Response.json({ items, next_cursor })
}
const render = () => mount(BrokerRequestsPanel, {
  props: { sid, rid, finished: false },
  global: { plugins: [createTestI18n()], stubs: { CopyButton: true } },
})
let panel: ReturnType<typeof render>
async function toggle(open: boolean) {
  const details = panel.element as HTMLDetailsElement
  details.open = open
  await panel.trigger('toggle')
  await flushPromises()
}
beforeEach(() => {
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
  fetcher.mockResolvedValueOnce(page(['3'], 'old')).mockResolvedValueOnce(page(['2', '1']))
    .mockResolvedValueOnce(page(['6', '5'], 'between')).mockResolvedValueOnce(page(['4', '3'], 'old')).mockResolvedValueOnce(page(['2', '1']))
  await toggle(true)
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[1][0]).toContain('cursor=old')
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

it('filters on the server and ignores stale responses on filter changes and unmount', async () => {
  let resolveStale!: (value: Response) => void
  const stale = new Promise<Response>(resolve => { resolveStale = resolve })
  fetcher.mockResolvedValueOnce(page(['9'], 'older')).mockReturnValueOnce(stale).mockResolvedValueOnce(page([]))
  await toggle(true)
  await panel.get('select').setValue(sid)
  await panel.get('input').setValue(true)
  await flushPromises()
  expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(true)
  expect(fetcher.mock.calls[2][0]).toBe(`/api/v1/sessions/${sid}/runs/${rid}/broker-requests?service_id=${sid}&errors_only=true`)
  resolveStale(page(['10']))
  await flushPromises()
  expect(panel.text()).toContain('No broker requests recorded')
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

it('reconciles delayed commits below the newest ID without losing an older page at completion', async () => {
  let complete!: (value: Response) => void
  const older = new Promise<Response>(resolve => { complete = resolve })
  fetcher.mockResolvedValueOnce(page(['5', '3'], 'old')).mockReturnValueOnce(older)
    .mockResolvedValueOnce(page(['5', '4', '3'], 'old')).mockResolvedValueOnce(page(['2', '1']))
  await toggle(true)
  await panel.get('button.button').trigger('click')
  await panel.setProps({ finished: true })
  expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(false)
  complete(page(['2', '1']))
  await flushPromises()
  expect(panel.findAll('details.group')).toHaveLength(4)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual([1, 2, 3, 4, 5].map(id => '/tickets/' + id))
})

it('accepts a service UUID outside the loaded pages', async () => {
  fetcher.mockResolvedValueOnce(page(['5'], 'older')).mockResolvedValueOnce(page([]))
  await toggle(true)
  await panel.get('select').setValue('custom')
  await panel.get('input[type="checkbox"]').setValue(true)
  expect(fetcher).toHaveBeenCalledTimes(1)
  await panel.get('input.field').setValue(rid)
  await flushPromises()
  expect(fetcher.mock.calls[1][0]).toContain(`service_id=${rid}&errors_only=true`)
})

it('keeps the previous-page cursor when the newest page shifts', async () => {
  fetcher.mockResolvedValueOnce(page(['4', '3'], 'old'))
    .mockResolvedValueOnce(page(['5', '4'], 'shifted')).mockResolvedValueOnce(page(['3', '2'], 'older'))
    .mockResolvedValueOnce(page(['2', '1']))
  await toggle(true)
  await vi.advanceTimersByTimeAsync(5000)
  expect(panel.findAll('details.group summary [title]').map(p => p.text())).toEqual(['/tickets/3', '/tickets/4', '/tickets/5'])
  await panel.get('button.button').trigger('click')
  await flushPromises()
  expect(fetcher.mock.calls[3][0]).toContain('cursor=old')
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
