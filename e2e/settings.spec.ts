import { expect, test, type Page } from '@playwright/test'
import { mockAPI } from './fixtures'
import { modelProfile, rid, sid, timestamp } from '../src/test/fixtures'
import { CreateServiceDelivery as Delivery, ServiceBrokerAuth, ServiceDetailsDelivery, ServiceDetailsEnvironmentOneOf1From, type ServiceDetails } from '../src/api/generated'

const service: ServiceDetails = {
  id: sid, created_at: timestamp, updated_at: timestamp, code: 'reports', name: 'Reports', description: 'Monthly summaries',
  delivery: ServiceDetailsDelivery.broker, broker: { auth: ServiceBrokerAuth.bearer }, endpoint: 'https://reports.test',
  environment: { REPORTS_URL: { from: ServiceDetailsEnvironmentOneOf1From.endpoint } }, credentials: { key: 'REPORTS_KEY' }, env_names: ['REPORTS_KEY', 'REPORTS_URL'],
}
const other = { ...service, id: rid, code: 'grafana', name: 'Grafana', description: 'Dashboards' }
test.beforeEach(async ({ page }) => {
  await mockAPI(page)
  await page.route('**/api/v1/services?**', (route) => {
    const query = new URL(route.request().url()).searchParams
    const text = query.get('search')?.toLowerCase() ?? ''
    const items = [other, service].filter(item => item.description.toLowerCase().includes(text))
    return route.fulfill({ json: { items, next_cursor: null, prev_cursor: null } })
  })
  await page.route(`**/api/v1/services/${sid}`, (route) => (route.request().method() === 'DELETE' ? route.fulfill({ status: 204 }) : route.fulfill({ json: service })))
})
const description = (page: Page) => page.getByLabel('Description', { exact: true })
const unsaved = (page: Page) => page.getByRole('alertdialog', { name: 'Leave without saving?' })

test('section help follows the page and stays off create and edit forms', async ({ page }) => {
  const help = page.getByRole('button', { name: 'About this section' })
  const tip = page.getByRole('tooltip')
  for (const [path, phrase] of [
    ['/', 'token usage'], ['/sessions', 'past agent sessions'], [`/sessions/${sid}`, 'tool calls'],
    ['/settings/llm-accounts', 'provider accounts'], ['/settings/profiles', 'instructions'],
    ['/settings/templates', 'tools and files'], ['/settings/services', 'through the broker'],
  ] as const) {
    await page.goto(path)
    await help.hover()
    await expect(tip).toContainText(phrase)
    await page.keyboard.press('Escape')
    await expect(tip).toHaveCount(0)
  }
  await help.focus()
  await expect(tip).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(tip).toHaveCount(0)
  for (const path of ['/settings/services/new', `/settings/services/${sid}`]) {
    await page.goto(path)
    await expect(description(page)).toBeVisible()
    await expect(help).toHaveCount(0)
  }
})

for (const width of [320, 390, 1440]) {
  test(`section help stays with the last word of the title at ${width}px`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('orpheus_locale', 'ru'))
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/settings/templates', '/settings/llm-accounts', '/sessions', `/sessions/${sid}`]) {
      await page.goto(path)
      const title = page.getByRole('heading', { level: 1 })
      await expect(title).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const { gap, offset } = await title.evaluate((h1) => {
        const range = document.createRange()
        range.selectNodeContents(h1)
        const line = [...range.getClientRects()].at(-1)!
        const button = h1.nextElementSibling!.querySelector('button')!.getBoundingClientRect()
        // The middle of the lowercase letters, from a zero-height box on the baseline and the x-height of the title.
        const probe = document.createElement('span')
        probe.style.cssText = 'display:inline-block;width:0;height:1ex'
        h1.append(probe)
        const letters = probe.getBoundingClientRect()
        probe.remove()
        return { gap: button.left - line.right, offset: button.top + button.height / 2 - (letters.top + letters.height / 2) }
      })
      expect(gap, path).toBeGreaterThanOrEqual(0)
      expect(gap, path).toBeLessThan(8)
      expect(Math.abs(offset), path).toBeLessThanOrEqual(1)
    }
  })
}

test.describe('touch help', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 }, locale: 'ru-RU' })
  test('a tap opens help within the screen and another tap dismisses it', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('orpheus_locale', 'ru'))
    await page.goto('/settings/templates')
    const help = page.getByRole('button', { name: 'О разделе' })
    const tip = page.getByRole('tooltip')
    await help.tap()
    await expect(tip).toContainText('в песочнице агента')
    await expect(tip).toBeInViewport({ ratio: 0.99 })
    await help.tap()
    await expect(tip).toHaveCount(0)
    await help.tap()
    await expect(tip).toBeVisible()
    await page.getByRole('heading', { level: 1 }).tap()
    await expect(tip).toHaveCount(0)
  })
})

for (const path of [`/settings/profiles/${rid}`, `/settings/services/${sid}`]) {
  test(`unsaved edits survive an accidental click on the menu in ${path}`, async ({ page, browserName }) => {
    await page.goto(path)
    const save = page.getByRole('button', { name: 'Save', exact: true })
    await expect(save).toBeDisabled()
    const templates = page.getByRole('link', { name: 'Templates', exact: true })
    await description(page).fill('Edited')
    await expect(save).toBeEnabled()
    for (const way of ['mouse', 'keyboard']) {
      await (way === 'mouse' ? templates.click() : templates.press('Enter'))
      await expect(unsaved(page).getByRole('button', { name: 'Keep editing' })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(unsaved(page)).toHaveCount(0)
      // WebKit does not focus a link pressed with a mouse, so there is no focus to return.
      if (way === 'keyboard' || browserName !== 'webkit') await expect(templates).toBeFocused()
      await expect(page).toHaveURL(new RegExp(`${path}$`))
      await expect(description(page)).toHaveValue('Edited')
    }
    await page.getByRole('button', { name: 'Discard changes' }).click()
    await expect(save).toBeDisabled()
    await description(page).fill('Edited again')
    await templates.click()
    await unsaved(page).getByRole('button', { name: 'Leave', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Sandbox templates' })).toBeVisible()
  })
}

test('the browser Back button is guarded, while an untouched form is left at once', async ({ page }) => {
  await page.goto('/settings/profiles')
  await page.getByRole('link', { name: 'default', exact: true }).click()
  await description(page).fill('Edited')
  await page.goBack()
  await unsaved(page).getByRole('button', { name: 'Keep editing' }).click()
  await expect(description(page)).toHaveValue('Edited')
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Model profiles' })).toBeVisible()
})

test('deleting an edited record does not ask about its edits', async ({ page }) => {
  await page.goto(`/settings/services/${sid}`)
  await description(page).fill('Edited')
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Delete service “Reports”?' })
  await expect(dialog).toContainText('Running clients will lose broker access')
  await dialog.getByRole('button', { name: 'Delete record' }).click()
  await expect(page.getByText('Service Reports deleted')).toBeVisible()
  await expect(page).toHaveURL(/\/settings\/services$/)
})

test('a poll updates an untouched form and never overwrites edits', async ({ page }) => {
  await page.clock.install()
  let text = 'First'
  await page.route(`**/api/v1/profiles/${rid}`, (route) => route.fulfill({ json: modelProfile({ description: text }) }))
  await page.goto(`/settings/profiles/${rid}`)
  await expect(description(page)).toHaveValue('First')
  text = 'Second'
  await page.clock.fastForward(30_000)
  await expect(description(page)).toHaveValue('Second')
  await description(page).fill('Mine')
  text = 'Third'
  const poll = page.waitForResponse(`**/api/v1/profiles/${rid}`)
  await page.clock.fastForward(30_000)
  await poll
  await expect(description(page)).toHaveValue('Mine')
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(description(page)).toHaveValue('Third')
})

test('a rejected form leads to its first invalid field', async ({ page }) => {
  await page.goto('/settings/services/new')
  await page.getByRole('button', { name: 'Add service' }).click()
  const name = page.getByLabel('Name', { exact: true })
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await name.fill('Reports')
  await page.getByLabel('Code', { exact: true }).fill('Bad code')
  await page.getByRole('button', { name: 'Add service' }).click()
  await expect(page.getByLabel('Code', { exact: true })).toBeFocused()
  await expect(page.getByText('Use a unique code', { exact: false })).toBeVisible()
})

for (const width of [1280, 375]) {
  test(`Save stays in reach without covering the focused field at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto(`/settings/services/${sid}`)
    await page.getByRole('combobox', { name: 'Delivery' }).selectOption(Delivery.direct)
    const save = page.getByRole('button', { name: 'Save', exact: true })
    await expect(save).toBeInViewport({ ratio: 1 })
    const [field, remove] = await Promise.all([
      page.getByLabel('ENV name', { exact: true }).last().boundingBox(), page.getByRole('button', { name: 'Remove credential 1' }).boundingBox(),
    ])
    expect(remove!.x).toBeGreaterThan(field!.x + field!.width)
    expect(Math.abs(remove!.y + remove!.height / 2 - field!.y - field!.height / 2)).toBeLessThan(4)
    const bar = page.locator('.form-actions.pinned')
    for (let step = 0; step < 14; step++) {
      await page.keyboard.press('Tab')
      const covered = await bar.evaluate((element) => {
        const active = document.activeElement!
        if (element.contains(active) || !active.closest('form')) return false
        return active.getBoundingClientRect().bottom > element.getBoundingClientRect().top
      })
      expect(covered).toBe(false)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

for (const width of [320, 390]) {
  test(`the wrapped Russian action bar never covers the focused field at ${width}px`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('orpheus_locale', 'ru'))
    const direct = {
      ...service, delivery: ServiceDetailsDelivery.direct, broker: null, credentials: { token: 'REPORTS_TOKEN' }, env_names: ['REPORTS_TOKEN', 'REPORTS_URL'],
    }
    await page.route(`**/api/v1/services/${sid}`, (route) => route.fulfill({ json: direct }))
    await page.setViewportSize({ width, height: 740 })
    await page.goto(`/settings/services/${sid}`)
    const text = page.getByLabel('Описание', { exact: true })
    const bar = page.locator('.form-actions')
    /** The label of the focused field, or null outside the fields of the form; fails when any part of the field is out of sight. */
    const focused = async () => {
      const state = await bar.evaluate((element) => {
        const active = document.activeElement as HTMLInputElement
        if (!active.closest('form fieldset')) return null
        const { top, bottom } = active.getBoundingClientRect()
        const edge = Math.min(innerHeight, element.getBoundingClientRect().top)
        return { name: active.labels?.[0]?.textContent + ':' + active.value, above: Math.max(0, -top), covered: Math.max(0, bottom - edge) }
      })
      if (state) expect(state, state.name).toMatchObject({ above: 0, covered: 0 })
      return state?.name ?? null
    }
    // The field sits at the very bottom of the window when the first edit pins the bar over it.
    await text.evaluate((element: HTMLElement) => {
      element.focus()
      scrollBy(0, element.getBoundingClientRect().bottom - innerHeight)
    })
    await page.keyboard.type('!')
    await expect(bar).toHaveClass(/pinned/)
    expect((await bar.boundingBox())!.height).toBeGreaterThan(96)
    await expect.poll(() => bar.evaluate((element) => document.activeElement!.getBoundingClientRect().bottom <= element.getBoundingClientRect().top)).toBe(true)
    for (const key of ['Tab', 'Shift+Tab']) {
      const visited: string[] = []
      for (let step = 0; step < 30; step++) {
        await page.keyboard.press(key)
        const name = await focused()
        if (name) visited.push(name)
        else if (visited.length) break
      }
      expect(visited).toEqual(expect.arrayContaining(['Адрес сервиса:https://reports.test', 'Способ передачи:direct', 'Имя ENV:REPORTS_URL', 'Имя ENV:REPORTS_TOKEN']))
    }
  })
}

test('the service search lives in the URL and survives a visit to a card', async ({ page }) => {
  await page.goto('/settings/services')
  await page.getByRole('searchbox').fill('  SUMMARIES  ')
  await expect(page.getByRole('row')).toHaveCount(2)
  await expect(page).toHaveURL(/search=SUMMARIES$/)
  await page.getByRole('cell', { name: 'reports', exact: true }).click()
  await page.getByRole('link', { name: 'Back to services' }).click()
  await expect(page.getByRole('searchbox')).toHaveValue('SUMMARIES')
  await page.getByRole('searchbox').fill('nothing like this')
  await expect(page.getByText('Nothing found')).toBeVisible()
  await page.getByRole('button', { name: 'Show all' }).click()
  await expect(page.getByRole('row')).toHaveCount(3)
  await expect(page).toHaveURL(/\/settings\/services$/)
})

test('an empty filter says so and offers every record', async ({ page }) => {
  await page.route('**/api/v1/profiles?**', (route) => {
    const active = new URL(route.request().url()).searchParams.has('active')
    return route.fulfill({ json: { items: active ? [] : [modelProfile({ active: false })], next_cursor: null, prev_cursor: null } })
  })
  await page.goto('/settings/profiles')
  await expect(page.getByText('No active records')).toBeVisible()
  await page.getByRole('button', { name: 'Show all' }).click()
  await expect(page.getByRole('link', { name: 'default', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/active=all$/)
})

test('services use server cursors, without an activity filter', async ({ page }) => {
  let deleted = false
  await page.route(`**/api/v1/services/${sid}`, route => {
    if (route.request().method() !== 'DELETE') return route.fallback()
    deleted = true
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/v1/services?**', route => {
    const query = new URL(route.request().url()).searchParams
    expect(query.has('active')).toBe(false)
    expect(query.has('name_contains')).toBe(false)
    const second = query.get('cursor') === 'more'
    if (second && deleted) return route.fulfill({ json: { items: [], next_cursor: null, prev_cursor: 'back' } })
    return route.fulfill({ json: { items: [second ? service : other], next_cursor: second ? null : 'more', prev_cursor: second ? 'back' : null } })
  })
  await page.goto('/settings/services')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Reports', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/cursor=more/)
  await page.getByRole('link', { name: 'Reports', exact: true }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete record' }).click()
  await expect(page.getByText('This page is empty', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Grafana', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/cursor=back/)
  await page.getByRole('combobox').selectOption('25')
  await expect(page).toHaveURL(/services\?limit=25$/)
})

test('only an effective service search change restarts paging', async ({ page }) => {
  await page.route('**/api/v1/services?**', route => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor')
    return route.fulfill({ json: { items: [cursor === 'more' ? service : other], next_cursor: cursor === 'last' ? null : 'last', prev_cursor: cursor ? 'back' : null } })
  })
  await page.goto('/settings/services?search=report&cursor=more&page=2')
  await expect(page.getByRole('link', { name: 'Reports', exact: true })).toBeVisible()
  const search = page.getByRole('searchbox')
  await page.clock.install()
  await search.fill(' report ')
  await page.clock.runFor(500)
  await search.press('Enter')
  await expect(page).toHaveURL(/cursor=more&page=2$/)
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page).toHaveURL(/cursor=last&page=3$/)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000))
  await search.fill('unfinished')
  await page.goBack()
  await expect(search).toHaveValue('report')
  await page.clock.runFor(500)
  await expect(page).toHaveURL(/cursor=more&page=2$/)
  await search.fill('other')
  await page.clock.runFor(500)
  await expect(page).toHaveURL(/services\?search=other$/)
})

test('fixing the service page number keeps an in-progress search', async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/v1/services?**', async route => {
    await held
    return route.fulfill({ json: { items: [service], next_cursor: null, prev_cursor: null } })
  })
  await page.goto('/settings/services?search=report&cursor=more&page=2')
  await page.clock.install()
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000))
  const search = page.getByRole('searchbox')
  await search.fill('reports')
  release()
  await expect(page).toHaveURL(/search=report&cursor=more$/)
  await expect(search).toHaveValue('reports')
  await page.clock.runFor(500)
  await expect(page).toHaveURL(/services\?search=reports$/)
})
