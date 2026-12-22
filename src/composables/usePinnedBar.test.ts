import { afterEach, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { usePinnedBar } from './usePinnedBar'

afterEach(() => vi.unstubAllGlobals())
const room = () => document.documentElement.style.getPropertyValue('--pinned-bar')

it('publishes the tallest pinned bar and withdraws it when bars are released', async () => {
  const observers = new Map<Element, () => void>()
  vi.stubGlobal('ResizeObserver', class {
    constructor(private callback: () => void) {}
    observe(element: Element) { observers.set(element, this.callback); this.callback() }
    disconnect() {}
  })
  function bar(height: number) {
    const element = document.createElement('div')
    const size = { height }
    Object.defineProperty(element, 'offsetHeight', { get: () => size.height })
    const pinned = ref(false)
    const resized = vi.fn()
    const scope = effectScope()
    scope.run(() => usePinnedBar(ref(element), () => pinned.value, resized))
    return { element, size, pinned, resized, scope }
  }
  const first = bar(73)
  const second = bar(60)
  expect(room()).toBe('')
  first.pinned.value = true
  second.pinned.value = true
  await nextTick()
  expect(room()).toBe('73px')
  first.size.height = 125
  observers.get(first.element)!()
  expect(room()).toBe('125px')
  expect(first.resized).toHaveBeenCalledTimes(2)
  first.pinned.value = false
  await nextTick()
  expect(room()).toBe('60px')
  second.scope.stop()
  expect(room()).toBe('')
})
