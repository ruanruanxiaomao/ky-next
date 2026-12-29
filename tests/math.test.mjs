import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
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
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.json')) {
      const text = readFileSync(fileURLToPath(url), 'utf8')
      return { format: 'module', source: `export default ${text}`, shortCircuit: true }
    }
    return nextLoad(url, context)
  }
})

const store = new Map()
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear()
}
globalThis.window = {
  addEventListener() {},
  location: { hash: '' }
}

const { mergeQuestions } = await import('../src/modules/math/store.ts')
const { normalizeQuestion } = await import('../src/modules/math/model.ts')
const { addWrongQuestion, loadStore } = await import('../src/modules/wrongbook/store.ts')
const { parseHash } = await import('../src/app/router.ts')

function q(overrides = {}) {
  return normalizeQuestion({
    id: 'm-1',
    subject: 'calc',
    source: 'VC·极限专项',
    type: 'choice',
    stem: '求极限 $\\lim_{x\\to 0}\\frac{\\sin x}{x}$',
    options: ['$0$', '$1$', '$2$', '不存在'],
    answer: 'B',
    explainSteps: [{ h: '考点', md: '重要极限' }],
    ...overrides
  })
}

test('mergeQuestions returns firstId/batchSource and refreshes richer solutions in place', () => {
  const base = q()
  const richer = q({
    explainSteps: [
      { h: '考点', md: '两个重要极限' },
      { h: '易错点', md: '注意左右极限与定义域' }
    ],
    explanation: '更完整的解析'
  })
  const updated = mergeQuestions([base], [richer])
  assert.equal(updated.added, 0)
  assert.equal(updated.updated, 1)
  assert.equal(updated.firstId, 'm-1')
  assert.equal(updated.batchSource, 'VC·极限专项')
  assert.equal(updated.list[0].id, 'm-1')
  assert.equal(updated.list[0].explainSteps.length, 2)
  assert.equal(updated.list[0].explanation, '更完整的解析')

  const third = q({
    id: 'm-2',
    stem: '另一道题 $x+1=2$',
    source: 'VC·极限专项',
    explainSteps: [{ h: '考点', md: '方程' }]
  })
  const added = mergeQuestions([base], [third])
  assert.equal(added.added, 1)
  assert.equal(added.firstId, 'm-2')
  assert.equal(added.list[0].id, 'm-2')
  assert.equal(added.batchSource, 'VC·极限专项')

  const mixed = mergeQuestions([], [third, q({ id: 'm-3', stem: '第三题', source: '别的来源' })])
  assert.equal(mixed.batchSource, '')
})

test('addWrongQuestion writes math snapshot and deduplicates by question id', () => {
  store.clear()
  const question = q()
  const first = addWrongQuestion(question, { my: 'A. $0$' })
  assert.equal(first.ok, true)
  assert.equal(first.added, true)
  const second = addWrongQuestion(question, { my: 'C. $2$' })
  assert.equal(second.ok, true)
  assert.equal(second.added, false)
  const items = loadStore().items
  const keys = Object.keys(items)
  assert.equal(keys.length, 1)
  const item = items[keys[0]]
  assert.equal(item.sub, 'math')
  assert.equal(item.src.title, 'VC·极限专项')
  assert.equal(item.snap.answer, 'B')
  assert.equal(item.my, 'C. $2$')
  assert.match(item.snap.explain, /重要极限/)
})

test('parseHash keeps math route when batch/focus query is present', () => {
  assert.deepEqual(parseHash('#/math?batch=VC&focus=m-1'), { name: 'math' })
  assert.deepEqual(parseHash('#/math?focus=m-1'), { name: 'math' })
  assert.deepEqual(parseHash('#/vocab'), { name: 'vocab' })
})
