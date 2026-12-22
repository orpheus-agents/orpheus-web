import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { Clock3 } from 'lucide-vue-next'
import HeaderMenu from './HeaderMenu.vue'

function factory(searchable = false) {
  return mount(HeaderMenu, {
    attachTo: document.body,
    props: {
      label: 'Time zone',
      icon: Clock3,
      modelValue: 'UTC',
      options: [
        { value: 'UTC', label: 'UTC' },
        { value: 'Europe/Moscow', label: 'Europe/Moscow' },
      ],
      searchable,
    },
  })
}

describe('HeaderMenu', () => {
  it('opens on the current option, moves with arrows and emits the chosen one', async () => {
    const wrapper = factory()
    expect(wrapper.find('[role=listbox]').exists()).toBe(false)
    await wrapper.find('button[aria-haspopup]').trigger('click')
    await wrapper.vm.$nextTick()
    const items = wrapper.findAll('[role=option]')
    expect(items).toHaveLength(2)
    expect(items[0].attributes('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(items[0].element)
    await wrapper.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[1].element)
    await items[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Europe/Moscow']])
    expect(wrapper.find('[role=listbox]').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('button[aria-haspopup]').element)
    wrapper.unmount()
  })
  it('focuses the search field, filters options and returns focus on Escape', async () => {
    const wrapper = factory(true)
    await wrapper.find('button[aria-haspopup]').trigger('click')
    await wrapper.vm.$nextTick()
    const search = wrapper.find('input[type=search]')
    expect(document.activeElement).toBe(search.element)
    await search.setValue('mos')
    expect(wrapper.findAll('[role=option]').map((item) => item.text())).toEqual(['Europe/Moscow'])
    await wrapper.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[role=listbox]').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('button[aria-haspopup]').element)
    wrapper.unmount()
  })
})

it('allows ordinary blur to leave the search instead of stealing focus back', async () => {
  const wrapper = factory(true)
  await wrapper.find('button[aria-haspopup]').trigger('click')
  const search = wrapper.get('input').element as HTMLInputElement
  expect(document.activeElement).toBe(search)
  search.blur()
  await wrapper.vm.$nextTick()
  await wrapper.vm.$nextTick()
  expect(document.activeElement).not.toBe(search)
  expect(wrapper.get('button[aria-haspopup]').attributes('aria-expanded')).toBe('false')
  wrapper.unmount()
})

it('keeps focus in the search while the menu is pressed and returns it when the trigger closes the menu', async () => {
  const wrapper = factory(true)
  const trigger = wrapper.get<HTMLButtonElement>('button[aria-haspopup]')
  const press = (element: Element) => element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  expect(press(trigger.element)).toBe(true)
  await trigger.trigger('click')
  expect(press(wrapper.get('input').element)).toBe(true)
  expect(press(wrapper.get('[role=option]').element)).toBe(false)
  expect(press(trigger.element)).toBe(false)
  await trigger.trigger('click')
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger.element)
  wrapper.unmount()
})
