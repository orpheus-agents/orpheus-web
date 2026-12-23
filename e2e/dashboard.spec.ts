import { expect, test, type Page } from '@playwright/test'
import { mockAPI } from './fixtures'
import { sid, rid, history, limits, llmAccount, run, session, timestamp } from '../src/test/fixtures'
import { BrokerRequestOutcome, ToolItemType, ToolCallEventType, CompactionItemType, HookResultName, HookResultStatus, HookResultOutput_completeness, AccountLimitItemState, RunStatus, SandboxEventType, SandboxStateState, PathsApiV1AnalyticsOverviewGetParametersQueryWindow as Window, type Event } from '../src/api/generated'

test.beforeEach(async ({ page }) => { await mockAPI(page) })

test('inserts a streamed search at the server key without fetching history again', async ({ page }) => {
  const snapshot = history()
  const tool = snapshot.items.find((item) => item.type === ToolItemType.tool_call)
  if (!tool) throw new Error('Expected tool in the history fixture')
  let reads = 0
  await page.route('**/api/v1/sessions/*/history?*', (route) => {
    reads++
    return route.fulfill({ json: snapshot })
  })
  const event: Event = {
    type: ToolCallEventType.tool_call_updated, id: '11', session_id: sid, created_at: timestamp, sort_key: 'ab',
    data: { ...tool.tool_call, id: 'search', name: 'webSearch', input: { query: 'RFC 9110' }, registered_sequence: '11', position: null },
  }
  await page.route('**/events/stream?**', (route) => route.fulfill({
    contentType: 'text/event-stream', body: `id: 11\nevent: tool_call.updated\ndata: ${JSON.stringify(event)}\n\n`,
  }))
  await page.goto(`/sessions/${sid}/runs/${rid}`)
  const rows = page.locator('section article')
  await expect(rows).toHaveCount(4)
  await expect(rows.nth(1)).toContainText('webSearch')
  await expect(rows.nth(2)).toContainText('I have checked')
  expect(reads).toBe(1)
})

test('shows an unpositioned compaction as a service row alongside messages and tools', async ({ page }) => {
  const snapshot = history()
  snapshot.items.push({ type: CompactionItemType.compaction, sort_key: 'd', compaction: {
    id: 'compaction', session_id: sid, run_id: rid, created_at: timestamp, registered_sequence: '8', position: null,
  } })
  await page.route('**/api/v1/sessions/*/history?*', (route) => route.fulfill({ json: snapshot }))
  await page.goto(`/sessions/${sid}/runs/${rid}`)
  const rows = page.locator('section article')
  await expect(rows.last()).toContainText('Context compacted')
  await expect(rows.filter({ hasText: 'exec_command' })).toBeVisible()
})

for (const locale of ['en', 'ru'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`service codes and delivered ENV names in ${locale}, ${theme}`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('orpheus_locale', value), locale)
      await page.emulateMedia({ colorScheme: theme })
      const saved = session()
      saved.configuration.sandbox.services = [{ code: 'removed-service', id: null }]
      const harnessNames = [
        'ARTIFACTS_ACCESS_KEY_ID', 'ARTIFACTS_BUCKET', 'ARTIFACTS_ENDPOINT_URL', 'ARTIFACTS_PUBLIC_BASE_URL',
        'ARTIFACTS_REGION', 'ARTIFACTS_SECRET_ACCESS_KEY', 'GH_HOST', 'GH_TOKEN', 'GITLAB_HOST', 'GITLAB_TOKEN',
        'HELPDESK_API_KEY', 'HELPDESK_HOST', 'ORPHEUS_LANGFUSE_CHAT_ASSISTANT_PUBLIC_KEY', 'REDMINE_API_KEY', 'REDMINE_HOST',
      ]
      await page.route(`**/api/v1/sessions/${sid}`, (route) => route.fulfill({ json: saved }))
      const currentRun = run({
        status: RunStatus.completed, finished_at: '2026-09-25T06:02:14Z',
        services: [{ code: 'registry', id: '99999999-9999-4999-8999-999999999999' }], harness_env_names: harnessNames, hooks: [{
          id: rid, name: HookResultName.before_run, status: HookResultStatus.completed, env_names: ['HOOK_TOKEN'],
          started_at: timestamp, deadline_at: null, finished_at: timestamp, exit_code: 0, signal: null,
          output: null, output_completeness: HookResultOutput_completeness.complete, truncation_reason: null, error: null,
        }],
      })
      const previousId = '44444444-4444-4444-8444-444444444444'
      const previousRun = run({
        id: previousId, number: 2, harness_env_names: ['PREVIOUS_HOST'],
        hooks: [{ ...currentRun.hooks[0], id: previousId, env_names: ['PREVIOUS_TOKEN'] }],
      })
      for (const item of [currentRun, previousRun]) {
        await page.route(`**/api/v1/sessions/${sid}/runs/${item.id}`, (route) => route.fulfill({ json: item }))
      }
      await page.route('**/api/v1/services*', () => { throw new Error('History requested the current catalog') })
      await page.goto(`/sessions/${sid}/runs/${rid}`)
      const sessionCard = page.locator('section').filter({ has: page.getByRole('heading', { name: locale === 'en' ? 'Configuration' : 'Конфигурация', exact: true }) })
      const runCard = page.locator('aside section').filter({ has: page.getByRole('heading', { name: locale === 'en' ? 'Run #3' : 'Запуск №3', exact: true }) })
      const hint = locale === 'en' ? 'These services are available to before_run and after_run hooks only.' : 'Эти сервисы доступны только хукам before_run и after_run.'
      const hooks = locale === 'en' ? 'Hook services' : 'Сервисы хуков'
      await expect(sessionCard.getByText('removed-service', { exact: true })).toBeVisible()
      await expect(sessionCard.getByText('registry', { exact: true })).toHaveCount(0)
      await expect(runCard.getByRole('link', { name: 'registry' })).toHaveAttribute('href', '/settings/services/99999999-9999-4999-8999-999999999999')
      await expect(sessionCard.getByRole('link', { name: 'removed-service' })).toHaveCount(0)
      const harnessSummary = runCard.locator('summary', { hasText: locale === 'en' ? 'Harness environment' : 'ENV харнеса' })
      const harnessName = runCard.getByText('REDMINE_HOST', { exact: true })
      await expect(harnessSummary).toContainText(String(harnessNames.length))
      await expect(harnessName).toBeHidden()
      await runCard.screenshot({ path: `test-results/run-env-collapsed-${locale}-${theme}.png` })
      await harnessSummary.press('Enter')
      await expect(harnessName).toBeVisible()
      await harnessSummary.blur()
      await runCard.screenshot({ path: `test-results/run-env-expanded-${locale}-${theme}.png` })
      await runCard.locator('summary').filter({ hasText: 'before_run' }).click()
      const hookSummary = runCard.locator('summary', { hasText: locale === 'en' ? 'Environment variables' : 'Переменные окружения' })
      await expect(hookSummary).toContainText('1')
      await expect(runCard.getByText('HOOK_TOKEN', { exact: true })).toBeHidden()
      await hookSummary.click()
      await expect(runCard.getByText('HOOK_TOKEN', { exact: true })).toBeVisible()
      await expect(harnessName).toBeVisible()
      await runCard.getByRole('button', { name: hooks, exact: true }).focus()
      await expect(page.getByRole('tooltip')).toHaveText(hint)
      await page.keyboard.press('Escape')
      await page.setViewportSize({ width: 390, height: 844 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await harnessSummary.click()
      await expect(harnessName).toBeHidden()
      await expect(runCard.getByText('HOOK_TOKEN', { exact: true })).toBeVisible()
      await harnessSummary.click()
      await page.getByRole('link', { name: locale === 'en' ? /Run #2/ : /Запуск №2/ }).click()
      await expect(page.getByRole('heading', { name: locale === 'en' ? 'Run #2' : 'Запуск №2', exact: true })).toBeVisible()
      await expect(page.getByText('REDMINE_HOST', { exact: true })).toHaveCount(0)
      await expect(page.getByText('HOOK_TOKEN', { exact: true })).toHaveCount(0)
      const previousName = page.getByText('PREVIOUS_HOST', { exact: true })
      await expect(previousName).toBeAttached()
      await expect(previousName).toBeHidden()
      await page.locator('summary', { hasText: 'before_run' }).click()
      const previousToken = page.getByText('PREVIOUS_TOKEN', { exact: true })
      await expect(previousToken).toBeAttached()
      await expect(previousToken).toBeHidden()
    })
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`semantic styles, focus and code typography work in ${theme}`, async ({ page }) => {
    const dark = theme === 'dark'
    const ink = dark ? 'rgb(237, 237, 235)' : 'rgb(14, 14, 16)'
    const line = dark ? 'rgb(44, 44, 48)' : 'rgb(224, 219, 211)'
    const accent = dark ? 'rgb(78, 242, 170)' : 'rgb(0, 173, 113)'
    await page.emulateMedia({ colorScheme: theme })
    await page.goto('/')
    await expect(page.locator('body')).toHaveCSS('background-color', dark ? 'rgb(14, 14, 16)' : 'rgb(247, 246, 243)')
    await expect(page.locator('.panel').first()).toHaveCSS('background-color', dark ? 'rgb(23, 23, 26)' : 'rgb(255, 255, 255)')
    await expect(page.locator('.panel').first()).toHaveCSS('color', ink)
    await expect(page.locator('svg line[stroke-dasharray]').first()).toHaveCSS('stroke', line)
    await expect(page.locator('.nav-link.selected')).toHaveCSS('border-bottom-color', accent)
    await page.goto('/sessions')
    const next = page.getByRole('button', { name: 'Next page', exact: true })
    await next.focus()
    await expect(next).toHaveCSS('outline-width', '2px')
    await expect(next).toHaveCSS('outline-style', 'solid')
    await expect(next).toHaveCSS('cursor', 'pointer')
    await next.hover()
    await expect(next).toHaveCSS('background-color', dark ? 'rgb(28, 28, 31)' : 'rgb(241, 238, 233)')

    await page.goto(`/sessions/${sid}`)
    const config = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Configuration', exact: true }) })
    await expect(config.locator('.field-label').first()).toHaveCSS('line-height', '16px')
    await config.locator('summary').click()
    const code = config.locator('pre')
    await expect(code).toHaveCSS('font-family', /JetBrains Mono/)
    await expect(code).toHaveCSS('border-radius', '10px')
    await expect(code).toHaveCSS('background-color', 'rgb(11, 11, 13)')
    await expect(code).toHaveCSS('color', 'rgb(216, 216, 212)')
    await expect(code).toHaveCSS('overflow-wrap', 'break-word')
    await expect(page.locator(`header img[src="/orpheus-logo${dark ? '' : '-light'}.svg"]`)).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('header img').first()).toBeVisible()
    await expect(page.locator(`header img[src="/orpheus-logo${dark ? '' : '-light'}.svg"]`)).toBeHidden()
  })
}

test('analytics has metrics, chart and namespaces; periods and section filters are independent', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible()
  await expect(page.getByText('14.8M', { exact: true })).toBeVisible()
  const tokens = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Run tokens' }) })
  await expect(tokens.getByText('Cached', { exact: true })).toBeVisible()
  await expect(tokens.getByText('4.1M', { exact: true })).toBeVisible()
  await expect(tokens.getByText('Reasoning', { exact: true })).toBeVisible()
  await expect(tokens.getByText('760K', { exact: true })).toBeVisible()
  const runs = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Runs', exact: true }) })
  await expect(runs.getByText('In progress', { exact: true })).toBeVisible()
  await expect(runs.getByText('224', { exact: true })).toBeVisible()
  await expect(page.getByRole('table')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Show only support', exact: true })).toHaveCount(3)
  await expect(page.getByText('No namespace', { exact: true })).toHaveCount(3)
  await expect(page.getByText('10.3M', { exact: true })).toBeVisible()
  await expect(page.getByText('1 day 9 hr', { exact: true })).toBeVisible()
  const request = page.waitForRequest((r) => r.url().includes('analytics/overview') && r.url().includes('window=7d'))
  await page.getByLabel('Period', { exact: true }).selectOption('7d')
  expect(new URL((await request).url()).searchParams.get('bucket')).toBe('day')
  await page.getByRole('link', { name: 'Sessions', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Current', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Namespace', { exact: true }).fill('engineering')
  await expect(page).toHaveURL(/namespace=engineering/)
  await page.getByRole('button', { name: 'Past', exact: true }).click()
  await expect(page.getByLabel('Period', { exact: true })).toHaveValue('all')
  await page.getByRole('link', { name: 'Analytics', exact: true }).click()
  await expect(page.getByLabel('Period', { exact: true })).toHaveValue('7d')
  await expect(page.getByLabel('Namespace', { exact: true })).toHaveValue('')
  await page.getByRole('link', { name: 'Sessions', exact: true }).click()
  await expect(page.getByLabel('Namespace', { exact: true })).toHaveValue('engineering')
  await expect(page.getByRole('button', { name: 'Past', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('long analytics periods use daily buckets and restore grouping for short periods', async ({ page }) => {
  await page.goto('/')
  const period = page.getByLabel('Period', { exact: true })
  const grouping = page.getByLabel('Group by', { exact: true })
  for (const [value, label] of [[Window.Value3m, 'Last 3 months'], [Window.Value6m, 'Last 6 months'], [Window.Value1y, 'Last year']] as const) {
    const request = page.waitForRequest((r) => new URL(r.url()).searchParams.get('window') === value)
    await period.selectOption({ label })
    expect(new URL((await request).url()).searchParams.get('bucket')).toBe('day')
    await expect(grouping).toHaveValue('day')
    await expect(grouping).toBeDisabled()
  }
  await page.reload()
  await expect(period).toHaveValue(Window.Value1y)
  await period.selectOption(Window.Value24h)
  await expect(grouping).toBeEnabled()
  await expect(grouping).toHaveValue('hour')
})

test('session filters use catalog profiles and pass partial matches to the API', async ({ page }) => {
  await page.goto('/sessions')
  const profile = page.getByLabel('Profile', { exact: true })
  await expect(profile.getByRole('option', { name: 'deep', exact: true })).toBeAttached()
  await page.getByLabel('Namespace', { exact: true }).fill('GINEER')
  await page.getByLabel('Model', { exact: true }).fill('GPT')
  const filtered = page.waitForRequest((r) => {
    const url = new URL(r.url())
    return url.pathname.endsWith('/sessions') && url.searchParams.has('profile')
  })
  await profile.selectOption('deep')
  const filters = new URL((await filtered).url()).searchParams
  expect(filters.get('profile')).toBe('deep')
  expect(filters.get('namespace_contains')).toBe('GINEER')
  expect(filters.get('model_contains')).toBe('GPT')
  expect(filters.has('namespace')).toBe(false)
  expect(filters.has('model')).toBe(false)
  await page.reload()
  await expect(profile).toHaveValue('deep')
  await expect(page.getByLabel('Namespace', { exact: true })).toHaveValue('GINEER')
  await expect(page.getByLabel('Model', { exact: true })).toHaveValue('GPT')
})

test('a namespace in the widgets filters the analytics page and hides the widgets', async ({ page }) => {
  await page.goto('/')
  const filtered = page.waitForRequest((r) => r.url().includes('analytics/overview') && r.url().includes('namespace=support'))
  await page.getByRole('button', { name: 'Show only support', exact: true }).first().click()
  await filtered
  await expect(page.getByLabel('Namespace', { exact: true })).toHaveValue('support')
  await expect(page).toHaveURL(/namespace=support/)
  await expect(page.getByRole('button', { name: 'Show only support', exact: true })).toHaveCount(0)
  await page.getByLabel('Namespace', { exact: true }).fill('')
  await page.getByLabel('Namespace', { exact: true }).press('Enter')
  await expect(page.getByRole('button', { name: 'Show only support', exact: true })).toHaveCount(3)
})

test('exact filters wait for Enter or leaving the field, and an empty result offers all sessions', async ({ page }) => {
  await page.route('**/api/v1/sessions?**', (route) => new URL(route.request().url()).searchParams.has('external_key')
    ? route.fulfill({ json: { items: [], next_cursor: null } }) : route.fallback())
  await page.goto('/sessions')
  const key = page.getByLabel('External key', { exact: true })
  await key.fill('issue:404')
  await key.press('Enter')
  await expect(page).toHaveURL(/external_key=issue:404/)
  await expect(page.getByText('Nothing found', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Show all', exact: true }).click()
  await expect(key).toHaveValue('')
  await expect(page.getByRole('table')).toBeVisible()
  await key.fill('issue:405')
  await page.getByRole('heading', { name: 'Sessions', exact: true }).click()
  await expect(page).toHaveURL(/external_key=issue:405/)
})

test('a missing session and a missing run lead back instead of reconnecting', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const missing = { status: 404, json: { error: { code: 'not_found', message: 'Raw server text', details: [], phase: null } } }
  await page.route(`**/api/v1/sessions/${sid}/runs/unknown`, (route) => route.fulfill(missing))
  await page.goto(`/sessions/${sid}/runs/unknown`)
  await expect(page.getByRole('alert')).toContainText('Run not found')
  await expect(page.getByText('Reconnecting…')).toHaveCount(0)
  await page.getByRole('alert').getByRole('link', { name: 'Show latest' }).click()
  await expect(page.getByText('All tests pass.', { exact: false })).toBeVisible()
  await page.route(`**/api/v1/sessions/${sid}`, (route) => route.fulfill(missing))
  await page.goto(`/sessions/${sid}`)
  await expect(page.getByRole('alert')).toContainText('Session not found')
  await expect(page.getByText('Raw server text')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
  await page.getByRole('alert').getByRole('link', { name: 'Back to sessions' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('columnheader', { name: 'Status', exact: true })).toBeInViewport({ ratio: 0.99 })
})

for (const width of [320, 390, 640, 768, 1024]) {
  test(`the sessions table fits ${width}px in Russian without sideways scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    await page.addInitScript(() => localStorage.setItem('orpheus_locale', 'ru'))
    await page.goto('/sessions')
    const box = page.locator('div:has(> .data-table)')
    await expect(box).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await box.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    for (const text of ['11111111', 'engineering', 'issue:482', 'Выполняется']) {
      const cell = box.getByText(text, { exact: true }).filter({ visible: true })
      await expect(cell).toHaveCount(1)
      expect(await cell.evaluate((element) => element.scrollWidth <= element.clientWidth || getComputedStyle(element).display === 'inline')).toBe(true)
    }
    await page.screenshot({ path: `test-results/sessions-ru-${width}.png`, animations: 'disabled' })
  })
}

test('session pagination and links preserve the list filters; history is updated through SSE', async ({ page }) => {
  await page.goto('/sessions?namespace=engineering&activity=inactive')
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page).toHaveURL(/cursor=next-page/)
  await page.getByRole('link', { name: '11111111', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'Conversation', selected: true })).toBeVisible()
  await expect(page.getByText('All tests pass.', { exact: false })).toBeVisible()
  await expect(page.getByText('npm test', { exact: true })).toBeVisible()
  await page.locator('summary', { hasText: 'Output' }).click()
  await expect(page.getByText('All 24 tests passed.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /cancel|start run/i })).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to sessions' }).click()
  await expect(page).toHaveURL(/cursor=next-page/)
  await expect(page.getByLabel('Namespace', { exact: true })).toHaveValue('engineering')
  await page.goto(`/sessions/${sid}/runs/${rid}`)
  await expect(page.getByRole('navigation', { name: 'Runs' }).getByRole('link', { name: /Run #3/ })).toHaveAttribute('aria-current', 'page')
  const runDetails = page.locator('aside section').filter({ has: page.getByRole('heading', { name: 'Run #3' }) })
  await expect(runDetails.getByText('Cached', { exact: true })).toBeVisible()
  await expect(runDetails.getByText('1,800', { exact: true })).toBeVisible()
  await expect(runDetails.getByText('Reasoning', { exact: true })).toBeVisible()
  await expect(runDetails.getByText('400', { exact: true })).toBeVisible()
})

test('quota states and values above 100% remain explicit', async ({ page }) => {
  const data = limits()
  data.items[0].state = AccountLimitItemState.stale
  data.items[0].buckets[0].primary!.used_percent = 120
  data.items[0].buckets[0].primary!.remaining_percent = 0
  data.items.push({ account_id: 'new-account', profiles: ['new'], state: AccountLimitItemState.unknown, observed_at: null, last_attempt_at: null, error_code: null, reset_credits_available: null, buckets: [] })
  await page.route('**/api/v1/llm-accounts?**', (route) => route.fulfill({ json: { items: data.items.map((item) => llmAccount({ id: item.account_id, name: item.account_id, profiles: item.profiles })), next_cursor: null, prev_cursor: null } }))
  await page.route('**/api/v1/accounts/limits*', (route) => route.fulfill({ json: data }))
  await page.goto('/settings/llm-accounts')
  await expect(page.getByText('120% used', { exact: true })).toBeVisible()
  await expect(page.getByRole('meter').first()).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByText('No observation yet', { exact: true })).toBeVisible()
  await expect(page.getByText('No observation yet', { exact: true })).toHaveAttribute('title', 'No observation yet. This does not mean the quota is unused.')
  await expect(page.getByText('Stale', { exact: false })).toBeVisible()
  await expect(page.getByText('2 resets available', { exact: true })).toBeVisible()
  await expect(page.locator('article p[title]:has(.marker) + p')).toHaveText('2 resets available')
  await expect(page.locator('article').filter({ has: page.getByRole('heading', { name: 'new-account', exact: true }) }).getByText(/resets? available/)).toHaveCount(0)
})

for (const locale of ['en', 'ru'] as const) {
  test(`session mode follows the API policy in ${locale}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('orpheus_locale', value), locale)
    let data = session()
    await page.route(`**/api/v1/sessions/${sid}`, (route) => route.fulfill({ json: data }))
    for (const multiple of [false, true]) {
      data = session({ allow_multiple_runs: multiple })
      await page.emulateMedia({ colorScheme: multiple ? 'dark' : 'light' })
      await page.setViewportSize(multiple ? { width: 390, height: 844 } : { width: 1440, height: 1000 })
      await page.goto(`/sessions/${sid}`)
      const panel = page.locator('section').filter({ has: page.getByRole('heading', { name: locale === 'ru' ? 'Конфигурация' : 'Configuration', exact: true }) })
      await expect(panel.getByText(locale === 'ru' ? 'Режим сессии' : 'Session mode', { exact: true })).toBeVisible()
      const label = locale === 'ru'
        ? multiple ? 'Можно продолжать' : 'Один запуск'
        : multiple ? 'Can continue' : 'Single run'
      await expect(panel.getByText(label, { exact: true })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await panel.screenshot({ path: `test-results/session-mode-${locale}-${multiple ? 'multiple' : 'single'}.png`, animations: 'disabled' })
    }
  })
}

test('sandbox deletion updates through SSE without changing a completed run or its session mode', async ({ page }) => {
  const data = session({ allow_multiple_runs: false, status: RunStatus.completed, active_run_id: null })
  data.sandbox.state = SandboxStateState.deleting
  data.sandbox.error = { code: 'sandbox_delete_failed', message: 'Deletion will be retried', phase: null, details: [] }
  await page.route(`**/api/v1/sessions/${sid}`, (route) => route.fulfill({ json: data }))
  await page.route(`**/api/v1/sessions/${sid}/runs/${rid}`, (route) => route.fulfill({ json: run({ status: RunStatus.completed, finished_at: timestamp }) }))
  let publish: (() => Promise<void>) | undefined
  await page.route('**/events/stream**', (route) => {
    publish = async () => {
      const event: Event = { type: SandboxEventType.sandbox_updated, id: '11', session_id: sid, created_at: timestamp, data: data.sandbox }
      await route.fulfill({ contentType: 'text/event-stream', body: `id: 11\nevent: sandbox.updated\ndata: ${JSON.stringify(event)}\n\n` })
    }
  })
  await page.goto(`/sessions/${sid}`)
  const config = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Configuration', exact: true }) })
  const result = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Run #3', exact: true }) })
  await expect(config.getByText('Single run', { exact: true })).toBeVisible()
  await expect(config.getByText('Deleting', { exact: true })).toBeVisible()
  await expect(config.getByRole('alert')).toContainText('Deletion will be retried')
  await expect(result.getByText('Completed', { exact: true })).toBeVisible()
  await expect(result.getByRole('alert')).toHaveCount(0)
  await expect.poll(() => !!publish).toBe(true)
  data.sandbox = { ...data.sandbox, state: SandboxStateState.deleted, error: null }
  await publish!()
  await expect(config.getByText('Deleted', { exact: true })).toBeVisible()
  await expect(config.getByRole('alert')).toHaveCount(0)
  await expect(config.getByText('Single run', { exact: true })).toBeVisible()
  await expect(result.getByText('Completed', { exact: true })).toBeVisible()
})

for (const locale of ['en', 'ru'] as const) {
  test(`reset counts update through polling in ${locale}, light and dark layouts`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('orpheus_locale', value), locale)
    await page.clock.install()
    const data = limits()
    await page.route('**/api/v1/accounts/limits*', (route) => route.fulfill({ json: data }))
    await page.goto('/settings/llm-accounts')
    const twoResets = locale === 'ru' ? 'Доступно 2 сброса' : '2 resets available'
    await expect(page.getByText(twoResets, { exact: true })).toBeVisible()
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme })
      await page.setViewportSize(theme === 'light' ? { width: 1440, height: 1000 } : { width: 390, height: 844 })
      await expect(page.getByText(twoResets, { exact: true })).toBeVisible()
      await expect(page.locator('article p[title]:has(.marker) + p')).toHaveText(twoResets)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.screenshot({ path: `test-results/resets-${locale}-${theme}.png`, fullPage: true, animations: 'disabled' })
    }
    data.items[0].reset_credits_available = 0
    await page.clock.fastForward(30_000)
    await expect(page.getByText(locale === 'ru' ? 'Доступно 0 сбросов' : '0 resets available', { exact: true })).toBeVisible()
    data.items[0].reset_credits_available = null
    await page.clock.fastForward(30_000)
    await expect(page.getByText(locale === 'ru' ? /Доступ(?:ен|но) \d+ сброс/ : /\d+ resets? available/)).toHaveCount(0)
    await expect(page.locator('article p[title]:has(.marker) + p')).toHaveCount(0)
  })
}

test('failed first request can be retried; a later failure preserves the snapshot', async ({ page }) => {
  let fail = true
  await page.route('**/api/v1/analytics/overview**', async (route) => {
    if (fail) await route.fulfill({ status: 503, json: { error: { code: 'unavailable', message: 'Storage unavailable', details: [], phase: null } } })
    else await route.fallback()
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Could not load data')
  fail = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('14.8M', { exact: true })).toBeVisible()
  fail = true
  await page.getByRole('button', { name: 'Refresh', exact: true }).click()
  await expect(page.getByText('Reconnecting…')).toBeVisible()
  await expect(page.getByText('Updated', { exact: false })).toBeVisible()
  await expect(page.getByText('14.8M', { exact: true })).toBeVisible()
})

test('desktop, dark theme and narrow screens remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await expect(page.getByText('14.8M', { exact: true })).toBeVisible()
  await page.screenshot({ path: 'test-results/analytics-light.png', fullPage: true, animations: 'disabled' })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.screenshot({ path: 'test-results/analytics-dark.png', fullPage: true, animations: 'disabled' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: 'test-results/analytics-mobile.png', fullPage: true, animations: 'disabled' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Sessions', exact: true }).click()
  await expect(page.getByRole('table')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'LLM accounts' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Settings' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/limits-mobile.png', fullPage: true, animations: 'disabled' })
})

for (const theme of ['light', 'dark'] as const) {
  test(`the settings menu marks its item in ink and returns to the last subsection in ${theme}`, async ({ page }) => {
    const ink = theme === 'dark' ? 'rgb(237, 237, 235)' : 'rgb(14, 14, 16)'
    await page.emulateMedia({ colorScheme: theme })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/settings')
    await expect(page).toHaveURL(/\/settings\/llm-accounts$/)
    await expect(page).toHaveTitle('LLM accounts / Settings / Orpheus')
    const menu = page.getByRole('navigation', { name: 'Settings' })
    await expect(menu.getByRole('link', { name: 'LLM accounts', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('.subnav-link.selected')).toHaveCSS('border-bottom-color', ink)
    await expect(page.locator('.nav-link.selected')).toHaveText('Settings')
    await page.screenshot({ path: `test-results/settings-${theme}.png`, animations: 'disabled' })
    await page.goto('/settings/llm-accounts?view=all')
    await page.getByRole('link', { name: 'Sessions', exact: true }).click()
    await expect(menu).toHaveCount(0)
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/\/settings\/llm-accounts\?view=all$/)
  })
}

test('archive date range uses timestamp filters and is not applied to current sessions', async ({ page }) => {
  await page.goto('/sessions?activity=inactive')
  await page.getByLabel('Period', { exact: true }).selectOption('custom')
  await page.getByLabel('From', { exact: true }).fill('2026-09-01T10:00')
  await page.getByLabel('Until', { exact: true }).fill('2026-09-25T10:00')
  const archiveRequest = page.waitForRequest((r) => r.url().includes('last_run_created_from='))
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  const query = new URL((await archiveRequest).url()).searchParams
  expect(query.get('last_run_created_from')).toMatch(/T.*Z$/)
  expect(Date.parse(query.get('last_run_created_from')!)).toBeLessThan(Date.parse(query.get('last_run_created_to')!))
  const currentRequest = page.waitForRequest((r) => r.url().includes('/api/v1/sessions?') && r.url().includes('activity=active'))
  await page.getByRole('button', { name: 'Current', exact: true }).click()
  expect(new URL((await currentRequest).url()).searchParams.has('last_run_created_from')).toBe(false)
})

test('Russian navigation, dates and page titles survive reload', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Change language' }).click()
  await page.getByRole('option', { name: 'Русский' }).click()
  await expect(page.getByRole('heading', { name: 'Аналитика', exact: true })).toBeVisible()
  await expect(page.getByText('Из кеша', { exact: true })).toBeVisible()
  await expect(page).toHaveTitle('Аналитика / Orpheus')
  await page.screenshot({ path: 'test-results/analytics-ru.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('link', { name: 'Сессии', exact: true }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await page.screenshot({ path: 'test-results/sessions-ru.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('link', { name: '11111111', exact: true }).click()
  await expect(page.getByText('All tests pass.', { exact: false })).toBeVisible()
  await page.screenshot({ path: 'test-results/session-ru.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('link', { name: 'Настройки', exact: true }).click()
  await expect(page.getByRole('navigation', { name: 'Настройки' }).getByRole('link', { name: 'LLM-аккаунты', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('meter').first()).toHaveAttribute('aria-valuenow', '66')
  await expect(page).toHaveTitle('LLM-аккаунты / Настройки / Orpheus')
  await page.screenshot({ path: 'test-results/limits-ru.png', fullPage: true, animations: 'disabled' })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'LLM-аккаунты' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
})

test('run tabs keep their page, the scroll position and the open view while switching runs', async ({ page }) => {
  const older = '44444444-4444-4444-8444-444444444444'
  await page.route(`**/api/v1/sessions/${sid}/runs/${older}`, route => route.fulfill({ json: run({ id: older, number: 1 }) }))
  const lists: string[] = []
  await page.route(`**/api/v1/sessions/${sid}/runs?**`, async (route) => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor')
    lists.push(cursor ?? 'first')
    await route.fulfill({ json: { items: [run({ id: cursor ? older : rid, number: cursor ? 1 : 3 })], next_cursor: cursor ? null : 'older' } })
  })
  await page.goto(`/sessions/${sid}`)
  const runs = page.getByRole('navigation', { name: 'Runs' })
  await expect(runs.getByRole('link', { name: /Run #3/ })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('tab', { name: 'Conversation', selected: true })).toBeVisible()
  await page.getByRole('tab', { name: 'Broker' }).click()
  await expect(page).toHaveURL(new RegExp(`/sessions/${sid}\\?tab=broker$`))
  await runs.getByRole('button', { name: 'Next page' }).click()
  await expect(runs.getByRole('link', { name: /Run #1/ })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 240))
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await runs.getByRole('link', { name: /Run #1/ }).click()
  await expect(page).toHaveURL(new RegExp(`/runs/${older}\\?tab=broker$`))
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await expect(runs.getByRole('link', { name: /Run #1/ })).toHaveAttribute('aria-current', 'page')
  await expect(runs.getByRole('button', { name: 'First page' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Broker', selected: true })).toBeVisible()
  await expect(page.getByRole('tabpanel', { name: 'Broker' })).toContainText('No broker requests recorded')
  expect(lists.filter((cursor) => cursor === 'first')).toHaveLength(1)
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Broker', selected: true })).toBeVisible()
  await expect(runs.getByRole('link', { name: /Run #1/ })).toHaveAttribute('aria-current', 'page')
  await expect(runs.getByRole('link', { name: 'Show latest' })).toHaveAttribute('href', `/sessions/${sid}?tab=broker`)
  await page.getByRole('tab', { name: 'Broker' }).press('ArrowLeft')
  await expect(page.getByRole('tab', { name: 'Conversation', selected: true })).toBeFocused()
  await expect(page).toHaveURL(new RegExp(`/runs/${older}$`))
  await expect(page.getByRole('tabpanel', { name: 'Conversation' })).toBeVisible()
  await expect(page.getByRole('tabpanel', { name: 'Broker' })).toBeHidden()
})

test('the selected run uses the detail status even when refreshing the run list fails', async ({ page }) => {
  await page.clock.install()
  await page.goto(`/sessions/${sid}`)
  const nav = page.getByRole('navigation', { name: 'Runs' })
  const selected = nav.locator('a[aria-current="page"]')
  await expect(nav.getByRole('link')).toHaveCount(2)
  await expect(selected).toContainText('Running')
  await page.route(`**/api/v1/sessions/${sid}/runs?**`, route => route.fulfill({ status: 503 }))
  await page.route(`**/api/v1/sessions/${sid}/runs/${rid}`, route => route.fulfill({
    json: run({ status: RunStatus.completed, finished_at: timestamp }),
  }))
  await page.clock.fastForward(5000)
  await expect(page.getByRole('heading', { name: 'Run #3' }).locator('..')).toContainText('Completed')
  await expect(selected).toContainText('Completed')
  await expect(nav.getByRole('link')).toHaveCount(2)
})

test('a delayed run switch disables the previous broker feed and stops its polls', async ({ page }) => {
  await page.clock.install()
  const older = '44444444-4444-4444-8444-444444444444'
  let release!: () => void
  const ready = new Promise<void>(resolve => { release = resolve })
  await page.route(`**/api/v1/sessions/${sid}/runs/${older}`, async route => {
    await ready
    await route.fulfill({ json: run({ id: older, number: 2 }) })
  })
  let polls = 0
  await page.route(`**/runs/${rid}/broker-requests?*`, route => {
    polls++
    return route.fulfill({ json: { items: brokerRows(1), next_cursor: null } })
  })
  await page.goto(`/sessions/${sid}?tab=broker`)
  const request = page.locator('summary[data-request-id="1"]')
  await expect(request).toBeVisible()
  await page.getByRole('link', { name: /Run #2/ }).click()
  try {
    await expect(page.locator('[inert] summary[data-request-id="1"]')).toHaveCount(1)
    await page.clock.fastForward(5000)
    expect(polls).toBe(1)
  } finally {
    release()
  }
  await expect(page.getByRole('tabpanel', { name: 'Broker' })).toContainText('No broker requests recorded')
  await expect(request).toHaveCount(0)
})

test('Tab enters the conversation even when all messages are read-only', async ({ page }) => {
  const snapshot = history()
  snapshot.items = snapshot.items.filter(item => item.type !== ToolItemType.tool_call)
  await page.route('**/history?**', route => route.fulfill({ json: snapshot }))
  await page.goto(`/sessions/${sid}`)
  const panel = page.getByRole('tabpanel', { name: 'Conversation' })
  await expect(panel).toContainText('Please check the pagination issue')
  await page.getByRole('tab', { name: 'Conversation' }).press('Tab')
  const refresh = page.getByRole('tablist').locator('..').getByRole('button', { name: 'Refresh' })
  if (await refresh.evaluate(button => button === document.activeElement)) await page.keyboard.press('Tab')
  await expect(panel).toBeFocused()
})

test('a mixed-case permalink selects the canonical run even outside the list page', async ({ page }) => {
  const latest = 'aaaaaaaa-bbbb-4444-8888-abcdef123456'
  await page.route(`**/api/v1/sessions/${sid}`, route => route.fulfill({ json: session({ last_run_id: latest }) }))
  await page.route(`**/api/v1/sessions/${sid}/runs/*`, route => route.fulfill({ json: run({ id: latest }) }))
  await page.goto(`/sessions/${sid}/runs/${latest.toUpperCase()}`)
  const nav = page.getByRole('navigation', { name: 'Runs' })
  await expect(nav.locator('a[aria-current="page"]')).toHaveAttribute('href', `/sessions/${sid}/runs/${latest}`)
  await expect(nav.getByRole('link', { name: 'Show latest' })).toHaveCount(0)
})

test('a deep link keeps its loaded run while the run list is unavailable', async ({ page }) => {
  await page.route(`**/api/v1/sessions/${sid}/runs?**`, route => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto(`/sessions/${sid}/runs/${rid}`)
  const nav = page.getByRole('navigation', { name: 'Runs' })
  await expect(page.getByRole('tabpanel', { name: 'Conversation' })).toBeVisible()
  await expect(nav.getByRole('alert')).toBeVisible()
  const active = nav.locator('a[aria-current="page"]')
  await expect(active).toHaveAttribute('href', `/sessions/${sid}/runs/${rid}`)
  await nav.getByRole('button', { name: 'Try again' }).click()
  await expect(nav.getByRole('alert')).toHaveCount(0)
  await expect(active).toHaveCount(1)
})

test('a deep link keeps the selected run visible across pages in the narrow strip', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 })
  const items = Array.from({ length: 10 }, (_, index) => run({ id: crypto.randomUUID(), number: 10 - index }))
  const older = items.map(item => ({ ...item, id: crypto.randomUUID() }))
  await page.route(`**/api/v1/sessions/${sid}/runs?**`, route => route.fulfill({
    json: new URL(route.request().url()).searchParams.has('cursor')
      ? { items: older, next_cursor: null } : { items, next_cursor: 'older' },
  }))
  await page.goto(`/sessions/${sid}/runs/${items[8].id}`)
  const strip = page.getByRole('navigation', { name: 'Runs' })
  const active = strip.locator('a[aria-current="page"]')
  await expect(active).toBeInViewport({ ratio: 0.99 })
  await page.setViewportSize({ width: 320, height: 800 })
  await expect(active).toBeInViewport({ ratio: 0.99 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.reload()
  await expect(active).toBeInViewport({ ratio: 0.99 })
  await strip.getByRole('button', { name: 'Next page' }).click()
  await expect(strip.locator(`a[href$="/${older[0].id}"]`)).toHaveCount(1)
  await expect(active).toBeInViewport({ ratio: 0.99 })
  await strip.getByRole('button', { name: 'First page' }).click()
  await expect(strip.locator(`a[href$="/${items[0].id}"]`)).toHaveCount(1)
  await expect(active).toBeInViewport({ ratio: 0.99 })
  // The first link remains first on both pages. Only explicit paging should undo manual scrolling.
  await page.goto(`/sessions/${sid}/runs/${items[0].id}`)
  await expect(active).toBeInViewport({ ratio: 0.99 })
  await strip.locator('.run-tabs').evaluate(el => { el.scrollLeft = el.scrollWidth })
  await expect(active).not.toBeInViewport()
  await strip.getByRole('button', { name: 'Next page' }).click()
  await expect(strip.locator(`a[href$="/${older[0].id}"]`)).toHaveCount(1)
  await expect(active).toBeInViewport({ ratio: 0.99 })
})

for (const theme of ['light', 'dark'] as const) {
  test(`the selected run tab opens into the run panel on wide and narrow screens in ${theme}`, async ({ page }) => {
    const raised = theme === 'dark' ? 'rgb(23, 23, 26)' : 'rgb(255, 255, 255)'
    await page.emulateMedia({ colorScheme: theme })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`/sessions/${sid}`)
    const selected = page.getByRole('navigation', { name: 'Runs' }).locator('a[aria-current="page"]')
    const panel = page.locator('section').filter({ has: page.getByRole('tablist') })
    await expect(panel.locator('article').first()).toBeVisible()
    await expect(selected).toHaveCSS('background-color', raised)
    const bridge = await selected.evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      return { width: parseFloat(style.width), background: style.backgroundColor,
        top: el.getBoundingClientRect().top + el.clientTop + parseFloat(style.top) }
    })
    expect(bridge.background).toBe(raised)
    const tab = (await selected.boundingBox())!
    const box = (await panel.boundingBox())!
    // To the right of the panel, the tab bridges the column gap and covers the panel's right border.
    expect(tab.x - bridge.width).toBeCloseTo(box.x + box.width - 1, 0)
    const header = (await page.getByRole('heading', { name: 'Runs', exact: true }).locator('..').boundingBox())!
    const toolbar = (await panel.getByRole('tablist').locator('..').boundingBox())!
    expect(header.y).toBeCloseTo(box.y, 0)
    expect(bridge.top).toBeCloseTo(tab.y, 0)
    expect(bridge.top).toBeCloseTo(toolbar.y + toolbar.height - 1, 0)
    expect(tab.y + tab.height).toBeLessThan(box.y + box.height)
    await page.screenshot({ path: `test-results/session-tabs-wide-${theme}.png`, animations: 'disabled' })
    await page.setViewportSize({ width: 390, height: 844 })
    // Above the panel, the tab has no bottom rule and the panel has no top border, so they join.
    const narrow = (await selected.boundingBox())!
    expect(narrow.y + narrow.height).toBeCloseTo((await panel.boundingBox())!.y, 0)
    await expect(selected).toHaveCSS('border-bottom-color', 'rgba(0, 0, 0, 0)')
    await expect(panel).toHaveCSS('border-top-width', '0px')
    await expect(page.getByRole('tab', { name: 'Broker' })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `test-results/session-tabs-narrow-${theme}.png`, animations: 'disabled' })
  })
}

test('a click anywhere on a session row opens the session', async ({ page }) => {
  await page.goto('/sessions')
  await page.getByText('thread:192', { exact: true }).filter({ visible: true }).click()
  await expect(page).toHaveURL(/\/sessions\/55555555/)
  await expect(page.getByRole('tab', { name: 'Conversation', selected: true })).toBeVisible()
})

test('empty history stays empty while SSE reconnects', async ({ page }) => {
  await page.route('**/history?**', (route) => route.fulfill({ json: { items: [], next_cursor: null, event_cursor: '0' } }))
  await page.route('**/events/stream?**', (route) => route.fulfill({ status: 503 }))
  await page.goto(`/sessions/${sid}`)
  await expect(page.getByText('Reconnecting…')).toBeVisible()
  await expect(page.getByText('No messages yet')).toBeVisible()
  await expect(page.getByText('Could not load data')).toHaveCount(0)
})

test('profile and template descriptions support hover and keyboard without opening rows', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (['/api/v1/profiles', '/api/v1/templates'].includes(new URL(request.url()).pathname)) requests.push(new URL(request.url()).pathname)
  })
  await page.goto('/sessions')
  const profile = page.getByRole('button', { name: 'default', exact: true }).first()
  await profile.hover()
  await expect(page.getByRole('tooltip')).toHaveText('General research profile')
  await profile.click()
  await expect(page).toHaveURL(/\/sessions$/)
  await page.getByRole('button', { name: 'default', exact: true }).nth(1).hover()
  await expect(page.getByRole('tooltip')).toHaveCount(1)
  await expect(profile).not.toHaveAttribute('aria-describedby')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  expect(requests.filter((path) => path.endsWith('/profiles'))).toHaveLength(1)
  // The list loads profiles only; template descriptions are read per session by exact name.
  expect(requests.filter((path) => path.endsWith('/templates'))).toHaveLength(0)
  await page.getByRole('link', { name: sid.slice(0, 8), exact: true }).click()
  await expect(page.getByRole('button', { name: 'codex', exact: true })).toBeVisible()
  expect(requests.filter((path) => path.endsWith('/templates'))).toHaveLength(1)
  await page.getByRole('button', { name: 'codex', exact: true }).focus()
  await expect(page.getByRole('tooltip')).toHaveText('Sandbox with development tools')
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'codex', exact: true }).scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'codex', exact: true }).click()
    // Resizing and focus can both schedule a position update on the next frame.
    await expect(page.getByRole('tooltip')).toBeInViewport({ ratio: 0.99 })
    const box = await page.getByRole('tooltip').boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(390)
    expect(box!.y + box!.height).toBeLessThanOrEqual(844)
    await page.screenshot({ path: 'test-results/catalog-' + colorScheme + '.png' })
  }
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByRole('button', { name: 'deep', exact: true }).focus()
  await expect(page.getByRole('tooltip')).toHaveText('Detailed research')
})

test('missing or unavailable catalog entries never hide stored names', async ({ page }) => {
  await page.route('**/api/v1/profiles*', (route) => route.fulfill({ status: 503, json: { error: { code: 'storage_unavailable', message: 'Unavailable', details: [], phase: null } } }))
  await page.route('**/api/v1/templates', (route) => route.fulfill({ json: { items: [] } }))
  await page.goto('/sessions/' + sid)
  await expect(page.getByText('default', { exact: true })).toBeVisible()
  await expect(page.getByText('codex', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'default', exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Back to sessions', exact: true }).locator('..').getByText('Reconnecting…')).toBeVisible()
})

for (const locale of ['en', 'ru'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`broker requests in ${locale}, ${theme}`, async ({ page }) => {
      await page.addInitScript(value => localStorage.setItem('orpheus_locale', value), locale)
      await page.emulateMedia({ colorScheme: theme })
      const target = '/issues.json?page=2&key=[REDACTED]&query=' + 'example'.repeat(20)
      let calls = 0
      await page.route('**/broker-requests?*', route => {
        calls++
        const row = { id: '9223372036854775807', service_id: sid, service_code: 'redmine', started_at: timestamp, duration_ms: 184,
          method: 'GET', phase: 'agent', http_status: 403, outcome: BrokerRequestOutcome.upstream, request_target: target }
        return route.fulfill({ json: { items: [{ ...row, id: '916', service_id: rid, service_code: null,
          request_target: null, outcome: BrokerRequestOutcome.denied }, row], next_cursor: null } })
      })
      await page.goto(`/sessions/${sid}/runs/${rid}`)
      const name = locale === 'ru' ? 'Брокер' : 'Broker'
      const title = page.getByRole('tab', { name })
      await expect(title).toBeVisible()
      expect(calls).toBe(0)
      await title.press('Enter')
      const panel = page.getByRole('tabpanel', { name })
      const rows = panel.locator('details')
      await expect(rows.first()).toContainText(locale === 'ru' ? 'отказ брокера' : 'broker denied')
      const summary = rows.last().locator('summary')
      await expect(summary).toContainText('redmine')
      const path = summary.getByText(target, { exact: true })
      await expect(path).toHaveAttribute('title', target)
      expect(await path.evaluate(el => el.scrollWidth > el.clientWidth && getComputedStyle(el).textOverflow === 'ellipsis')).toBe(true)
      await expect(rows.last()).toHaveJSProperty('open', false)
      await expect(rows.last()).toContainText('9223372036854775807')
      await summary.press('Enter')
      await expect(rows.last().locator('p')).toHaveText(target)
      await expect(rows.last().locator('p')).toBeVisible()
      await expect(panel.locator('a')).toHaveCount(0)
      await page.setViewportSize({ width: 320, height: 800 })
      await rows.first().locator('summary').click()
      await expect(rows.first().locator('p')).toHaveText(locale === 'ru' ? 'Адрес скрыт' : 'Address hidden')
      await expect(rows.first().locator('summary [title]')).toHaveCount(0)
      await expect(path).toBeVisible()
      expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    })
  }
}

function brokerRows(length: number) {
  return Array.from({ length }, (_, i) => ({
    id: String(i + 1), service_id: sid, service_code: 'helpdesk', started_at: timestamp, duration_ms: 10,
    method: 'GET', phase: 'agent', http_status: 200, outcome: BrokerRequestOutcome.upstream, request_target: '/tickets/' + (i + 1),
  }))
}

/** Opens the Broker view of the run panel; its refresh control sits in the panel header next to the tabs. */
async function openBroker(page: Page) {
  const title = page.getByRole('tab', { name: 'Broker' })
  await title.click()
  const panel = page.getByRole('tabpanel', { name: 'Broker' })
  const refresh = page.getByRole('tablist').locator('..').getByRole('button', { name: 'Refresh' })
  return { title, panel, refresh }
}

function serveBrokerPages(page: Page, read: () => ReturnType<typeof brokerRows>) {
  return page.route('**/broker-requests?*', route => {
    const items = read()
    const count = items.length
    const query = new URL(route.request().url()).searchParams
    const desc = query.get('order') === 'desc'
    const start = Number(query.get('cursor') ?? 0)
    const end = Math.min(start + 50, count)
    const rows = desc ? items.slice(count - end, count - start).reverse() : items.slice(start, end)
    return route.fulfill({ json: { items: rows, next_cursor: end < count ? String(end) : null } })
  })
}

test('changing Errors only replaces broker rows without flashing the loader', async ({ page }) => {
  const rows = brokerRows(8)
  const errors = [{ ...rows[6], http_status: 422 }, { ...rows[7], http_status: 403 }]
  const all = [...rows.slice(0, 6), ...errors]
  let release!: () => void
  const wait = new Promise<void>(resolve => { release = resolve })
  await page.route('**/broker-requests?*', async route => {
    const filtered = new URL(route.request().url()).searchParams.get('errors_only') === 'true'
    if (filtered) await wait
    await route.fulfill({ json: { items: filtered ? errors : all, next_cursor: filtered ? null : 'more' } })
  })
  await page.goto('/sessions/' + sid)
  const { panel, refresh } = await openBroker(page)
  const summaries = panel.locator('summary')
  const checkbox = panel.getByLabel('Errors only')
  await expect(summaries).toHaveCount(8)
  await summaries.first().click()
  await expect(panel.locator('details[open] p')).toBeVisible()
  const updated = page.getByRole('tablist').locator('..').locator('time')
  const lastUpdate = await updated.getAttribute('datetime')
  expect(lastUpdate).toBeTruthy()
  const height = await panel.evaluate(el => el.offsetHeight)
  try {
    await checkbox.check()
    await expect(refresh).toBeDisabled()
    await expect(summaries).toHaveCount(8)
    await expect(panel.locator('.animate-pulse')).toHaveCount(0)
    await expect(panel.locator('[inert]')).toHaveCSS('transition-delay', '0.15s')
    const more = panel.locator('[inert] button.button')
    await expect(more).toHaveAttribute('aria-disabled', 'true')
    await expect(more).toHaveCSS('opacity', '1')
    await expect(updated).toBeVisible()
    expect(await updated.getAttribute('datetime')).toBe(lastUpdate)
    expect(await panel.evaluate(el => el.offsetHeight)).toBe(height)
    await expect(checkbox).toBeEnabled()
  } finally {
    release()
  }
  await expect(summaries).toHaveCount(2)
  await expect(summaries.first()).toContainText('422')
  await expect(summaries.last()).toContainText('403')
  await checkbox.uncheck()
  await expect(summaries).toHaveCount(8)
  await expect(panel.locator('details[open]')).toHaveCount(0)
  await panel.getByRole('combobox').selectOption('custom')
  await expect(panel.getByText('Enter a complete service UUID.')).toBeVisible()
  await expect(panel.locator('[inert] summary')).toHaveCount(8)
  await expect(refresh).toBeDisabled()
  await expect(refresh.locator('svg')).toHaveCSS('animation-name', 'none')
  await expect(updated).toBeVisible()
})

test('a live broker feed keeps its place and expanded requests across a burst', async ({ page }) => {
  const items = brokerRows(1000)
  let count = 40
  await serveBrokerPages(page, () => items.slice(0, count))
  await page.goto('/sessions/' + sid + '/runs/' + rid)
  const { title, panel, refresh } = await openBroker(page)
  const first = panel.locator('summary [title="/tickets/1"]')
  await first.click()
  const expanded = panel.locator('details[open] p')
  await expect(expanded).toHaveText('/tickets/1')
  const position = await first.evaluate(el => el.getBoundingClientRect().top)
  count = 1000
  await refresh.click()
  await expect.poll(() => panel.evaluate(el => el.scrollHeight)).toBeGreaterThan(40000)
  expect(await first.evaluate(el => el.getBoundingClientRect().top)).toBeCloseTo(position, 0)
  expect(await panel.locator('details').count()).toBeLessThan(150)
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  await expect(panel.locator('summary [title="/tickets/1000"]')).toBeVisible()
  await expect(panel.locator('summary [title="/tickets/500"]')).toHaveCount(0)
  // The tabs and the refresh control stay pinned above a long feed.
  await expect(title).toBeInViewport()
  await expect(refresh).toBeInViewport()
  const bottom = await page.evaluate(() => window.scrollY)
  await title.click()
  await title.press('End')
  expect(await page.evaluate(() => window.scrollY)).toBe(bottom)
  await panel.evaluate(el => el.scrollIntoView({ block: 'start' }))
  await expect(expanded).toHaveText('/tickets/1')
})

test('a late commit preserves keyboard focus on the expanded request', async ({ page }) => {
  await page.clock.install()
  const items = brokerRows(40)
  let committed = false
  await page.route('**/broker-requests?*', route => route.fulfill({
    json: { items: committed ? items.toReversed() : items.filter(row => row.id !== '2'), next_cursor: null },
  }))
  await page.goto('/sessions/' + sid + '/runs/' + rid)
  const { panel } = await openBroker(page)
  await expect(panel.locator('[title="/tickets/1"]')).toHaveCount(1)
  await panel.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const row = panel.locator('details').filter({ has: page.locator('[title="/tickets/26"]') })
  await row.locator('summary').press('Enter')
  const copy = row.getByRole('button')
  await copy.focus()
  committed = true
  await page.clock.fastForward(5000)
  await expect(panel.locator('[title="/tickets/2"]')).toHaveCount(1)
  await expect(copy).toBeFocused()
})

test('Tab follows the focused broker request when the viewport is elsewhere', async ({ page }) => {
  await page.route('**/broker-requests?*', route => route.fulfill({ json: { items: brokerRows(400), next_cursor: null } }))
  await page.goto('/sessions/' + sid + '/runs/' + rid)
  const { panel } = await openBroker(page)
  const summary = (id: number) => panel.locator('summary').filter({ has: page.locator('[title="/tickets/' + id + '"]') })
  await expect(summary(1)).toBeVisible()
  await panel.getByLabel('Errors only').focus()
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  await expect(summary(400)).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(summary(1)).toBeFocused()
  // A later scroll in the same frame takes priority over deferred focus correction.
  await summary(49).evaluate(async el => {
    el.focus()
    el.closest('[role="tabpanel"]')!.scrollIntoView({ block: 'end' })
    await new Promise(resolve => requestAnimationFrame(resolve))
  })
  await expect(summary(400)).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(summary(50)).toBeFocused()
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  await expect(summary(400)).toBeInViewport()
  await page.keyboard.press('Shift+Tab')
  await expect(summary(49)).toBeFocused()
})

test('offscreen broker blocks grow with late requests', async ({ page }) => {
  await page.clock.install()
  const items = brokerRows(400)
  let committed = false
  await page.route('**/broker-requests?*', route => route.fulfill({
    json: { items: committed ? items.toReversed() : items.filter(row => Number(row.id) <= 25 || Number(row.id) >= 50), next_cursor: null },
  }))
  await page.goto('/sessions/' + sid + '/runs/' + rid)
  const { panel } = await openBroker(page)
  const block = panel.locator('.request-block').nth(1)
  await panel.evaluate(el => el.scrollIntoView({ block: 'start' }))
  await expect(block.locator('summary')).toHaveCount(1)
  const height = await block.evaluate(el => el.clientHeight)
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  await expect(block.locator('summary')).toHaveCount(0)
  committed = true
  await page.clock.fastForward(5000)
  await expect.poll(() => block.evaluate(el => el.clientHeight)).toBe(height * 25)
})

test('a virtualized broker block keeps its wrapped height after a visit to Conversation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  const items = brokerRows(400).map(item => ({ ...item, service_code: null }))
  await page.route('**/broker-requests?*', route => route.fulfill({
    json: { items: route.request().url().includes('order=desc') ? items.toReversed() : items, next_cursor: null },
  }))
  await page.goto('/sessions/' + sid)
  const { title, panel } = await openBroker(page)
  const block = page.locator('#run-panel-broker .request-block').nth(7)
  await block.scrollIntoViewIfNeeded()
  await expect(block.locator('summary')).toHaveCount(25)
  const height = await block.evaluate(el => el.clientHeight)
  expect(height).toBeGreaterThan(25 * 65)
  await page.getByRole('tab', { name: 'Conversation' }).click()
  await expect(block.locator('summary')).toHaveCount(0)
  await title.click()
  await expect(panel).toBeVisible()
  await expect(block).not.toBeInViewport()
  await expect.poll(() => block.evaluate(el => el.clientHeight)).toBe(height)
})

test('expanded broker targets reflow while offscreen', async ({ page }) => {
  const items = brokerRows(400)
  items.find(row => row.id === '25')!.request_target = '/tickets/?q=' + 'example'.repeat(160)
  await page.route('**/broker-requests?*', route => route.fulfill({ json: { items, next_cursor: null } }))
  await page.goto('/sessions/' + sid + '/runs/' + rid)
  const { title, panel } = await openBroker(page)
  const block = panel.locator('.request-block').nth(1)
  await panel.evaluate(el => el.scrollIntoView({ block: 'start' }))
  await block.locator('summary').first().click()
  await expect(block.locator('details[open] p')).toBeVisible()
  await title.focus()
  await page.setViewportSize({ width: 390, height: 800 })
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  await expect(block).not.toBeInViewport()
  const narrow = await block.evaluate(el => el.clientHeight)
  await page.setViewportSize({ width: 1440, height: 800 })
  const wide = await block.evaluate(el => el.clientHeight)
  expect(wide).toBeLessThan(narrow)
  await block.scrollIntoViewIfNeeded()
  expect(await block.evaluate(el => el.clientHeight)).toBe(wide)
})

async function openPagedBrokerFeed(page: Page) {
  const items = brokerRows(135).map(row => ({ ...row, id: String(1229 + Number(row.id)) }))
  await serveBrokerPages(page, () => items)
  await page.goto('/sessions/' + sid)
  return (await openBroker(page)).panel
}

for (const width of [1440, 320]) {
  test(`keyboard navigation keeps requests below the sticky header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    const panel = await openPagedBrokerFeed(page)
    const header = page.getByRole('tablist').locator('..')
    const row = panel.locator('summary').nth(6)
    const previous = panel.locator('summary').nth(5)
    await row.focus()
    const height = await header.evaluate(el => el.offsetHeight)
    await row.evaluate((el, y) => window.scrollBy(0, el.getBoundingClientRect().top - y), height)
    await page.keyboard.press('Shift+Tab')
    await expect(previous).toBeFocused()
    await expect.poll(() => previous.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(height)
    await page.keyboard.press('Tab')
    await expect(row).toBeFocused()
    await expect.poll(() => row.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(height)
  })
}

test('a reconnecting header keeps the focused copy button visible when it wraps', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const panel = await openPagedBrokerFeed(page)
  const header = page.getByRole('tablist').locator('..')
  const row = panel.locator('details').nth(6)
  await row.locator('summary').press('Enter')
  const copy = row.getByRole('button')
  await expect(copy).toBeVisible()
  await row.locator('summary').press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(copy).toBeFocused()
  const height = await header.evaluate(el => el.offsetHeight)
  await copy.evaluate((el, y) => window.scrollBy(0, el.getBoundingClientRect().top - y - 4), height)
  await page.route('**/broker-requests?*', route => route.fulfill({ status: 503 }))
  await expect(header.getByText('Reconnecting…')).toBeVisible({ timeout: 10000 })
  await expect.poll(() => header.locator('time').evaluate(el => el.parentElement!.offsetWidth)).toBeGreaterThan(1)
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const wrapped = await header.evaluate(el => el.offsetHeight)
  expect(wrapped).toBeGreaterThan(height)
  await expect(copy).toBeFocused()
  await expect.poll(() => copy.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(wrapped)
})

test('keyboard pagination focuses the first new broker request on every page', async ({ page }) => {
  await page.clock.install()
  const panel = await openPagedBrokerFeed(page)
  const more = panel.getByRole('button', { name: 'Show more' })
  for (const id of [51, 101]) {
    await more.focus()
    await more.press('Enter')
    await expect(panel.locator(`summary:has([title="/tickets/${id}"])`)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(panel.locator(`summary:has([title="/tickets/${id + 1}"])`)).toBeFocused()
  }
  await expect(more).toHaveCount(0)
  const refreshed = page.waitForResponse('**/broker-requests?order=desc*cursor=100*')
  await page.clock.fastForward(5000)
  await refreshed
  await expect(panel.locator('summary:has([title="/tickets/102"])')).toBeFocused()
  await expect(panel.locator('summary [title]').last()).toHaveAttribute('title', '/tickets/135')
})

test('keyboard pagination resumes after a hidden tab interrupts a broker page', async ({ page }) => {
  const panel = await openPagedBrokerFeed(page)
  const more = panel.getByRole('button', { name: 'Show more' })
  await more.click()
  await expect(panel.locator('[title="/tickets/100"]')).toBeVisible()
  const visibility = (hidden: boolean) => page.evaluate(value => {
    Object.defineProperty(document, 'hidden', { value, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  const interrupted = page.waitForRequest('**/broker-requests?*cursor=100*')
  await page.route('**/broker-requests?*cursor=100*', async route => {
    await visibility(true)
    await route.abort()
  }, { times: 1 })
  await more.focus()
  await more.press('Enter')
  await interrupted
  await page.waitForFunction(() => document.hidden)
  await visibility(false)
  await expect(panel.locator('summary:has([title="/tickets/101"])')).toBeFocused()
})

test('scrolling up from the end of the broker feed crosses unmounted blocks', async ({ page }) => {
  await page.setViewportSize({ width: 1495, height: 820 })
  const panel = await openPagedBrokerFeed(page)
  const more = panel.getByRole('button', { name: 'Show more' })
  await expect(panel.locator('summary [title]').first()).toHaveAttribute('title', '/tickets/1')
  await expect(panel.locator('summary [title]').last()).toHaveAttribute('title', '/tickets/50')
  await expect(panel.locator('.request-block + div').getByRole('button', { name: 'Show more' })).toBeVisible()
  await more.click()
  await expect(panel.locator('summary [title]').last()).toHaveAttribute('title', '/tickets/100')
  await more.click()
  await expect(more).toHaveCount(0)
  await panel.evaluate(el => el.scrollIntoView({ block: 'end' }))
  const last = panel.locator('[title="/tickets/135"]')
  await expect(last).toBeInViewport()
  await expect(panel.locator('[title="/tickets/30"]')).toHaveCount(0)
  await page.mouse.move(700, 390)
  const bottom = await page.evaluate(() => window.scrollY)
  for (let step = 1; step <= 9; step++) {
    await page.mouse.wheel(0, -510)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(bottom - step * 500)
  }
  await expect(panel.locator('[title="/tickets/30"]')).toBeVisible()
})
