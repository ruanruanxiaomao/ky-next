import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

/* 源码沿用 Vite 的无扩展名导入；node --test 下补上 .ts 解析，避免新增测试依赖。 */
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

const { getVocabDetail, matchArticleVocab, matchTextVocab, matchesArticleVocabSurface } = await import(
  '../src/modules/vocab/matcher.ts'
)
const { resolveVocabWord } = await import('../src/modules/vocab/model.ts')

const sentence = (en) => ({ en, cn: '', vocab: [], syntax: [] })
const rec = (overrides = {}) => ({
  s: 1,
  r: 0,
  i: 1,
  e: 2.5,
  due: '2999-01-01',
  lapses: 0,
  last: null,
  g: 0,
  ...overrides
})
const emptyData = () => ({ srs: {}, revLog: {}, fav: {}, newLog: {} })

test('phrase longest match guards punctuation and marks isFirst across paragraphs', () => {
  const data = emptyData()
  const paragraphs = [
    [sentence('According to the study, according, to is not a phrase.')],
    [sentence('The study continues.')]
  ]
  const result = matchArticleVocab(paragraphs, data, 'smart')
  const first = result.sentences[0][0]
  const phraseSpans = first.filter((span) => span.lemma === 'according to')
  assert.equal(phraseSpans.length, 1)
  assert.equal(phraseSpans[0].surface, 'According to')
  const studySpans = [
    ...result.sentences[0][0],
    ...result.sentences[1][0]
  ].filter((span) => span.lemma === 'study')
  assert.equal(studySpans.length, 2)
  assert.deepEqual(studySpans.map((span) => span.isFirst), [true, false])
  assert.equal([...result.sentences[0][0]].some((span) => span.lemma === 'the'), false)
})

test('irregular inflections and independent KY entries resolve correctly', () => {
  const data = emptyData()
  const result = matchArticleVocab(
    [[sentence('He forbade analyses of criteria that undermined the study; meeting interesting.')]],
    data,
    'all'
  )
  const lemmas = result.sentences[0][0].map((span) => span.lemma)
  for (const lemma of ['forbid', 'analysis', 'criterion', 'undermine', 'study', 'meeting', 'interesting']) {
    assert.ok(lemmas.includes(lemma), `missing lemma ${lemma}`)
  }
  assert.equal(lemmas.includes('meet'), false)
  assert.equal(lemmas.includes('interest'), false)
})

test('stopwords stay hidden unless explicitly wrong or favorite', () => {
  const data = emptyData()
  const base = matchArticleVocab([[sentence('The people make a study.')]], data, 'all')
  assert.deepEqual(base.sentences[0][0].map((span) => span.lemma), ['study'])
  const override = emptyData()
  override.fav.the = 1
  const favResult = matchArticleVocab([[sentence('The study.')]], override, 'smart')
  const the = favResult.sentences[0][0].find((span) => span.lemma === 'the')
  assert.ok(the)
  assert.equal(the.tier, 'fav')
})

test('tiers, mode filtering and mastered hiding match SRS state', () => {
  const data = emptyData()
  data.srs.adapt = rec({ s: 1, due: '2020-01-01', lapses: 2 })
  data.srs.analysis = rec({ s: 1, due: '2020-01-01', lapses: 0 })
  data.srs.study = rec({ s: 1, due: '2999-01-01', lapses: 0 })
  data.srs.criterion = rec({ s: 2, due: '2999-01-01', lapses: 0 })
  data.fav.forbid = 1
  const text = 'adapt forbid analysis study criteria'
  const smart = matchTextVocab(text, data, 'smart')
  assert.deepEqual(
    smart.matches.map((item) => [item.lemma, item.tier]),
    [
      ['adapt', 'wrong'],
      ['forbid', 'fav'],
      ['analysis', 'due'],
      ['study', 'learning']
    ]
  )
  assert.equal(smart.matches.find((item) => item.lemma === 'adapt')?.sim?.words.length, 3)
  const all = matchTextVocab(text, data, 'all')
  assert.ok(all.matches.some((item) => item.lemma === 'criterion' && item.tier === 'mastered'))
  const weak = matchTextVocab(text, data, 'weak')
  assert.deepEqual(weak.matches.map((item) => item.lemma), ['adapt', 'forbid', 'analysis'])
  const detail = getVocabDetail('adapt', data)
  assert.equal(detail?.tier, 'wrong')
  assert.equal(detail?.lapses, 2)
  assert.ok(detail?.sim?.tip.includes('adapt'))
})

test('800-word article scan stays fast', () => {
  const data = emptyData()
  const text = Array.from({ length: 800 }, (_, i) =>
    i % 17 === 0 ? 'undermined' : i % 13 === 0 ? 'analyses' : i % 11 === 0 ? 'criterion' : 'the'
  ).join(' ')
  const start = performance.now()
  const result = matchTextVocab(text, data, 'smart')
  const elapsed = performance.now() - start
  assert.ok(result.matches.length >= 3)
  assert.ok(elapsed < 100, `800 词匹配耗时过高: ${elapsed.toFixed(1)}ms`)
  console.log(`800-word scan: ${elapsed.toFixed(2)}ms`)
})

test('D1: dual-role homographs resolve by 1-2 word context with altLemmas', () => {
  const data = emptyData()
  const first = matchTextVocab('Researchers found that the policy failed.', data, 'all').matches
  const found = first.find((m) => m.lemma === 'find')
  assert.equal(found?.matchKind, 'inflection')
  assert.ok(found?.surfaces.includes('found'))
  assert.ok(found?.altLemmas?.includes('found'))

  const second = matchTextVocab('They decided to found a new charity.', data, 'all').matches
  const own = second.find((m) => m.lemma === 'found')
  assert.equal(own?.matchKind, 'exact')
  assert.ok(own?.altLemmas?.includes('find'))

  const rose = matchTextVocab('I saw a rose on the ground.', data, 'all').matches
  assert.equal(rose.find((m) => m.lemma === 'see')?.surfaces[0], 'saw')
  assert.equal(rose.find((m) => m.lemma === 'rose')?.matchKind, 'exact')
  assert.equal(rose.find((m) => m.lemma === 'ground')?.matchKind, 'exact')

  const roseVerb = matchTextVocab('Prices rose sharply after he left.', data, 'all').matches
  assert.equal(roseVerb.find((m) => m.lemma === 'rise')?.surfaces[0], 'rose')
  assert.equal(roseVerb.find((m) => m.lemma === 'leave')?.surfaces[0], 'left')

  const leftNoun = matchTextVocab('Turn to the left side of the road.', data, 'all').matches
  assert.equal(leftNoun.find((m) => m.lemma === 'left')?.matchKind, 'exact')

  const felt = matchTextVocab('He felt a deep wound on his arm.', data, 'all').matches
  assert.equal(felt.find((m) => m.lemma === 'feel')?.surfaces[0], 'felt')
  assert.equal(felt.find((m) => m.lemma === 'wound')?.matchKind, 'exact')
})

test('D2: core irregular be inflections cover am/are/is/was/were/been/being', () => {
  const data = emptyData()
  data.fav.be = 1
  data.fav['X-ray'] = 1
  const lemmas = matchTextVocab('I am, you are, he is, they were, she was, been, being', data, 'all')
    .matches.map((m) => m.lemma)
  assert.deepEqual(lemmas, ['be'])
  assert.equal(getVocabDetail('X-ray', data)?.tier, 'fav')
})

test('D3: spelling variants and chained derivations with blocklist safety', () => {
  const data = emptyData()
  const matches = matchTextVocab(
    'labour laboured practice practiced practicing happiness happily seriously protections researchers investors economically physically worsened',
    data,
    'all'
  ).matches
  const byLemma = Object.fromEntries(matches.map((m) => [m.lemma, m]))
  assert.equal(byLemma.labor?.surfaces.join('/'), 'labour/laboured')
  assert.equal(byLemma.labor?.matchKind, 'variant')
  assert.equal(byLemma.practise?.surfaces.join('/'), 'practice/practiced/practicing')
  assert.equal(byLemma.practise?.matchKind, 'variant')
  for (const [lemma, surface] of [
    ['happy', 'happiness'], ['happy', 'happily'], ['serious', 'seriously'], ['protect', 'protections'],
    ['research', 'researchers'], ['invest', 'investors'], ['economic', 'economically'],
    ['physical', 'physically'], ['worse', 'worsened']
  ]) {
    assert.ok(byLemma[lemma]?.surfaces.includes(surface), `${surface} -> ${lemma}`)
    assert.equal(byLemma[lemma]?.matchKind, 'derived')
  }
  const blocked = matchTextVocab('hardly university department', data, 'all').matches
  assert.deepEqual(blocked.map((m) => m.lemma), ['hardly', 'university', 'department'])
})

test('D4: proper nouns never fall back to pet/park/bake', () => {
  const data = emptyData()
  const names = matchTextVocab('Peter Parker met Baker in London.', data, 'all').matches
  assert.deepEqual(names.map((m) => m.lemma), ['meet'])
  const start = matchTextVocab('Parker argued that pets need care.', data, 'all').matches
  assert.deepEqual(start.map((m) => m.lemma), ['argue', 'pet', 'need', 'care'])
})

test('D5: relation extra words are matchable and trackable with relatedTracked hints', () => {
  const data = emptyData()
  const rel = matchTextVocab('adept morale emigrants proscribed allusions emend', data, 'all').matches
  assert.equal(rel.length, 6)
  for (const word of ['adept', 'morale', 'emigrant', 'proscribe', 'allusion', 'emend']) {
    assert.ok(rel.some((m) => m.lemma.toLowerCase() === word), word)
  }
  assert.equal(resolveVocabWord('adept'), 'adept')
  const wrong = emptyData()
  wrong.srs.destroy = rec({ lapses: 2 })
  const damage = matchTextVocab('A damaged car.', wrong, 'weak').matches
  const hit = damage.find((m) => m.lemma === 'damage')
  assert.ok(hit?.relatedTracked?.some((r) => r.lemma === 'destroy' && r.tier === 'wrong' && r.kind === 'syn'))
})

test('D6 + D8: article vocab surface matching and case-sensitive SRS lookup', () => {
  assert.equal(matchesArticleVocabSurface('lobbies', 'lobby'), true)
  assert.equal(matchesArticleVocabSurface('inconclusive', 'inconclusive'), true)
  const data = emptyData()
  data.srs['X-ray'] = rec({ lapses: 1 })
  const detail = getVocabDetail('X-ray', data)
  assert.equal(detail?.tier, 'wrong')
  assert.equal(matchTextVocab('X-rays were found.', data, 'all').matches[0].tier, 'wrong')
})

test('D7: phrase internal inflection for noun_tail and verb_head', () => {
  const data = emptyData()
  const ice = matchTextVocab('The ice creams are cold.', data, 'all').matches
  assert.equal(ice.find((m) => m.lemma === 'ice cream')?.surfaces[0], 'ice creams')
  const account = matchTextVocab('These factors accounted for the decline.', data, 'all').matches
  assert.equal(account.find((m) => m.lemma === 'account for')?.surfaces[0], 'accounted for')
})

test('27 built-in articles regression: coverage and speed', () => {
  const articles = JSON.parse(readFileSync(new URL('../src/modules/reader/data/exam-articles.json', import.meta.url), 'utf8'))
  const data = emptyData()
  data.fav.be = 1
  const begin = performance.now()
  let foundToFind = 0
  let beForms = 0
  let misProper = 0
  let maxArticleMs = 0
  for (const article of articles) {
    const t0 = performance.now()
    const result = matchArticleVocab(article.paragraphs, data, 'all')
    maxArticleMs = Math.max(maxArticleMs, performance.now() - t0)
    for (const group of result.sentences) {
      for (const spans of group) {
        for (const span of spans) {
          if (span.surface.toLowerCase() === 'found' && span.lemma === 'find') foundToFind += 1
          if (span.lemma === 'be' && ['am', 'are'].includes(span.surface.toLowerCase())) beForms += 1
          if (['pet', 'park', 'bake'].includes(span.lemma) && /^(Peter|Parker|Baker)$/.test(span.surface)) misProper += 1
        }
      }
    }
  }
  const elapsed = performance.now() - begin
  assert.equal(foundToFind, 5)
  assert.equal(beForms, 93)
  assert.equal(misProper, 0)
  assert.ok(maxArticleMs < 15, `单篇匹配耗时过高: ${maxArticleMs.toFixed(1)}ms`)
  console.log(`27 articles scan: ${elapsed.toFixed(1)}ms, max single: ${maxArticleMs.toFixed(2)}ms`)
})

test('golden 10-sentence consistency with VC matchKyVocabText', () => {
  const data = emptyData()
  data.fav.be = 1
  const sentences = [
    'It is a well-known up-to-date so-called grown-up problem.',
    'The ice creams and living rooms were inspected.',
    'These factors accounted for the decline.',
    'Researchers found that the policy failed.',
    'They decided to found a new charity.',
    'Labour practice happiness seriously protections researchers.',
    'Adept morale and emigrants were proscribed.',
    'Peter Parker met Baker in London.',
    'I am, you are, he is, they were, she was, been, being.',
    'The X-rays were examined.'
  ]
  const expected = [
    [['be', 'inflection', 'fav', []], ['well-known', 'exact', 'new', []], ['up-to-date', 'exact', 'new', []], ['so-called', 'exact', 'new', []], ['grown-up', 'exact', 'new', []], ['problem', 'exact', 'new', []]],
    [['ice cream', 'phrase', 'new', []], ['living room', 'phrase', 'new', []], ['be', 'inflection', 'fav', []], ['inspect', 'inflection', 'new', []]],
    [['factor', 'inflection', 'new', []], ['account for', 'phrase', 'new', []], ['decline', 'exact', 'new', []]],
    [['research', 'derived', 'new', []], ['find', 'inflection', 'new', ['found']], ['policy', 'exact', 'new', []], ['fail', 'inflection', 'new', []]],
    [['decide', 'inflection', 'new', []], ['found', 'exact', 'new', ['find']], ['new', 'exact', 'new', []], ['charity', 'exact', 'new', []]],
    [['labor', 'variant', 'new', []], ['practise', 'variant', 'new', []], ['happy', 'derived', 'new', []], ['serious', 'derived', 'new', []], ['protect', 'derived', 'new', []], ['research', 'derived', 'new', []]],
    [['adept', 'relation', 'new', []], ['morale', 'relation', 'new', []], ['emigrant', 'inflection', 'new', []], ['be', 'inflection', 'fav', []], ['proscribe', 'inflection', 'new', []]],
    [['meet', 'inflection', 'new', []]],
    [['be', 'inflection', 'fav', ['being']]],
    [['X-ray', 'inflection', 'new', []], ['be', 'inflection', 'fav', []], ['examine', 'inflection', 'new', []]]
  ]
  for (let i = 0; i < sentences.length; i += 1) {
    const actual = matchTextVocab(sentences[i], data, 'all').matches
      .map((m) => [m.lemma, m.matchKind, m.tier, m.altLemmas ?? []])
      .sort((a, b) => a[0].localeCompare(b[0]))
    assert.deepEqual(actual, [...expected[i]].sort((a, b) => a[0].localeCompare(b[0])), sentences[i])
  }
})
