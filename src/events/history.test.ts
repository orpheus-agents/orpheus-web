import { expect, it } from 'vitest'
import { HistoryWindow, commandLine, entity } from './history'
import { CompactionItemType, CompactionEventType, type Compaction, MessageEventType, MessageItemType, MessageRole, type MessageEvent, type HistoryPage } from '../api/generated'
import { message, rid, sid, timestamp } from '../test/fixtures'
const key = (n: number | string) => String(n).padStart(20, '0')
const event = (id: string, text: string, objectId = 'message'): MessageEvent => ({
  id,
  type: MessageEventType.message_updated,
  sort_key: key(id),
  session_id: sid,
  created_at: timestamp,
  data: message({
    id: objectId,
    text,
    registered_sequence: id,
    position: { run_number: 3, item_index: Number(id.slice(-2)) },
  }),
})
it('late snapshot pages cannot overwrite events; duplicates and unrelated runs are ignored', () => {
  const state = new HistoryWindow(sid, rid)
  state.page({ items: [], next_cursor: 'page2', event_cursor: '9007199254740992' }, true)
  state.event(event('9007199254740994', 'live'))
  state.event(event('9007199254740993', 'old duplicate'))
  const page: HistoryPage = {
    items: [{ type: MessageItemType.message, sort_key: key(1), message: message({ id: 'message', text: 'old snapshot' }) }],
    event_cursor: '9007199254740992',
    next_cursor: null,
  }
  state.page(page)
  expect(state.sorted[0]).toMatchObject({ message: { text: 'live' } })
  expect(state.cursor).toBe('9007199254740994')
  state.event({ ...event('9007199254740995', 'other'), data: message({ run_id: 'another' }) })
  expect(state.items.size).toBe(1)
  expect(state.cursor).toBe('9007199254740995')
})
it('merges compaction events with older snapshot pages and preserves the run order', () => {
  const state = new HistoryWindow(sid, rid)
  const marker: Compaction = { id: 'compaction', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '2', position: null }
  const item = { type: CompactionItemType.compaction, sort_key: 'unknown', compaction: marker } as const
  const answer = { type: MessageItemType.message, sort_key: key(1), message: message({ id: 'answer' }) } as const
  state.page({ items: [answer, item], next_cursor: 'more', event_cursor: '3' }, true)
  expect(state.sorted.map((i) => entity(i).id)).toEqual(['answer', 'compaction'])

  const update = { id: '4', sort_key: key(0), session_id: sid, created_at: timestamp, type: CompactionEventType.compaction_updated,
    data: { ...marker, position: { run_number: 3, item_index: 0 } } } as const
  state.event(update)
  state.event(update)
  state.event({ ...update, id: '5', data: { ...marker, id: 'other', run_id: 'another' } })
  state.page({ items: [item], next_cursor: null, event_cursor: '3' })
  expect(state.sorted.map((i) => entity(i).id)).toEqual(['compaction', 'answer'])
  expect(entity(state.sorted[0]).position).toEqual(update.data.position)
})

it('keeps the bytewise server order for keys beyond JavaScript numeric precision', () => {
  const state = new HistoryWindow(sid, rid)
  const a = message({ id: 'a', position: null, registered_sequence: '9007199254740993' })
  const b = message({ id: 'b', position: null, registered_sequence: '9007199254740992' })
  const c = message({ id: 'c', registered_sequence: '9007199254740994' })
  state.page(
    {
      items: [c, b, a].map((message, index) => ({ type: MessageItemType.message, sort_key: ['a', 'z9007199254740992', 'z9007199254740993'][index], message })),
      event_cursor: '0',
      next_cursor: null,
    },
    true,
  )
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['c', 'b', 'a'])
})
it('keeps injected batch input before the turn and leaves later unpositioned steer after it', () => {
  const state = new HistoryWindow(sid, rid)
  const injected = message({ id: 'scrumer', role: MessageRole.user, position: null, registered_sequence: '42' })
  const start = message({ id: 'question', role: MessageRole.user, position: { run_number: 3, item_index: 0 }, registered_sequence: '43' })
  const progress = message({ id: 'progress', position: { run_number: 3, item_index: 2 }, registered_sequence: '57' })
  const steer = message({ id: 'steer', role: MessageRole.user, position: null, registered_sequence: '58' })
  state.page({
    items: [injected, start, progress, steer].map((message, index) => ({ type: MessageItemType.message, sort_key: [key(1), key(2), key(3), 'unknown'][index], message })),
    event_cursor: '59',
    next_cursor: null,
  }, true)
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['scrumer', 'question', 'progress', 'steer'])
  state.event(event('60', 'answer', 'answer'))
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['scrumer', 'question', 'progress', 'answer', 'steer'])
})
it('bounds the window and does not reinsert evicted older items', () => {
  const state = new HistoryWindow(sid, rid, 3)
  for (let i = 1; i <= 10; i++) state.event(event(String(i), String(i), `item-${i}`))
  expect(state.items.size).toBe(3)
  expect(state.trimmed).toBe(true)
  state.event({
    ...event('11', 'old', 'item-1'), sort_key: key(1),
    data: message({ id: 'item-1', position: { run_number: 3, item_index: 1 } }),
  })
  expect(state.items.has('item-1')).toBe(false)
})

it('bounds a long paginated run while retaining live updates to not-yet-loaded items', () => {
  const state = new HistoryWindow(sid, rid)
  function page(start: number, next: string | null): HistoryPage {
    return { event_cursor: '300', next_cursor: next, items: Array.from({ length: 50 }, (_, offset) => ({
      type: MessageItemType.message, sort_key: key(start + offset),
      message: message({ id: `message-${start + offset}`, registered_sequence: String(start + offset + 1), position: { run_number: 3, item_index: start + offset } }),
    })) }
  }
  state.page(page(0, '50'), true)
  state.event({ ...event('301', 'fresh late-page item'), sort_key: key(240), data: message({ id: 'message-240', text: 'fresh', position: { run_number: 3, item_index: 240 } }) })
  for (const start of [50, 100, 150, 200]) state.page(page(start, start === 200 ? null : String(start + 50)))
  expect(state.sorted).toHaveLength(200)
  expect(entity(state.sorted[0]).id).toBe('message-50')
  expect(state.items.get('message-240')).toMatchObject({ message: { text: 'fresh' } })
  expect(state.trimmed).toBe(true)
})

it('evicts an initially unpositioned item when its resolved position precedes the displayed window', () => {
  const state = new HistoryWindow(sid, rid, 3)
  state.page({ items: [{ type: MessageItemType.message, sort_key: 'unknown', message: message({ id: 'pending', position: null }) }], next_cursor: null, event_cursor: '0' }, true)
  for (let i = 1; i <= 5; i++) state.event(event(String(i), String(i), `item-${i}`))
  expect(state.items.has('pending')).toBe(true)
  state.event({ ...event('6', 'resolved'), sort_key: key(0), data: message({ id: 'pending', position: { run_number: 3, item_index: 0 } }) })
  expect(state.items.has('pending')).toBe(false)
  expect(state.cursor).toBe('6')
})

it('extracts a command line from string, object and argv tool inputs', () => {
  expect(commandLine({ command: 'npm test' })).toBe('npm test')
  expect(commandLine({ cmd: ['git', 'log', '--oneline'] })).toBe('git log --oneline')
  expect(commandLine(['/bin/bash', '-lc', 'npm test && git status'])).toBe('npm test && git status')
  expect(commandLine(['sh', '-c', 'ls'])).toBe('ls')
  expect(commandLine(['rg', '-n', 'advisory lock', 'internal/'])).toBe('rg -n "advisory lock" internal/')
  expect(commandLine({ path: '/tmp' })).toBeNull()
  expect(commandLine('plain')).toBeNull()
  expect(commandLine([1, 2])).toBeNull()
})

it('keeps an evicted compaction out of the window when an older page arrives', () => {
  const state = new HistoryWindow(sid, rid, 2)
  const messages = [2, 3, 4].map((index) => ({
    type: MessageItemType.message as const, sort_key: key(index),
    message: message({ id: String(index), position: { run_number: 3, item_index: index } }),
  }))
  state.page({ items: messages, next_cursor: 'more', event_cursor: '8' }, true)
  const marker: Compaction = { id: 'early', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '2', position: null }
  state.event({ id: '9', sort_key: key(1), type: CompactionEventType.compaction_updated, session_id: sid, created_at: timestamp,
    data: { ...marker, position: { run_number: 3, item_index: 1 } } })
  state.page({ items: [{ type: CompactionItemType.compaction, sort_key: 'unknown', compaction: marker }], event_cursor: '8', next_cursor: null })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['3', '4'])
})

it('publishes newly registered compactions while older snapshot pages are pending', () => {
  const state = new HistoryWindow(sid, rid)
  state.page({ items: [], next_cursor: 'more', event_cursor: '80' }, true)
  const marker: Compaction = { id: 'new', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '81', position: null }
  const update = { id: '81', sort_key: 'unknown', type: CompactionEventType.compaction_updated, session_id: sid, created_at: timestamp, data: marker } as const
  state.event(update)
  expect(state.sorted).toEqual([{ type: CompactionItemType.compaction, sort_key: 'unknown', compaction: marker }])
  state.event({ ...update, id: '83', sort_key: key(3), data: { ...marker, position: { run_number: 3, item_index: 3 } } })
  expect(entity(state.sorted[0]).position?.item_index).toBe(3)
  state.page({ items: [], next_cursor: null, event_cursor: '80' })
  expect(state.sorted).toHaveLength(1)
})

it('places a corrected compaction inside the loaded range before its old page arrives', () => {
  const state = new HistoryWindow(sid, rid)
  const messages = [20, 22].map((index) => ({
    type: MessageItemType.message as const, sort_key: key(index),
    message: message({ id: String(index), position: { run_number: 3, item_index: index } }),
  }))
  state.page({ items: messages.slice(0, 1), next_cursor: 'more', event_cursor: '61' }, true)
  const marker: Compaction = { id: 'moved', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '11', position: null }
  state.event({ id: '62', sort_key: key(21), type: CompactionEventType.compaction_updated, session_id: sid, created_at: timestamp,
    data: { ...marker, position: { run_number: 3, item_index: 21 } } })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['20'])
  state.page({ items: messages.slice(1), next_cursor: 'last', event_cursor: '61' })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['20', 'moved', '22'])
  state.page({ items: [{ type: CompactionItemType.compaction, sort_key: 'unknown', compaction: marker }], event_cursor: '61', next_cursor: null })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['20', 'moved', '22'])
  expect(entity(state.sorted[1]).position?.item_index).toBe(21)
})

it('places a compaction when its server key enters the loaded snapshot range', () => {
  const state = new HistoryWindow(sid, rid)
  const inputs = Array.from({ length: 50 }, (_, index) => ({
    type: MessageItemType.message as const, sort_key: key(index),
    message: message({ id: String(index), role: MessageRole.user, position: null, registered_sequence: String(index + 1) }),
  }))
  state.page({ items: inputs, next_cursor: 'more', event_cursor: '80' }, true)
  const marker: Compaction = { id: 'moved', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '75', position: { run_number: 3, item_index: 4 } }
  state.event({ id: '81', sort_key: key(54), type: CompactionEventType.compaction_updated, session_id: sid, created_at: timestamp, data: marker })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(inputs.map((item) => item.message.id))

  const start = message({ id: 'start', role: MessageRole.user, position: { run_number: 3, item_index: 0 }, registered_sequence: '51' })
  const answer = message({ id: 'answer', position: { run_number: 3, item_index: 5 }, registered_sequence: '79' })
  state.page({ items: [start, answer].map((message, index) => ({ type: MessageItemType.message, sort_key: key(index === 0 ? 50 : 55), message })), next_cursor: 'last', event_cursor: '80' })
  expect(state.sorted.slice(49).map((item) => entity(item).id)).toEqual(['49', 'start', 'moved', 'answer'])
  state.page({ items: [{ type: CompactionItemType.compaction, sort_key: 'unknown', compaction: { ...marker, position: null } }], next_cursor: null, event_cursor: '80' })
  expect(state.sorted).toHaveLength(53)
  expect(entity(state.sorted[51]).position?.item_index).toBe(4)
})

it('orders a recovered run with an unpositioned input and no native start', () => {
  const state = new HistoryWindow(sid, rid)
  const input = message({ id: 'input', role: MessageRole.user, position: null })
  const answer = message({ id: 'answer' })
  state.page({ items: [
    { type: MessageItemType.message, sort_key: 'A', message: input },
    { type: MessageItemType.message, sort_key: 'z', message: answer },
  ], event_cursor: '8', next_cursor: null }, true)
  const marker = { id: 'marker', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '9', position: null }
  state.event({ id: '9', type: CompactionEventType.compaction_updated, sort_key: 'Z', session_id: sid, created_at: timestamp, data: marker })
  expect(state.sorted.map((item) => entity(item).id)).toEqual(['input', 'marker', 'answer'])
})

it('streams more than 400 new items without renewing a paginated snapshot', () => {
  const state = new HistoryWindow(sid, rid)
  state.page({ items: [], next_cursor: 'page2', event_cursor: '10' }, true)
  for (let i = 11; i <= 420; i++) state.event(event(String(i), 'live', String(i)))
  expect(state.sorted).toHaveLength(200)
  expect(entity(state.sorted[0]).id).toBe('221')
  expect(state.cursor).toBe('420')
})

it('keeps corrections to consumed, evicted rows out of the unread snapshot buffer', () => {
  const state = new HistoryWindow(sid, rid)
  for (let start = 1; start <= 601; start += 50) {
    const items = Array.from({ length: 50 }, (_, offset) => {
      const sequence = String(start + offset)
      return { type: MessageItemType.message as const, sort_key: key(sequence), message: message({ id: sequence, registered_sequence: sequence }) }
    })
    state.page({ items, next_cursor: 'more', event_cursor: '700' }, start === 1)
  }
  for (let i = 1; i <= 410; i++) {
    const id = String(i)
    state.event({ ...event(String(700 + i), 'corrected', id), sort_key: key(i),
      data: message({ id, registered_sequence: id }) })
  }
  expect(state.sorted).toHaveLength(200)
  expect(entity(state.sorted[0]).id).toBe('451')
  state.event({ ...event('1111', 'late', '1'), sort_key: key(900), data: message({ id: '1', registered_sequence: '1' }) })
  expect(entity(state.sorted.at(-1)!).id).toBe('1')
})
