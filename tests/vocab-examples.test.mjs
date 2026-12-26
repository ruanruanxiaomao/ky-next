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
      !specifier.endsWith('.json') &&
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

const { getShardIndex, loadWordExample } = await import(
  '../src/modules/vocab/data/exampleLoader.ts'
)

test('example shard index and lazy loading degradation', async () => {
  assert.equal(getShardIndex('abandon'), 0)
  assert.equal(getShardIndex('future'), 1)
  assert.equal(getShardIndex('question'), 2)
  assert.equal(getShardIndex('study'), 3)
  const example = await loadWordExample('abandon')
  assert.ok(example?.en.length)
  assert.ok(example?.src.length)
  assert.equal(await loadWordExample('zzzznotaword'), null)
})
