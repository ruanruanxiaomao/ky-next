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

const store = new Map()
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear()
}

const model = await import('../src/modules/vocab/model.ts')
const {
  batchMarkMastered, computeStats, exportVocab, loadVocabData, loadVocabPlan,
  markWordMastered, mergeImport, parseImport, planProgress, previewReviewIntervals,
  restoreWordSnapshot, saveVocabData, saveVocabPlan, todayQueue, unmarkWordMastered
} = model

const today = model.todayStr()

function reset() {
  store.clear()
}

test('deck filtering, smart order and SRS lemma migration', () => {
  reset()
  const { deckWords, DEFAULT_PLAN, migrateLemmaKeys, selectWords, todayQueue, WORD_MAP } = model
  assert.equal(deckWords('core').length, 3051)
  assert.equal(deckWords('beyond_ks3000').length, 2699)
  assert.equal(deckWords('all').length, 5532)
  const plan = { ...DEFAULT_PLAN, dailyNew: 5, dailyReview: 50 }
  const queue = todayQueue(loadVocabData(), today, plan)
  assert.equal(queue.length, 5)
  assert.equal(queue.some((w) => ['the', 'be', 'a', 'to', 'of', 'and'].includes(w)), false)
  const reranks = queue.map((w) => WORD_MAP.get(w)?.rerank ?? 0)
  assert.deepEqual(reranks, [...reranks].sort((a, b) => a - b))
  const coreNew = selectWords(loadVocabData(), 'new', '', today, plan)
  assert.ok(coreNew.length > 0 && coreNew.length <= 3051)
  assert.ok(coreNew.every((w) => (WORD_MAP.get(w)?.flags ?? 0) & 1))
  const data = loadVocabData()
  data.srs.oldword = { s: 1, r: 2, i: 4, e: 2.5, due: today, lapses: 1, last: today, g: 1 }
  data.srs.target = { s: 1, r: 5, i: 7, e: 2.5, due: today, lapses: 0, last: '2020-01-01', g: 4 }
  data.fav.oldword = 1
  data.newLog[today] = { oldword: 1 }
  assert.equal(migrateLemmaKeys(data, { oldword: 'target' }), true)
  assert.equal(data.srs.oldword, undefined)
  assert.equal(data.srs.target.r, 2)
  assert.equal(data.fav.target, 1)
  assert.equal(data.newLog[today].target, 1)
})

test('memoryCurve respects the active deck scope', () => {
  reset()
  const data = loadVocabData()
  data.srs.section = { s: 1, r: 2, i: 4, e: 2.5, due: today, lapses: 0, last: today, g: 0 }
  data.srs.technical = { s: 2, r: 5, i: 30, e: 2.6, due: '', lapses: 0, last: today, g: 2 }
  assert.equal(model.memoryCurve(data, 'core').reduce((sum, b) => sum + b.count, 0), 1)
  assert.equal(model.memoryCurve(data, 'all').reduce((sum, b) => sum + b.count, 0), 2)
})

test('selectWords due excludes mastered words and planProgress exposes reviewedToday', () => {
  reset()
  const data = loadVocabData()
  data.srs.adapt = { s: 1, r: 2, i: 4, e: 2.5, due: '2026-01-01', lapses: 0, last: today, g: 0 }
  data.srs.analysis = { s: 2, r: 5, i: 15, e: 2.6, due: '', lapses: 0, last: today, g: 2 }
  saveVocabData(data)
  const due = model.selectWords(loadVocabData(), 'due', '', today)
  assert.ok(due.includes('adapt'))
  assert.equal(due.includes('analysis'), false)
  const progress = planProgress(loadVocabData(), today, loadVocabPlan())
  assert.equal(progress.reviewedToday, 0)
})

test('mastered words clear due and never reappear in due stats or queue', () => {
  reset()
  const data = loadVocabData()
  data.srs.abandon = { s: 2, r: 5, i: 15, e: 2.6, due: '2026-01-01', lapses: 0, last: today, g: 2 }
  saveVocabData(data)
  const cleaned = loadVocabData()
  assert.equal(cleaned.srs.abandon.due, '')
  assert.equal(computeStats(cleaned, today).due, 0)
  assert.equal(todayQueue(cleaned, today).includes('abandon'), false)
  markWordMastered('study')
  assert.equal(loadVocabData().srs.study.due, '')
  assert.equal(computeStats(loadVocabData(), today).due, 0)
  assert.equal(unmarkWordMastered('study'), true)
  assert.equal(loadVocabData().srs.study.due, today)
  assert.ok(todayQueue(loadVocabData(), today).includes('study'))
})

test('batch master, snapshot undo and interval preview', () => {
  reset()
  const data = loadVocabData()
  data.srs.study = { s: 1, r: 2, i: 4, e: 2.5, due: today, lapses: 1, last: today, g: 0 }
  data.fav.study = 1
  saveVocabData(data)
  const prevRec = { ...loadVocabData().srs.study }
  assert.equal(batchMarkMastered(['study', 'adapt']), 2)
  assert.equal(loadVocabData().srs.study.due, '')
  restoreWordSnapshot('study', prevRec, true)
  assert.deepEqual(loadVocabData().srs.study, prevRec)
  assert.equal(loadVocabData().fav.study, 1)
  const preview = previewReviewIntervals(prevRec)
  assert.equal(preview['0'], '本轮重现')
  assert.equal(preview.K, '斩词 · 不再复习')
})

test('plan skips stopwords, deducts daily new quota and round-trips via export/import', () => {
  reset()
  const plan = { ...loadVocabPlan(), dailyNew: 5, dailyReview: 50, skipStopwords: true }
  assert.equal(saveVocabPlan(plan), true)
  const queue = todayQueue(loadVocabData(), today, plan)
  assert.equal(queue.length, 5)
  assert.equal(queue.some((word) => ['the', 'be', 'of', 'and'].includes(word)), false)
  const data = loadVocabData()
  data.newLog[today] = { [queue[0]]: 1 }
  assert.equal(planProgress(data, today, plan).learnedNewToday, 1)
  assert.equal(todayQueue(data, today, plan).length, 4)
  const json = exportVocab(data, plan)
  const parsed = parseImport(json)
  assert.deepEqual(parsed.plan, plan)
  reset()
  mergeImport(loadVocabData(), parsed)
  assert.deepEqual(loadVocabPlan(), plan)
})
