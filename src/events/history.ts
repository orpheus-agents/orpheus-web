import {
  CompactionEventType,
  CompactionItemType,
  MessageEventType,
  MessageItemType,
  ToolCallEventType,
  ToolItemType,
  type Event,
  type HistoryPage,
} from '../api/generated'

export type HistoryItem = HistoryPage['items'][number]
export class HistorySnapshotExpired extends Error {
  constructor() { super('History snapshot needs renewal') }
}
const SHELLS = /(^|\/)(ba|z|da|fi|k)?sh$/
/** The command line of a shell-like tool call, if its input carries one: `{command}`, `{cmd}` or argv. */
export function commandLine(input: unknown): string | null {
  const value = Array.isArray(input) ? input : input && typeof input === 'object' ? ((input as Record<string, unknown>).command ?? (input as Record<string, unknown>).cmd) : null
  if (typeof value === 'string') return value
  if (!Array.isArray(value) || !value.length || !value.every((part) => typeof part === 'string')) return null
  const [shell, flag, script] = value as string[]
  if (value.length === 3 && SHELLS.test(shell) && /^-l?c$/.test(flag)) return script
  return value.map((part) => (/[\s"']/.test(part) ? JSON.stringify(part) : part)).join(' ')
}
export function entity(item: HistoryItem) {
  switch (item.type) {
    case MessageItemType.message: return item.message
    case ToolItemType.tool_call: return item.tool_call
    case CompactionItemType.compaction: return item.compaction
  }
}
function compareItems(a: HistoryItem, b: HistoryItem) {
  return a.sort_key < b.sort_key ? -1 : a.sort_key > b.sort_key ? 1 : 0
}

/** A bounded window of a single run; late snapshot pages never replace newer events. */
export class HistoryWindow {
  cursor = '0'
  next: string | null = null
  trimmed = false
  readonly items = new Map<string, HistoryItem>()
  private snapshotSequence = 0n
  private loadedThrough: string | undefined
  private updates = new Map<string, HistoryItem>()
  private floor: string | undefined
  constructor(
    readonly sid: string,
    readonly rid: string,
    private readonly limit = 200,
  ) {}
  get sorted() {
    return [...this.items.values()].sort(compareItems)
  }
  page(page: HistoryPage, first = false) {
    if (first) {
      this.cursor = page.event_cursor
      this.snapshotSequence = BigInt(page.event_cursor)
    }
    this.next = page.next_cursor
    this.loadedThrough = page.items.at(-1)?.sort_key ?? this.loadedThrough
    for (const item of page.items) {
      const id = entity(item).id
      this.put(this.updates.get(id) ?? this.items.get(id) ?? item)
      this.updates.delete(id)
    }
    for (const item of this.updates.values()) {
      this.applyUpdate(item)
    }
    if (!this.next) this.updates.clear()
    this.bound()
  }
  event(event: Event) {
    if (event.session_id !== this.sid || BigInt(event.id) <= BigInt(this.cursor)) return false
    let item: HistoryItem | undefined
    if (event.type === MessageEventType.message_updated && event.data.run_id === this.rid)
      item = { type: MessageItemType.message, sort_key: event.sort_key, message: event.data }
    if (event.type === ToolCallEventType.tool_call_updated && event.data.run_id === this.rid)
      item = { type: ToolItemType.tool_call, sort_key: event.sort_key, tool_call: event.data }
    if (event.type === CompactionEventType.compaction_updated && event.data.run_id === this.rid)
      item = { type: CompactionItemType.compaction, sort_key: event.sort_key, compaction: event.data }
    if (item) {
      const object = entity(item)
      // Only a row present in the frozen snapshot can still arrive on a stale page.
      if (this.next && BigInt(object.registered_sequence) <= this.snapshotSequence &&
          (!this.items.has(object.id) || this.updates.has(object.id))) {
        this.updates.set(object.id, item)
      }
      this.applyUpdate(item)
      if (this.updates.size > this.limit * 2) throw new HistorySnapshotExpired()
      this.bound()
    }
    this.cursor = event.id
    return true
  }
  private applyUpdate(item: HistoryItem) {
    const object = entity(item)
    if (this.next) {
      const inSnapshot = BigInt(object.registered_sequence) <= this.snapshotSequence
      const inLoadedRange = this.loadedThrough !== undefined && item.sort_key <= this.loadedThrough
      if (inSnapshot && !this.items.has(object.id) && !inLoadedRange) return
    }
    this.put(item)
  }
  private put(item: HistoryItem) {
    const id = entity(item).id
    if (this.floor !== undefined && item.sort_key < this.floor) this.items.delete(id)
    else this.items.set(id, item)
  }
  private bound() {
    const sorted = this.sorted
    if (sorted.length <= this.limit) return
    const removed = sorted.slice(0, sorted.length - this.limit)
    for (const item of removed) {
      this.items.delete(entity(item).id)
    }
    this.floor = sorted[sorted.length - this.limit].sort_key
    this.trimmed = true
  }
}
