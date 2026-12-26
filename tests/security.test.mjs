import { afterEach, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { renderMarkdown, safeUrl } from '../src/modules/markdown/render.ts'
import { connectorBase, vcAuthHeaders } from '../src/core/connector.ts'

function createLocalStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    clear: () => data.clear(),
  }
}

let originalLocalStorage
let originalWindow

beforeEach(() => {
  originalLocalStorage = globalThis.localStorage
  originalWindow = globalThis.window
  globalThis.localStorage = createLocalStorage()
})

afterEach(() => {
  if (originalLocalStorage === undefined) delete globalThis.localStorage
  else globalThis.localStorage = originalLocalStorage
  if (originalWindow === undefined) delete globalThis.window
  else globalThis.window = originalWindow
})

test('safeUrl blocks protocol-relative, javascript and other unsafe schemes', () => {
  assert.equal(safeUrl('//evil.example.com/track.png'), '')
  assert.equal(safeUrl('  //evil.example.com/x'), '')
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl('data:text/html;base64,PHNjcmlwdD4='), '')
  assert.equal(safeUrl(''), '')
})

test('safeUrl allows http(s), mailto and controlled relative paths', () => {
  assert.equal(safeUrl('https://example.com/a?b=1'), 'https://example.com/a?b=1')
  assert.equal(safeUrl('http://127.0.0.1:18344/a'), 'http://127.0.0.1:18344/a')
  assert.equal(safeUrl('mailto:student@example.com'), 'mailto:student@example.com')
  assert.equal(safeUrl('./a.png'), './a.png')
  assert.equal(safeUrl('../b/a.png'), '../b/a.png')
  assert.equal(safeUrl('#/md'), '#/md')
})

test('connectorBase defaults to loopback and rejects public or malformed endpoints', () => {
  assert.equal(connectorBase(), 'http://127.0.0.1:18343')

  globalThis.localStorage.setItem('kynext_connector_v1', 'http://localhost:19000/')
  assert.equal(connectorBase(), 'http://localhost:19000')

  globalThis.localStorage.setItem('kynext_connector_v1', 'https://evil.example.com')
  assert.throws(() => connectorBase(), /只允许本机回环地址/)

  globalThis.localStorage.setItem('kynext_connector_v1', 'not-a-valid-url')
  assert.throws(() => connectorBase(), /只允许本机回环地址/)
})

test('renderMarkdown escapes raw HTML and refuses unsafe link targets', () => {
  const html = renderMarkdown('<script>alert(1)</script><img src=x onerror=alert(1)>')
  assert.ok(html.includes('&lt;script&gt;'))
  assert.ok(!html.includes('<script'))
  assert.ok(!html.includes('<img'))

  const jsLink = renderMarkdown('[click](javascript:alert(1))')
  assert.ok(!jsLink.includes('href='))
  assert.ok(!jsLink.includes('<a '))

  const protoRelative = renderMarkdown('[evil](//evil.example.com/x)')
  assert.ok(!protoRelative.includes('href='))
})

test('vcAuthHeaders carries live bridge token when present and omits header otherwise', () => {
  globalThis.window = { KYNative: { getVcToken: () => 'token-abc' } }
  assert.deepEqual(vcAuthHeaders(), { Authorization: 'Bearer token-abc' })

  globalThis.window = { KYNative: { getVcToken: () => '' } }
  assert.deepEqual(vcAuthHeaders(), {})

  globalThis.window = {}
  assert.deepEqual(vcAuthHeaders(), {})
})
