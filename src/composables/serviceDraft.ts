import {
  CreateServiceDelivery as Delivery, CreateServiceEnvironmentOneOf1From as Source,
  ServiceBrokerAuth as Auth, ServiceDetailsEnvironmentOneOf1From as StoredSource,
  UpdateServiceDelivery, UpdateServiceEnvironmentOneOf1From as PatchSource,
  type ServiceDetails, type CreateService, type UpdateService,
} from '../api/generated'

export const hasBreaks = (value: string) => /[\r\n]/.test(value)
const toLF = (value: string) => value.replace(/\r\n?/g, '\n')
/** Only a value that mixes line endings changes them when its text is edited. */
export const mixedEndings = (value: string) => new Set(value.match(/\r\n?|\n/g)).size > 1
export function assignment(name = '', source: keyof typeof Source | 'literal' = 'endpoint', value = '') {
  return { name, source, value, original: value, multiline: hasBreaks(value) }
}
export function credential(field: string, name = '') {
  return { field, name, replacing: false, value: '' }
}
// Reserve saved names even after a row is removed. Reusing one would bind a new row to its secret.
export function nextCredential(rows: ReturnType<typeof credential>[], record?: ServiceDetails) {
  const used = new Set([...Object.keys(record?.credentials ?? {}), ...rows.map(row => row.field)])
  let field = 'key'
  for (let n = 2; used.has(field); n++) field = 'key_' + n
  return credential(field)
}
export function draft(record?: ServiceDetails) {
  return {
    code: record?.code ?? '', name: record?.name ?? '', description: record?.description ?? '',
    endpoint: record?.endpoint ?? '', delivery: record ? Delivery[record.delivery] : Delivery.broker,
    auth: record?.broker?.auth ?? Auth.bearer, header: record?.broker?.header ?? '',
    environment: record ? Object.entries(record.environment).map(([name, value]) =>
      typeof value === 'string' ? assignment(name, 'literal', value)
        : assignment(name, value.from === StoredSource.endpoint ? 'endpoint' : 'endpoint_host')) : [assignment()],
    credentials: record?.broker?.auth === Auth.basic
      ? ['username', 'password'].map(field => credential(field, record.credentials[field]))
      : Object.entries(record?.credentials ?? {}).map(([field, name]) => credential(field, name)),
  }
}
export type ServiceDraft = ReturnType<typeof draft>

function assignments<T>(form: ServiceDraft, sources: Record<keyof typeof Source, T>) {
  return Object.fromEntries(form.environment.map(({ name, source, value, original }) => {
    if (source !== 'literal') return [name, { from: sources[source] }] as const
    // Browsers normalize textarea edits to LF. Text that ends up the same keeps its stored bytes.
    const ending = original.match(/\r\n?|\n/)?.[0] ?? '\n'
    return [name, toLF(value) === toLF(original) ? original : value.replace(/\r\n?|\n/g, ending)] as const
  }))
}
export function saved(record: ServiceDetails | undefined, field: string) {
  return !!record && Object.hasOwn(record.credentials, field)
}
export function serviceBody(form: ServiceDraft, record?: ServiceDetails): CreateService {
  const broker = form.delivery === Delivery.direct ? null : form.auth === Auth.header
    ? { auth: form.auth, header: form.header } : { auth: form.auth }
  const changes = form.credentials.filter(row => row.replacing || !saved(record, row.field))
  return {
    code: form.code, name: form.name, description: form.description, endpoint: form.endpoint,
    delivery: form.delivery, broker, environment: assignments(form, Source),
    credentials: Object.fromEntries(form.credentials.map(row => [row.field, row.name])),
    ...(changes.length && { secrets: Object.fromEntries(changes.map(row => [row.field, row.value])) }),
  }
}
export function servicePatch(form: ServiceDraft, record: ServiceDetails): UpdateService {
  const next = serviceBody(form, record)
  const patch: UpdateService = {}
  if (next.name !== record.name) patch.name = next.name
  if (next.description !== record.description) patch.description = next.description
  if (next.endpoint !== record.endpoint) patch.endpoint = next.endpoint
  const delivery = UpdateServiceDelivery[form.delivery]
  if (delivery !== UpdateServiceDelivery[record.delivery]) patch.delivery = delivery
  if (patch.delivery || next.broker?.auth !== record.broker?.auth || next.broker?.header !== record.broker?.header) patch.broker = next.broker
  if (JSON.stringify(next.environment) !== JSON.stringify(record.environment)) patch.environment = assignments(form, PatchSource)
  if (form.credentials.length !== Object.keys(record.credentials).length || form.credentials.some(row => record.credentials[row.field] !== row.name)) patch.credentials = next.credentials
  if (next.secrets) patch.secrets = next.secrets
  return patch
}

const CODE = /^[a-z][a-z0-9_-]{0,63}$/
function validEndpoint(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && !/[?#]/.test(value)
  } catch { return false }
}
/** Every problem the browser can name before the server is asked. */
export function validateService(form: ServiceDraft, record?: ServiceDetails) {
  const errors = validateRows(form, record)
  if (!form.name.trim()) errors.add('name')
  if (!form.description.trim()) errors.add('description')
  if (!record && !CODE.test(form.code)) errors.add('code')
  if (!validEndpoint(form.endpoint)) errors.add('endpoint')
  if (form.delivery === Delivery.broker && form.auth === Auth.header && !form.header.trim()) errors.add('broker')
  return errors
}

export function validateRows(form: ServiceDraft, record?: ServiceDetails) {
  const errors = new Set<string>()
  const names = new Set<string>()
  const fields = new Set<string>()
  form.environment.forEach(({ name }, i) => {
    if (!name || names.has(name)) errors.add('environment.' + i)
    names.add(name)
  })
  form.credentials.forEach(({ field, name, value, replacing }, i) => {
    if (!field.trim() || fields.has(field) || !name || names.has(name)) errors.add('credentials.' + i)
    if (!value && (replacing || !saved(record, field))) errors.add('secrets.' + i)
    names.add(name)
    fields.add(field)
  })
  if (form.delivery === Delivery.broker) {
    if (form.auth !== Auth.basic && fields.size !== 1) errors.add('credentials')
    if (!form.environment.some(row => row.source !== 'literal')) errors.add('environment')
  }
  return errors
}
