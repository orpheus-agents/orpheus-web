import { expect, it } from 'vitest'
import {
  CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, ServiceDetailsDelivery,
  ServiceDetailsEnvironmentOneOf1From as From, type ServiceDetails,
} from '../api/generated'
import { sid, timestamp } from '../test/fixtures'
import { assignment, credential, draft, nextCredential, serviceBody, servicePatch, validateRows, validateService, mixedEndings } from './serviceDraft'

const service: ServiceDetails = {
  id: sid, created_at: timestamp, updated_at: timestamp, name: 'Reports', description: 'Reports', code: 'reports',
  endpoint: 'https://reports.example/v1', delivery: ServiceDetailsDelivery.direct, broker: null,
  environment: { URL: { from: From.endpoint }, HOST: { from: From.endpoint_host }, REGION: 'eu' },
  credentials: { key: 'TOKEN' }, env_names: ['HOST', 'REGION', 'TOKEN', 'URL'],
}
it('preserves endpoint, host and literal settings while rotating one credential', () => {
  const form = draft(service)
  expect(servicePatch(form, service)).toEqual({})
  form.credentials[0].name = 'NEW_TOKEN'
  expect(servicePatch(form, service)).toEqual({ credentials: { key: 'NEW_TOKEN' } })
  form.credentials[0].replacing = true
  form.credentials[0].value = 'test'
  form.endpoint = 'https://other.example'
  form.delivery = Delivery.broker
  form.auth = Auth.header
  form.header = 'X-Api-Key'
  expect(servicePatch(form, service)).toEqual({
    delivery: Delivery.broker, broker: { auth: Auth.header, header: 'X-Api-Key' },
    endpoint: form.endpoint, credentials: { key: 'NEW_TOKEN' }, secrets: { key: 'test' },
  })
  form.credentials[0].replacing = false
  expect(servicePatch(form, service)).not.toHaveProperty('secrets')
})
it('sends only current fields, excludes a hidden header and treats literal strings literally', () => {
  const form = draft(service)
  form.delivery = Delivery.broker
  form.auth = Auth.bearer
  form.header = 'Hidden'
  form.environment.pop()
  form.environment.push(assignment('REGION', 'literal', 'endpoint'))
  expect(servicePatch(form, service)).toEqual({
    delivery: Delivery.broker, broker: { auth: Auth.bearer },
    environment: { ...service.environment, REGION: 'endpoint' },
  })
  form.delivery = Delivery.direct
  form.credentials = []
  expect(serviceBody(form)).toMatchObject({ credentials: {}, broker: null })
  expect(serviceBody(form)).not.toHaveProperty('secrets')
})
it('rejects duplicate assignments and requires a secret for new roles', () => {
  const form = draft(service)
  form.environment.push(assignment('URL'))
  form.credentials.push(credential('key', 'TOKEN'), credential('new', 'HOST'))
  expect(validateRows(form, service)).toEqual(new Set(['environment.3', 'credentials.1', 'credentials.2', 'secrets.2']))
  form.delivery = Delivery.broker
  form.environment = [assignment('NOTE', 'literal', '')]
  form.credentials = []
  expect(validateRows(form, service)).toEqual(new Set(['environment', 'credentials']))
})
it('offers the broker for a new service and keeps the stored delivery of a saved one', () => {
  expect(draft()).toMatchObject({ delivery: Delivery.broker, auth: Auth.bearer })
  expect(draft(service).delivery).toBe(Delivery.direct)
  expect(draft({ ...service, delivery: ServiceDetailsDelivery.broker, broker: { auth: Auth.header, header: 'X-Key' } }))
    .toMatchObject({ delivery: Delivery.broker, auth: Auth.header, header: 'X-Key' })
})
it('names missing and malformed fields before asking the server', () => {
  const form = draft()
  form.environment[0].name = 'URL'
  expect(validateService(form)).toEqual(new Set(['name', 'description', 'code', 'endpoint', 'credentials']))
  form.delivery = Delivery.direct
  Object.assign(form, { name: 'Reports', description: 'Reports', code: 'reports-2', endpoint: 'https://reports.example/v1' })
  expect(validateService(form)).toEqual(new Set())
  for (const endpoint of ['ftp://a.test', 'https://user:pass@a.test', 'https://a.test?x=1', 'https://a.test/#top', 'a.test']) {
    expect(validateService({ ...form, endpoint }), endpoint).toEqual(new Set(['endpoint']))
  }
  expect(validateService({ ...form, code: 'Reports' })).toEqual(new Set(['code']))
  expect(validateService({ ...draft(service), delivery: Delivery.broker, auth: Auth.header, header: ' ' }, service)).toEqual(new Set(['broker']))
})
it.each([
  ['CRLF', 'a\r\n\r\n  b\r\n', 'a\n\n  b\nc', 'a\r\n\r\n  b\r\nc', false],
  ['LF', '\na\n', '\na\n\n', '\na\n\n', false],
  ['CR', 'a\rb', 'a\nc', 'a\rc', false],
  ['mixed', 'a\r\nb\nc', 'a\nb\nd', 'a\r\nb\r\nd', true],
])('keeps %s line endings of a multiline value through an edit and its undo', (_, stored, typed, sent, mixed) => {
  const record = { ...service, environment: { TEXT: stored } }
  const form = draft(record)
  expect(form.environment[0].multiline).toBe(true)
  expect(mixedEndings(stored)).toBe(mixed)
  form.environment[0].value = typed
  expect(servicePatch(form, record)).toEqual({ environment: { TEXT: sent } })
  form.environment[0].value = stored.replace(/\r\n?/g, '\n')
  expect(servicePatch(form, record)).toEqual({})
})

it('allocates stable credential keys independently of ENV names and reserves removed saved fields', () => {
  const form = draft(service)
  form.credentials[0].name = 'NEW_TOKEN'
  form.credentials.push(nextCredential(form.credentials, service))
  expect(form.credentials[1].field).toBe('key_2')
  form.credentials.shift()
  form.credentials.push(nextCredential(form.credentials, service))
  expect(form.credentials.map(row => row.field)).toEqual(['key_2', 'key_3'])
  expect(validateRows(form, service)).toContain('secrets.1')
  expect(nextCredential([]).field).toBe('key')
})
