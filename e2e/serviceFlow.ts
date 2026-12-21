import { expect, type Page } from '@playwright/test'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth } from '../src/api/generated'

export async function checkServices(page: Page) {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const field = (name: string) => page.getByLabel(name, { exact: true })
  await page.getByRole('link', { name: 'Services', exact: true }).click()
  await expect(page.getByText('No services', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Add service' }).click()
  await field('Name').fill('Browser fixture')
  await field('Code').fill('browser-fixture')
  await field('Description').fill('Test service for the editor')
  await field('Service URL').fill('https://example.test/api')
  await field('ENV name').fill('TEST_URL')
  await page.getByRole('combobox', { name: 'Delivery' }).selectOption(Delivery.broker)
  await page.getByRole('combobox', { name: 'Broker authentication' }).selectOption(Auth.basic)
  for (const [i, role] of ['username', 'password'].entries()) {
    await expect(field('Field').nth(i)).toHaveValue(role)
    await field('ENV name').nth(i + 1).fill('TEST_' + role.toUpperCase())
    await field('Secret').nth(i).fill('fixture-' + role)
  }
  const created = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/v1/services'))
  await button('Add service').click()
  const response = await created
  expect(response.status()).toBe(201)
  const data = await response.json()
  expect(data.secrets).toBeUndefined()
  expect(data.secret_id).toBeUndefined()
  await expect(page).toHaveURL(new RegExp('/settings/services/' + data.id + '$'))
  await expect(field('Code')).toBeDisabled()
  await expect(field('Secret')).toHaveCount(0)
  await button('Replace').last().click()
  await field('Secret').fill('never-submit')
  await button('Cancel replacement').click()
  await expect(button('Save')).toBeDisabled()
  await button('Replace').last().click()
  await expect(field('Secret')).toHaveValue('')
  await field('Secret').fill('rotated-test-key')
  async function save(expected: object) {
    const saved = page.waitForResponse(r => r.request().method() === 'PATCH' && r.url().endsWith('/' + data.id))
    await button('Save').click()
    const result = await saved
    expect(result.request().postDataJSON()).toEqual(expected)
    expect(result.status()).toBe(200)
    expect(await result.text()).not.toContain('rotated-test-key')
    await expect(button('Save')).toBeDisabled()
  }
  await save({ secrets: { password: 'rotated-test-key' } })
  await page.getByRole('combobox', { name: 'Delivery' }).selectOption(Delivery.direct)
  await expect(page.getByText(/next process will receive/)).toBeVisible()
  await save({ delivery: Delivery.direct, broker: null })
  await page.getByRole('link', { name: 'Back to services' }).click()
  await field('Search by name or code').fill('BROWSER-FIXTURE')
  await page.getByRole('link', { name: 'Browser fixture', exact: true }).click()
  await button('Delete service').click()
  await expect(page.getByRole('alertdialog')).toContainText('browser-fixture')
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete service' }).click()
  await expect(page.getByText('No services', { exact: true })).toBeVisible()
}
