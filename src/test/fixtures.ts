import { TemplateHarnesses, LLMAccountHarness, LLMAccountAuth_mode, ProfileHarness, type LlmAccount, type Profile, AccountLimitItemState, AnalyticsOverviewBucket, RunStatus, SandboxStateState, MessageRole, MessageItemType, ToolItemType, ToolCallStatus, ToolCallOutput_completeness, TextResultType, type Session, type Run, type AnalyticsOverview, type StatusCounts, type HistoryPage, type Message, type AccountLimits, type Template } from '../api/generated'

export const sid = '11111111-1111-4111-8111-111111111111'
export const rid = '22222222-2222-4222-8222-222222222222'
export const timestamp = '2026-09-25T06:00:00Z'
export function counts(overrides: Partial<StatusCounts> = {}): StatusCounts {
  return { accepted: 0, starting: 0, running: 0, cancelling: 0, finalizing: 0, completed: 0, failed: 0, cancelled: 0, ...overrides }
}
export function overview(): AnalyticsOverview {
  return { as_of: timestamp, from: '2026-09-24T06:00:00Z', to: timestamp, bucket: AnalyticsOverviewBucket.hour, timezone: 'UTC', namespace: null,
    current: { active_sessions: 12 }, period: { runs_count: 248, by_status: counts({ completed: 224, failed: 9, cancelled: 3, running: 12 }), usage: { input_tokens: '12840220', cached_input_tokens: '4100000', output_tokens: '1940280', reasoning_output_tokens: '760000', total_tokens: '14780500' }, runtime_seconds: 176460 },
    namespaces: [
      { namespace: 'engineering', runs_count: 160, by_status: counts({ completed: 146, failed: 6, cancelled: 2, running: 6 }), usage: { input_tokens: '3500000', cached_input_tokens: '1000000', output_tokens: '600000', reasoning_output_tokens: '240000', total_tokens: '4100000' }, runtime_seconds: 50000 },
      { namespace: 'support', runs_count: 80, by_status: counts({ completed: 72, failed: 3, cancelled: 1, running: 4 }), usage: { input_tokens: '9000000', cached_input_tokens: '3000000', output_tokens: '1300000', reasoning_output_tokens: '500000', total_tokens: '10300000' }, runtime_seconds: 120000 },
      { namespace: null, runs_count: 8, by_status: counts({ completed: 6, running: 2 }), usage: { input_tokens: '340220', cached_input_tokens: '100000', output_tokens: '40280', reasoning_output_tokens: '20000', total_tokens: '380500' }, runtime_seconds: 6460 },
    ],
    series: Array.from({ length: 24 }, (_, index) => {
      const completed = [2, 1, 0, 1, 3, 6, 8, 12, 15, 19, 16, 11, 7, 9, 14, 17, 10, 8, 13, 16, 7, 9, 12, 8][index]
      const failed = index % 5 === 0 ? 2 : 0
      return { from: new Date(Date.parse('2026-09-24T06:00:00Z') + index * 3600_000).toISOString(), to: new Date(Date.parse('2026-09-24T06:00:00Z') + (index + 1) * 3600_000).toISOString(), runs_count: completed + failed, by_status: counts({ completed, failed }) }
    }),
  }
}
export function session(overrides: Partial<Session> = {}): Session {
  return { id: sid, allow_multiple_runs: true, namespace: 'engineering', external_key: 'issue:482', last_run_created_at: timestamp, created_at: timestamp, usage: { input_tokens: 52180, cached_input_tokens: 24000, output_tokens: 8400, reasoning_output_tokens: 3000, total_tokens: 60580 }, phase: null, active_run_id: rid, last_run_id: rid, status: RunStatus.running, error: null, final_message: null,
    configuration: { agent: { profile: 'default', model: 'example-model', instructions: 'Work on the requested task.' }, sandbox: { template: 'codex', env_names: [], env_from: [], services: [] }, hooks: { timeout_seconds: 60 }, limits: { max_session_tokens: 100000000, run_timeout_seconds: 3600 } },
    sandbox: { id: 'sandbox-example', workspace: '/workspace/project', state: SandboxStateState.ready, last_known_state: null, error: null }, ...overrides }
}
export function run(overrides: Partial<Run> = {}): Run {
  return { id: rid, session_id: sid, number: 3, status: RunStatus.running, phase: null, usage: { input_tokens: 3200, cached_input_tokens: 1800, output_tokens: 1200, reasoning_output_tokens: 400, total_tokens: 4400 }, agent_status: null, agent_error: null, hooks: [], harness_env_names: null, env_names: [], env_from: [], services: [], input_fingerprint: null, cancel_requested_at: null, created_at: timestamp, execution_started_at: timestamp, deadline_at: null, error: null, final_message: null, finished_at: null, observation: null, stop_method: null, stop_reason: null, ...overrides }
}
export function message(overrides: Partial<Message> = {}): Message {
  return { id: '33333333-3333-4333-8333-333333333333', run_id: rid, session_id: sid, created_at: timestamp, role: MessageRole.assistant, text: 'I have checked the API contract and am updating the client types.', kind: null, external_key: null, metadata: null, error: null, delivery_status: null, registered_sequence: '2', position: { run_number: 3, item_index: 1 }, ...overrides }
}
export function history(): HistoryPage {
  return { event_cursor: '10', next_cursor: null, items: [
    { type: MessageItemType.message, sort_key: 'a', message: message({ id: 'user-message', role: MessageRole.user, text: 'Please check the pagination issue and add a regression test.', registered_sequence: '1', position: { run_number: 3, item_index: 0 } }) },
    { type: MessageItemType.message, sort_key: 'b', message: message() },
    { type: ToolItemType.tool_call, sort_key: 'c', tool_call: { id: 'tool-1', session_id: sid, run_id: rid, created_at: timestamp, name: 'exec_command', input: { command: 'npm test' }, result: { type: TextResultType.text, text: 'All 24 tests passed.', original_bytes: 20, exit_code: 0 }, status: ToolCallStatus.completed, position: { run_number: 3, item_index: 2 }, registered_sequence: '3', output_completeness: ToolCallOutput_completeness.complete, truncation_reason: null } },
  ] }
}
// Quota times are relative to the real clock so countdowns and freshness render as in production.
export function limits(): AccountLimits {
  const observed = new Date(Date.now() - 3 * 60_000).toISOString()
  const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString()
  return { as_of: observed, stale_after_seconds: 300, items: [{ account_id: 'team-main', profiles: ['default', 'deep'], state: AccountLimitItemState.fresh, reset_credits_available: 2, observed_at: observed, last_attempt_at: observed, error_code: null, buckets: [{ limit_id: 'codex', limit_name: 'Codex', plan_type: 'Team', rate_limit_reached_type: null, primary: { used_percent: 34, remaining_percent: 66, window_minutes: 300, resets_at: inMinutes(130) }, secondary: { used_percent: 62, remaining_percent: 38, window_minutes: 10080, resets_at: inMinutes(5 * 1440 + 9 * 60 + 20) } }] }] }
}
export const templateId = '33333333-3333-4333-8333-333333333333'
export function template(overrides: Partial<Template> = {}): Template {
  const base = { id: templateId, template_name: 'orpheus-codex', harnesses: [TemplateHarnesses.codex], tag: null, description: 'Corporate Codex environment', active: true, ...overrides }
  return { ...base, name: base.tag ? `${base.template_name}:${base.tag}` : base.template_name, ...overrides }
}

export function llmAccount(overrides: Partial<LlmAccount> = {}): LlmAccount {
  return { id: sid, name: 'Team account', harness: LLMAccountHarness.codex, provider: 'openai', auth_mode: LLMAccountAuth_mode.account, active: true, credential_store: 'main', profiles: ['default', 'deep'], ...overrides }
}
export function modelProfile(overrides: Partial<Profile> = {}): Profile {
  return { id: rid, name: 'default', description: 'Research', harness: ProfileHarness.codex, model: 'gpt-test', instructions: '', codex: {}, account_id: sid, account_name: 'Team account', account_active: true, active: true, available: true, ...overrides }
}
