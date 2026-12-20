import { expect, it } from 'vitest'
import {
  CreateServiceDelivery as Delivery, ServiceBrokerAuth as Auth, ServiceDetailsDelivery,
  ServiceDetailsEnvironmentOneOf1From as From, type ServiceDetails,
} from '../api/generated'
import { sid, timestamp } from '../test/fixtures'
import { assignment, credential, draft, serviceBody, servicePatch, validateRows } from './serviceDraft'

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
