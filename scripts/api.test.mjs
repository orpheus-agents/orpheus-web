import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { generate, localSnapshot, validateSnapshot } from './api.mjs'

test('snapshot reads the specified commit, not working-tree edits; checksum detects edits', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'orpheus-web-api-'))
  try {
    await mkdir(join(dir, 'api'))
    await writeFile(join(dir, 'api/openapi.yaml'), 'committed schema\n')
    const git = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: 'pipe' })
    git('init'); git('add', 'api/openapi.yaml')
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.test', 'commit', '-m', 'schema')
    await writeFile(join(dir, 'api/openapi.yaml'), 'dirty schema\n')
    const snapshot = localSnapshot(dir, 'HEAD')
    assert.equal(snapshot.bytes.toString(), 'committed schema\n')
    assert.match(snapshot.lock.commit, /^[a-f0-9]{40}$/)
    validateSnapshot(snapshot.lock, snapshot.bytes)
    assert.throws(() => validateSnapshot(snapshot.lock, Buffer.from('edited')), /checksum/)
    assert.throws(() => validateSnapshot({ ...snapshot.lock, commit: 'main' }, snapshot.bytes), /lock/)
  } finally { await rm(dir, { recursive: true }) }
})

test('generation preserves string precision and emits runtime enum constants', async () => {
  const spec = Buffer.from(JSON.stringify({
    openapi: '3.1.0', info: { title: 'Test', version: '1' }, paths: {},
    components: { schemas: { Counter: {
      type: 'object', required: ['total', 'state'],
      properties: { total: { type: 'string' }, state: { type: 'string', enum: ['fresh', 'stale'] } },
    } } },
  }))
  const generated = await generate(spec)
  assert.match(generated, /total: string/)
  assert.match(generated, /export enum CounterState/)
  assert.equal(await generate(spec), generated)
})

function generateSchemas(schemas) {
  return generate(Buffer.from(JSON.stringify({
    openapi: '3.1.0', info: { title: 'Test', version: '1' }, paths: {}, components: { schemas },
  })))
}

const state = { type: 'string', enum: ['pending', 'done'] }
const array = { type: 'array', items: state }
const object = { type: 'object', required: ['name'], properties: { name: { type: 'string' } } }
const Job = { type: 'object', properties: { state } }

for (const nullable of [false, true]) {
  test(`named arrays keep the schema and item enum (nullable=${nullable})`, async () => {
    const Choices = nullable ? { ...array, type: ['array', 'null'] } : array
    const generated = await generateSchemas({ Choices })
    assert.match(generated, nullable ? /Choices: Choices\[\] \| null;/ : /Choices: Choices\[\];/)
    assert.match(generated, /export enum Choices/)
    assert.doesNotMatch(generated, /export type Choices =/)
  })
}

test('generation reports unrelated enum and DTO name collisions', async () => {
  await assert.rejects(generateSchemas({ Job, JobState: object }), /type alias conflicts with enum: JobState/)
})

test('generation rejects a named array whose enum would merge with a property enum', async () => {
  const JobState = { type: 'array', items: { type: 'string', enum: ['queued', 'finished'] } }
  await assert.rejects(generateSchemas({ Job, JobState }), /Duplicate OpenAPI enum: JobState/)
})

test('different schema names must never overwrite the same root alias', async () => {
  for (const schemas of [{ JobState: array, 'job-state': object }, { 'job-state': object, JobState: array }]) {
    await assert.rejects(generateSchemas(schemas), /Ambiguous OpenAPI type JobState/)
  }
})

test('standalone enum names remain distinct from normalized object aliases', async () => {
  const generated = await generateSchemas({ Job_State: state, 'job-state': object })
  assert.match(generated, /export enum Job_State/)
  assert.match(generated, /export type JobState = components\['schemas'\]\['job-state'\]/)
})
