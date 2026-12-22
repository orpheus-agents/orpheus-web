import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import ToastList from '../components/ToastList.vue'
import { provideToasts } from './useToasts'

const save = Symbol('save')
const other = Symbol('other')

let api: ReturnType<typeof provideToasts>
let wrapper: ReturnType<typeof mount>
beforeEach(() => {
  vi.useFakeTimers()
  wrapper = mount(defineComponent({
    setup() {
      api = provideToasts()
      return () => h(ToastList, { toasts: api.toasts.value, onDismiss: api.dismiss, onHold: api.hold, onRelease: api.release })
    },
  }))
})
afterEach(() => { wrapper.unmount(); vi.useRealTimers() })
const shown = () => wrapper.findAll('.toast').map((item) => [item.attributes('data-kind'), item.text()])

it('announces the kind of a result and keeps failures longer', async () => {
  api.push(save, 'success', 'Saved')
  api.push(other, 'error', 'Failed')
  await vi.advanceTimersByTimeAsync(4999)
  expect(shown()).toEqual([['success', 'Saved'], ['error', 'Failed']])
  await vi.advanceTimersByTimeAsync(1)
  expect(shown()).toEqual([['error', 'Failed']])
  await vi.advanceTimersByTimeAsync(7000)
  expect(shown()).toEqual([])
})
it('replaces only the previous outcome of the same operation', async () => {
  api.push(save, 'error', 'Failed')
  api.push(save, 'error', 'Failed')
  api.push(other, 'error', 'Failed')
  await vi.advanceTimersByTimeAsync(0)
  expect(shown()).toEqual([['error', 'Failed'], ['error', 'Failed']])
  api.push(save, 'success', 'Saved')
  await vi.advanceTimersByTimeAsync(0)
  expect(shown()).toEqual([['error', 'Failed'], ['success', 'Saved']])
  api.push(other, 'success', 'Saved')
  await vi.advanceTimersByTimeAsync(0)
  expect(shown()).toEqual([['success', 'Saved'], ['success', 'Saved']])
  api.clear(other)
  await vi.advanceTimersByTimeAsync(0)
  expect(shown()).toEqual([['success', 'Saved']])
})
it('waits while the reader points at a message and resumes afterwards', async () => {
  api.push(save, 'success', 'Saved')
  api.push(other, 'success', 'Copied')
  await vi.advanceTimersByTimeAsync(0)
  await wrapper.get('.toast').trigger('mouseenter')
  await vi.advanceTimersByTimeAsync(60_000)
  expect(shown()).toHaveLength(2)
  await wrapper.get('.toast button').trigger('click')
  expect(shown()).toEqual([['success', 'Copied']])
  await vi.advanceTimersByTimeAsync(5000)
  expect(shown()).toEqual([])
})
it.each(['mouseenter', 'focusin'])('resumes the timers when a message held by %s is replaced or cleared', async (event) => {
  api.push(other, 'success', 'Copied')
  api.push(save, 'error', 'Failed')
  await vi.advanceTimersByTimeAsync(0)
  await wrapper.get('.toast[data-kind=error]').trigger(event)
  api.push(save, 'error', 'Failed again')
  await vi.advanceTimersByTimeAsync(5000)
  expect(shown()).toEqual([['error', 'Failed again']])
  await wrapper.get('.toast').trigger(event)
  api.clear(save)
  api.push(other, 'success', 'Saved')
  await vi.advanceTimersByTimeAsync(5000)
  expect(shown()).toEqual([])
})
it('keeps waiting for the message under the pointer when another one is cleared', async () => {
  api.push(save, 'error', 'Failed')
  api.push(other, 'success', 'Copied')
  const [failed, copied] = api.toasts.value.map(({ id }) => id)
  api.hold(failed)
  api.clear(other)
  // The cleared message is still fading out under the pointer.
  api.hold(copied)
  await vi.advanceTimersByTimeAsync(60_000)
  expect(shown()).toEqual([['error', 'Failed']])
  api.release(failed)
  await vi.advanceTimersByTimeAsync(12_000)
  expect(shown()).toEqual([])
})
