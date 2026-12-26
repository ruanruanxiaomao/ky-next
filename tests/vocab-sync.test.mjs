import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js') &&
      context.parentURL?.startsWith('file:')
    ) {
      const candidate = new URL(`${specifier}.ts`, context.parentURL)
      if (existsSync(fileURLToPath(candidate))) {
        return { url: candidate.href, shortCircuit: true }
      }
    }
    return nextResolve(specifier, context)
  }
})

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear()
}
globalThis.window = {
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id),
  KYNative: { getVcToken: () => 'test-token' }
}

const requests = []
let dictOnServer = false
const rpcResponse = (id, result) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    headers: { 'Content-Type': 'application/json' }
  })

globalThis.fetch = async (_url, init) => {
  const body = JSON.parse(init.body)
  requests.push(body)
  if (body.method === 'initialize') {
    return rpcResponse(body.id, { serverInfo: { name: 'vc-assistant' } })
  }
  if (body.method === 'notifications/initialized') {
    return new Response('', { status: 202 })
  }
  if (body.method === 'tools/list') {
    return rpcResponse(body.id, { tools: [] })
  }
  if (body.method === 'tools/call' && body.params.name === 'ky_sync_vocab') {
    const args = body.params.arguments
    const hasDict = typeof args.dictJson === 'string' && args.dictJson.length > 0
    if (hasDict) dictOnServer = true
    const state = JSON.parse(args.stateJson)
    const payload = {
      ok: true,
      needDict: !dictOnServer,
      dictVersion: dictOnServer ? args.dictVersion : '',
      trackedCount: Object.keys(state.srs).length
    }
    return rpcResponse(body.id, { content: [{ type: 'text', text: JSON.stringify(payload) }] })
  }
  throw new Error(`unexpected RPC ${body.method}`)
}

storage.set(
  'kynext_vocab_srs_v1',
  JSON.stringify({
    adapt: { s: 1, r: 0, i: 1, e: 2.5, due: '2026-01-01', lapses: 0, last: null, g: 0 }
  })
)
storage.set('kynext_vocab_fav_v1', JSON.stringify({ adapt: 1 }))

const { loadVocabSyncInfo, mcpSyncVocab } = await import('../src/core/mcp.ts')

test('mcpSyncVocab negotiates dict once then pushes state-only incrementally', async () => {
  const first = await mcpSyncVocab()
  const firstCalls = requests.filter(
    (item) => item.method === 'tools/call' && item.params.name === 'ky_sync_vocab'
  )
  assert.equal(firstCalls.length, 2)
  assert.equal('dictJson' in firstCalls[0].params.arguments, false)
  assert.equal(typeof firstCalls[0].params.arguments.stateJson, 'string')
  const dict = JSON.parse(firstCalls[1].params.arguments.dictJson)
  assert.equal(dict.words.length, 5530)
  assert.ok(Object.keys(dict.inflections).length > 5000)
  assert.ok(dict.stopwords.length >= 250 && dict.stopwords.length <= 280)
  assert.ok(dict.simGroups.length > 0)
  assert.ok(dict.synGroups.length > 0)
  const state = JSON.parse(firstCalls[1].params.arguments.stateJson)
  assert.equal(typeof state.syncedAt, 'string')
  assert.deepEqual(state.srs.adapt, { s: 1, due: '2026-01-01', lapses: 0 })
  assert.deepEqual(state.fav, ['adapt'])
  assert.equal(first.sentDict, true)
  assert.equal(first.trackedCount, 1)
  assert.equal(loadVocabSyncInfo()?.dictVersion, first.dictVersion)
  assert.ok(first.dictVersion.startsWith('ky-vocab-v2-5530-'))

  requests.length = 0
  const second = await mcpSyncVocab()
  const secondCalls = requests.filter(
    (item) => item.method === 'tools/call' && item.params.name === 'ky_sync_vocab'
  )
  assert.equal(secondCalls.length, 1)
  assert.equal('dictJson' in secondCalls[0].params.arguments, false)
  assert.equal(second.sentDict, false)
  assert.equal(second.trackedCount, 1)
})
