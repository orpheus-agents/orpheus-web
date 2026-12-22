import { afterEach, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import RecordControls from './RecordControls.vue'

let wrapper: ReturnType<typeof mount<typeof RecordControls>>
afterEach(() => wrapper?.unmount())
const button = (text: string) => wrapper.findAll('button').find((item) => item.text() === text)

it('confirms disabling, blocks the dialog while saving and closes it with the result', async () => {
  wrapper = mount(RecordControls, { props: { kind: 'profiles', name: 'default', active: true, pending: false } })
  await button('Disable')!.trigger('click')
  const dialog = wrapper.get('dialog[open]')
  expect(dialog.text()).toContain('Disable profile “default”?')
  await dialog.findAll('button')[0].trigger('click')
  expect(wrapper.emitted('toggle')).toEqual([[false]])
  await wrapper.setProps({ pending: true })
  expect(dialog.findAll('button').every((item) => item.attributes('disabled') !== undefined)).toBe(true)
  await dialog.trigger('cancel')
  expect(wrapper.find('dialog[open]').exists()).toBe(true)
  await wrapper.setProps({ pending: false, active: false })
  expect(wrapper.find('dialog[open]').exists()).toBe(false)
  await button('Enable')!.trigger('click')
  expect(wrapper.emitted('toggle')).toEqual([[false], [true]])
})
it('offers only deletion for a record without activity', async () => {
  wrapper = mount(RecordControls, { props: { kind: 'services', name: 'Reports', pending: false, warning: 'Clients lose access' } })
  expect(wrapper.findAll('button').map((item) => item.text())).toEqual(['Delete'])
  await button('Delete')!.trigger('click')
  expect(wrapper.get('dialog[open]').text()).toContain('Clients lose access')
  await button('Delete record')!.trigger('click')
  expect(wrapper.emitted('remove')).toHaveLength(1)
})
