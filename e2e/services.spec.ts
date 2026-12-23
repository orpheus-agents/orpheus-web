import { expect, test } from '@playwright/test'
import { mockAPI } from './fixtures'
import { sid, timestamp } from '../src/test/fixtures'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, ServiceDetailsDelivery, ServiceDetailsEnvironmentOneOf1From as Source, type ServiceDetails } from '../src/api/generated'

test.beforeEach(async ({ page }) => { await mockAPI(page) })

for (const mode of [Delivery.direct, Auth.header, Auth.bearer]) {
  test(`creates a service with ${mode} delivery and opens its card`, async ({ page }) => {
    const direct = mode === Delivery.direct
    const delivery = direct ? Delivery.direct : Delivery.broker
    const broker = direct ? null : mode === Auth.header ? { auth: mode, header: 'X-Reports-Key' } : { auth: mode }
    const settings = { code: 'reports', name: 'Reports', description: 'Read reports', delivery, broker,
      endpoint: 'https://reports.test/v1', environment: { REPORTS_URL: { from: 'endpoint' } }, credentials: { key: 'REPORTS_TOKEN' } }
    const result = { ...settings, id: sid, created_at: timestamp, updated_at: timestamp, env_names: ['REPORTS_TOKEN', 'REPORTS_URL'] }
    await page.route('**/api/v1/services', async route => {
      expect(route.request().postDataJSON()).toEqual({ ...settings, secrets: { key: 'local-example' } })
      await route.fulfill({ json: result, status: 201 })
    })
    await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: result }))
    await page.goto('/settings/services/new')
    const field = (name: string) => page.getByLabel(name, { exact: true })
    await field('Name').fill(settings.name)
    await field('Code').fill(settings.code)
    await field('Description').fill(settings.description)
    await field('Service URL').fill(settings.endpoint)
    await field('ENV name').first().fill('REPORTS_URL')
    const choice = page.getByRole('combobox', { name: 'Delivery' })
    await expect(choice).toHaveValue(Delivery.broker)
    await expect(choice.locator('option')).toHaveText(['Broker (recommended)', 'Direct'])
    if (direct) await choice.selectOption(delivery)
    else {
      await page.getByRole('combobox', { name: 'Broker authentication' }).selectOption(mode)
      if (mode === Auth.header) await field('Header name').fill('X-Reports-Key')
    }
    await expect(field('Field')).toHaveCount(0)
    if (direct) await page.getByRole('button', { name: 'Add credential' }).click()
    else await expect(page.getByRole('button', { name: /Add credential|Remove credential/ })).toHaveCount(0)
    await field('ENV name').last().fill('REPORTS_TOKEN')
    await field('Secret').fill('local-example')
    await page.getByRole('button', { name: 'Add service' }).click()
    await expect(page).toHaveURL(new RegExp('/settings/services/' + sid))
    await expect(page.getByRole('button', { name: 'Replace' })).toBeVisible()
    await expect(page.locator('input[type=password]')).toHaveCount(0)
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]))).not.toContain('local-example')
  })
}

test('broker validation works without URL.canParse and focuses group errors or editable fields', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(URL, 'canParse', { value: undefined }))
  await page.goto('/settings/services/new')
  await page.getByLabel('Name', { exact: true }).fill('Reports')
  await page.getByLabel('Code', { exact: true }).fill('reports')
  await page.getByLabel('Description', { exact: true }).fill('Read reports')
  await page.getByLabel('Service URL').fill('https://reports.test')
  const names = page.getByLabel('ENV name', { exact: true })
  await names.first().fill('REPORTS_URL')
  const submit = page.getByRole('button', { name: 'Add service' })
  await submit.click()
  await expect(names.nth(1)).toBeFocused()
  await page.getByRole('combobox', { name: 'Broker authentication' }).selectOption(Auth.basic)
  await submit.click()
  await expect(names.nth(1)).toBeFocused()
})

test('keeps secrets out of errors, associates a bad secret with its row and handles deletion', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Summary',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REGION: 'eu' },
    credentials: { user: 'REPORTS_USER', key: 'REPORTS_KEY' }, env_names: ['REGION', 'REPORTS_KEY', 'REPORTS_USER'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => {
    const method = route.request().method()
    if (method === 'GET') return route.fulfill({ json: details })
    if (method === 'DELETE') return route.fulfill({ status: 404, json: { error: { code: 'service_not_found' } } })
    return route.fulfill({ status: 422, json: { error: { code: 'validation_error', message: 'never-render-this', details: [{ path: ['body', 'secrets', 'key'], code: 'invalid_value' }] } } })
  })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/settings/services/' + sid)
  await page.getByRole('button', { name: 'Replace' }).last().click()
  await page.getByLabel('Secret', { exact: true }).fill('invalid-test')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.locator('form .field-error')).toContainText('Check the secret')
  await expect(page.locator('body')).not.toContainText('never-render-this')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByRole('button', { name: 'Remove credential 1' }).click()
  await expect(page.locator('form .field-error')).toHaveCount(0)
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(page.locator('input[type=password]')).toHaveCount(0)
  const trigger = page.getByRole('button', { name: 'Delete', exact: true })
  await trigger.press('Enter')
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete record' }).click()
  await expect(page.getByText('Service not found')).toBeVisible()
})

test('keeps unsaved direct credentials across a Basic preview and submits multiline values intact', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Summary',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { NOTES: 'one\r\ntwo' },
    credentials: { username: 'USER', password: 'PASSWORD', key: 'PEM' }, env_names: ['NOTES', 'PASSWORD', 'PEM', 'USER'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: details }))
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const value = page.getByLabel('Value', { exact: true })
  await expect(delivery).toHaveValue(Delivery.direct)
  await expect(value).toHaveValue('one\ntwo')
  await value.fill('three\nfour')
  await page.getByRole('button', { name: 'Replace' }).last().click()
  const key = 'fixture\nmultiline\n'
  await page.getByLabel('Secret', { exact: true }).evaluate((input, key) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', key)
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, key)
  await delivery.selectOption(Delivery.broker)
  await page.getByRole('combobox', { name: 'Broker authentication' }).selectOption(Auth.basic)
  await expect(page.getByText('Username', { exact: true })).toBeVisible()
  await expect(page.getByText('Password', { exact: true })).toBeVisible()
  await delivery.selectOption(Delivery.direct)
  await expect(page.getByText('Multiline secret entered')).toBeVisible()
  const patch = page.waitForRequest(r => r.method() === 'PATCH')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  expect((await patch).postDataJSON()).toEqual({ environment: { NOTES: 'three\r\nfour' }, secrets: { key } })
})

test('a pasted block opens a multiline value that is stored intact, and a success replaces the failure', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Summary',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint }, NOTES: 'one' },
    credentials: {}, env_names: ['REPORTS_URL', 'NOTES'], broker: null,
  }
  let failing = true
  let current = details
  await page.route('**/api/v1/services/' + sid, route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: current })
    if (failing) return route.fulfill({ status: 500, json: { error: { code: 'internal', message: 'never-render-this' } } })
    current = { ...current, ...route.request().postDataJSON() as object }
    return route.fulfill({ json: current })
  })
  await page.goto('/settings/services/' + sid)
  const value = page.getByLabel('Value', { exact: true })
  await expect(page.locator('.assignment-env').first().getByText('Value', { exact: true })).toBeVisible()
  const save = page.getByRole('button', { name: 'Save', exact: true })
  const paste = (text: string) => value.evaluate((input: HTMLInputElement, text) => {
    input.select()
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', text)
    return input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, text)
  expect(await paste('token\n')).toBe(false)
  await expect(value).toHaveValue('token\n')
  await value.fill('one')
  await page.getByRole('button', { name: 'Back to one line' }).click()
  await page.getByRole('button', { name: 'Enter several lines' }).click()
  await expect(value).toBeFocused()
  await page.getByRole('button', { name: 'Back to one line' }).click()
  await expect(value).toHaveValue('one')
  await expect(save).toBeDisabled()
  const block = '\n-----BEGIN-----\n  indented = "yes"\n\n-----END-----\n'
  expect(await paste(block.replaceAll('\n', '\r\n'))).toBe(false)
  await expect(value).toBeFocused()
  await expect(value).toHaveValue(block)
  await expect(page.getByText('6 lines')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Back to one line' })).toHaveCount(0)
  await save.click()
  await expect(page.locator('.toast[data-kind=error]')).toHaveText('Could not apply the changes. Try again.')
  await expect(value).toHaveValue(block)
  failing = false
  const patch = page.waitForRequest(r => r.method() === 'PATCH')
  await save.click()
  expect((await patch).postDataJSON()).toEqual({ environment: { REPORTS_URL: { from: Source.endpoint }, NOTES: block } })
  await expect(page.locator('.toast[data-kind=success]')).toHaveText('Changes saved')
  await expect(page.locator('.toast[data-kind=error]')).toHaveCount(0)
  await page.reload()
  await expect(value).toHaveValue(block)
})

test('retains the Basic draft while previewing Bearer and clears it on exit', async ({ page }) => {
  await page.goto('/settings/services/new')
  const auth = page.getByRole('combobox', { name: 'Broker authentication' })
  const username = page.getByLabel('ENV name', { exact: true }).nth(1)
  const secret = page.getByLabel('Username', { exact: true })
  await auth.selectOption(Auth.basic)
  await username.fill('LOGIN')
  await secret.fill('fixture-login')
  await auth.selectOption(Auth.bearer)
  await expect(secret).toHaveCount(0)
  await auth.selectOption(Auth.basic)
  await expect(username).toHaveValue('LOGIN')
  await expect(secret).toHaveValue('fixture-login')
  await page.reload()
  await auth.selectOption(Auth.basic)
  await expect(secret).toHaveValue('')
})

test('keeps saved secrets attached to their rows through renaming, removal and addition', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Summary',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint } },
    credentials: { key: 'TOKEN', custom: 'CUSTOM', key_2: 'SECOND' }, env_names: ['CUSTOM', 'REPORTS_URL', 'SECOND', 'TOKEN'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: details }))
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const names = page.getByLabel('ENV name', { exact: true })
  const secret = page.getByLabel('Secret', { exact: true })
  await delivery.selectOption(Delivery.broker)
  await expect(page.getByText(/This method takes one key/)).toBeVisible()
  await expect(secret).toHaveValue('')
  await delivery.selectOption(Delivery.direct)
  await page.getByRole('button', { name: 'Remove credential 1' }).click()
  await names.nth(1).fill('RENAMED')
  await page.getByRole('button', { name: 'Add credential' }).click()
  await names.last().fill('TOKEN')
  await expect(page.getByRole('button', { name: 'Replace' })).toHaveCount(2)
  await secret.fill('fixture-new')
  const patch = page.waitForRequest(r => r.method() === 'PATCH')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  expect((await patch).postDataJSON()).toEqual({
    credentials: { custom: 'RENAMED', key_2: 'SECOND', key_3: 'TOKEN' }, secrets: { key_3: 'fixture-new' },
  })
})

test('retains the single key when changing delivery and keeps a removed row out of the broker form', async ({ page }) => {
  await page.goto('/settings/services/new')
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const names = page.getByLabel('ENV name', { exact: true })
  const secret = page.getByLabel('Secret', { exact: true })
  await names.last().fill('TOKEN')
  await secret.fill('fixture-key')
  await delivery.selectOption(Delivery.direct)
  await expect(names.last()).toHaveValue('TOKEN')
  await expect(secret).toHaveValue('fixture-key')
  await page.getByRole('button', { name: 'Remove credential 1' }).click()
  await delivery.selectOption(Delivery.broker)
  await expect(secret).toHaveValue('')
  await expect(names.last()).toHaveValue('')
})

test('reserves the draft broker key while adding a direct credential between previews', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Summary',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint } },
    credentials: { key: 'TOKEN', key_2: 'SECOND' }, env_names: ['REPORTS_URL', 'SECOND', 'TOKEN'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: details }))
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const name = page.getByLabel('ENV name', { exact: true }).last()
  const secret = page.getByLabel('Secret', { exact: true })
  await delivery.selectOption(Delivery.broker)
  await name.fill('BROKER_TOKEN')
  await secret.fill('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  await page.getByRole('button', { name: 'Add credential' }).click()
  await name.fill('THIRD')
  await secret.fill('fixture-third')
  await delivery.selectOption(Delivery.broker)
  await expect(name).toHaveValue('BROKER_TOKEN')
  await expect(secret).toHaveValue('fixture-broker')
  const patch = page.waitForRequest(r => r.method() === 'PATCH')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('button', { name: 'Save visible credentials' }).click()
  expect((await patch).postDataJSON()).toEqual({
    delivery: Delivery.broker, broker: { auth: Auth.bearer }, credentials: { key_3: 'BROKER_TOKEN' }, secrets: { key_3: 'fixture-broker' },
  })
})

test('protects a hidden broker draft from polling and navigation without enabling an empty save', async ({ page }) => {
  await page.clock.install()
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Original',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint } },
    credentials: { key: 'TOKEN', key_2: 'SECOND' }, env_names: ['REPORTS_URL', 'SECOND', 'TOKEN'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: details }))
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const name = page.getByLabel('ENV name', { exact: true }).last()
  const secret = page.getByLabel('Secret', { exact: true })
  await delivery.selectOption(Delivery.broker)
  await name.fill('BROKER_TOKEN')
  await secret.fill('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  const save = page.getByRole('button', { name: 'Save', exact: true })
  await expect(save).toBeDisabled()
  details.description = 'Updated'
  const poll = page.waitForResponse('**/api/v1/services/' + sid)
  await page.clock.fastForward(30_000)
  await poll
  await page.getByRole('link', { name: 'Templates', exact: true }).click()
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await delivery.selectOption(Delivery.broker)
  await expect(name).toHaveValue('BROKER_TOKEN')
  await expect(secret).toHaveValue('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(page.getByLabel('Description', { exact: true })).toHaveValue('Updated')
  await delivery.selectOption(Delivery.broker)
  await expect(secret).toHaveValue('')
})

test('creates a direct service with the entered key after previewing Basic', async ({ page }) => {
  await page.route('**/api/v1/services', route => route.fulfill({ status: 422, json: { error: { code: 'validation_error' } } }))
  await page.goto('/settings/services/new')
  const field = (name: string) => page.getByLabel(name, { exact: true })
  await field('Name').fill('Reports')
  await field('Code').fill('reports')
  await field('Description').fill('Summary')
  await field('Service URL').fill('https://reports.test')
  await field('ENV name').first().fill('REPORTS_URL')
  await field('ENV name').last().fill('TOKEN')
  await field('Secret').fill('fixture-key')
  await page.getByRole('combobox', { name: 'Broker authentication' }).selectOption(Auth.basic)
  await page.getByRole('combobox', { name: 'Delivery' }).selectOption(Delivery.direct)
  await expect(field('Secret')).toHaveValue('fixture-key')
  const created = page.waitForRequest(r => r.method() === 'POST')
  await page.getByRole('button', { name: 'Add service' }).click()
  expect((await created).postDataJSON()).toMatchObject({
    delivery: Delivery.direct, broker: null, credentials: { key: 'TOKEN' }, secrets: { key: 'fixture-key' },
  })
})

test('warns before discarding a hidden draft and never restores credentials to a cleared direct list', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Original',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint } },
    credentials: { key: 'TOKEN', key_2: 'SECOND' }, env_names: ['REPORTS_URL', 'SECOND', 'TOKEN'], broker: null,
  }
  const patches: unknown[] = []
  await page.route('**/api/v1/services/' + sid, route => {
    if (route.request().method() === 'PATCH') patches.push(route.request().postDataJSON())
    return route.fulfill({ json: details })
  })
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const save = page.getByRole('button', { name: 'Save', exact: true })
  const dialog = page.getByRole('alertdialog', { name: 'Save only the visible credentials?' })
  await delivery.selectOption(Delivery.broker)
  await page.getByLabel('ENV name', { exact: true }).last().fill('BROKER_TOKEN')
  await page.getByLabel('Secret', { exact: true }).fill('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  await page.getByLabel('Description').fill('Edited')
  await save.click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  expect(patches).toEqual([])
  const remove = page.getByRole('button', { name: 'Remove credential 1' })
  await remove.click()
  await remove.click()
  await delivery.selectOption(Delivery.broker)
  await expect(page.getByLabel('Secret', { exact: true })).toHaveValue('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  await expect(page.getByLabel('ENV name', { exact: true })).toHaveCount(1)
  await save.click()
  await dialog.getByRole('button', { name: 'Save visible credentials' }).click()
  await expect(page.getByText('Changes saved', { exact: true })).toBeVisible()
  expect(patches).toEqual([{ description: 'Edited', credentials: {} }])
})

test('keeps the edited broker key accessible when Direct gains a single row', async ({ page }) => {
  const details: ServiceDetails = {
    code: 'reports', id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Original',
    delivery: ServiceDetailsDelivery.direct, endpoint: 'https://reports.test', environment: { REPORTS_URL: { from: Source.endpoint } },
    credentials: {}, env_names: ['REPORTS_URL'], broker: null,
  }
  await page.route('**/api/v1/services/' + sid, route => route.fulfill({ json: details }))
  await page.goto('/settings/services/' + sid)
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  const name = page.getByLabel('ENV name', { exact: true }).last()
  const secret = page.getByLabel('Secret', { exact: true })
  await delivery.selectOption(Delivery.broker)
  await name.fill('BROKER_TOKEN')
  await secret.fill('fixture-broker')
  await delivery.selectOption(Delivery.direct)
  await page.getByRole('button', { name: 'Add credential' }).click()
  await name.fill('DIRECT_TOKEN')
  await secret.fill('fixture-direct')
  await delivery.selectOption(Delivery.broker)
  const source = page.getByRole('combobox', { name: 'Which key to use' })
  await expect(source).toHaveValue(Delivery.broker)
  await expect(name).toHaveValue('BROKER_TOKEN')
  await expect(secret).toHaveValue('fixture-broker')
  await source.selectOption(Delivery.direct)
  await expect(name).toHaveValue('DIRECT_TOKEN')
  await expect(secret).toHaveValue('fixture-direct')
  await source.selectOption(Delivery.broker)
  await expect(secret).toHaveValue('fixture-broker')
  const patch = page.waitForRequest(r => r.method() === 'PATCH')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('button', { name: 'Save visible credentials' }).click()
  expect((await patch).postDataJSON()).toEqual({
    delivery: Delivery.broker, broker: { auth: Auth.bearer }, credentials: { key: 'BROKER_TOKEN' }, secrets: { key: 'fixture-broker' },
  })
})

test('adding and removing a blank direct row leaves a new broker form clean', async ({ page }) => {
  await page.route('**/api/v1/services?**', route => route.fulfill({ json: { items: [], next_cursor: null, prev_cursor: null } }))
  await page.goto('/settings/services/new')
  const delivery = page.getByRole('combobox', { name: 'Delivery' })
  await delivery.selectOption(Delivery.direct)
  await page.getByRole('button', { name: 'Add credential' }).click()
  await page.getByRole('button', { name: 'Remove credential 1' }).click()
  await delivery.selectOption(Delivery.broker)
  await page.getByRole('link', { name: 'Cancel' }).click()
  await expect(page).toHaveURL(/\/settings\/services$/)
  await expect(page.getByText('No services', { exact: true })).toBeVisible()
})
