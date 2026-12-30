import { todayStr } from '../../core/date'
import { WORDS } from './data/words'
import { CEFR_LABELS, VOCAB_CATEGORIES } from './data/meta'
import { INFLECTION_TO_LEMMA, DUAL_ROLE_INFLECTIONS } from './data/inflections'
import { SPELLING_VARIANTS } from './data/variants'
import { DERIVATION_TO_LEMMA, DERIVATION_BLOCKLIST } from './data/derivations'
import { PHRASES, type PhraseEntry } from './data/phrases'
import { STOPWORDS } from './data/stopwords'
import { SIM_GROUPS, SYN_GROUPS } from './data/relations'
import type { SimGroup, SimWord, SynGroup, SynWord } from './data/relations'
import type { VocabData } from './model'
import type { Sentence } from '../reader/model'

export type VocabTier = 'wrong' | 'fav' | 'due' | 'learning' | 'new' | 'mastered' | 'article'
export type VocabFilterMode = 'article' | 'smart' | 'weak' | 'unmastered' | 'all' | 'off'

/** 命中路径类型：决定浮卡展示文案与高亮权重 */
export type MatchKind =
  | 'exact'
  | 'inflection'
  | 'variant'
  | 'derived'
  | 'phrase'
  | 'relation'
  | 'article'

export type RelatedTrackedHint = {
  lemma: string
  tier: 'wrong' | 'fav' | 'due'
  kind: 'sim' | 'syn'
}

export type ArticleVocab = { ipa?: string; pos?: string; cn?: string }

export type TextMatchSpan = {
  start: number
  end: number
  surface: string
  lemma: string
  tier: VocabTier
  matchKind: MatchKind
  isFirst: boolean
  altLemmas?: string[]
  relatedTracked?: RelatedTrackedHint[]
  articleVocab?: ArticleVocab
  /** 命中来自文章 sent.vocab（含与内置词库重合的 span） */
  fromArticle?: boolean
}

export type MatchedVocabSummary = {
  lemma: string
  surfaces: string[]
  cn: string
  freq: number
  tier: VocabTier
  matchKind: MatchKind
  lapses: number
  fav: boolean
  due: string
  count: number
  altLemmas?: string[]
  relatedTracked?: RelatedTrackedHint[]
  articleVocab?: ArticleVocab
  sim?: { words: SimWord[]; tip: string }
  syn?: { words: SynWord[]; diff: string; ex?: string }
}

export type VocabStats = {
  total: number
  wrong: number
  fav: number
  due: number
  learning: number
  new: number
  mastered: number
  article: number
}

export type VocabDetail = {
  lemma: string
  cn: string
  freq: number
  ipa?: string
  flags?: number
  cefr?: string
  category?: string
  pos?: string
  tier: VocabTier
  lapses: number
  fav: boolean
  due: string
  inVocab: boolean
  altLemmas?: string[]
  articleVocab?: ArticleVocab
  sim?: { words: SimWord[]; tip: string }
  syn?: { words: SynWord[]; diff: string; ex?: string }
}

export type ArticleVocabMatch = {
  /** sentences[段落下标][句子下标] = 该句命中 span 列表 */
  sentences: TextMatchSpan[][][]
  stats: VocabStats
}

type WordInfo = {
  word: string
  cn: string
  freq: number
  ipa?: string
  pos?: string
  flags?: number
  cefr?: string
  category?: string
}
type PhraseInfo = { words: string[]; cn: string; type: PhraseEntry[2] }
type Resolved = { lemma: string; matchKind: MatchKind; altLemmas?: string[] }

type Lexicon = {
  wordMap: Map<string, WordInfo>
  relationWordMap: Map<string, WordInfo>
  phraseMap: Map<string, WordInfo>
  phraseByFirst: Map<string, PhraseInfo[]>
  simIndex: Map<string, number>
  synIndex: Map<string, number>
}

type Token = {
  raw: string
  lower: string
  start: number
  end: number
  isTitleCase: boolean
  isSentenceStart: boolean
}

type MatchContext = {
  lexicon: Lexicon
  srs: VocabData['srs']
  fav: VocabData['fav']
  today: string
}

let lexiconCache: Lexicon | null = null
const SEGMENTER = new Intl.Segmenter('en', { granularity: 'word' })
const POSSESSIVE = /^(.+)['’]s$/i
const SENTENCE_END = /[.!?。！？\n]|[”"’']\s*[.!?。！？\n]/

const DET_OR_ADJ = new Set([
  'a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their',
  'one', 'two', 'some', 'any', 'every', 'each', 'no', 'red', 'white', 'wild', 'fresh', 'deep', 'open',
  'solid', 'common', 'middle', 'higher', 'moral', 'hand', 'chain', 'power', 'electric', 'wool'
])
const AUX_OR_MODAL = new Set([
  'to', 'will', 'would', 'can', 'could', 'shall', 'should', 'may', 'might', 'must', 'do', 'does', 'did'
])
const PERFECT_OR_PASSIVE = new Set([
  'be', 'am', 'is', 'are', 'was', 'were', 'been', 'being', 'have', 'has', 'had', 'get', 'got', 'gotten'
])
const LEFT_NOUN_RIGHT = new Set([
  'side', 'hand', 'wing', 'turn', 'corner', 'foot', 'eye', 'arm', 'ear', 'lane', 'margin', 'column', 'bank'
])

function buildRelationIndex<T extends SimGroup | SynGroup>(
  groups: T[],
  wordsOf: (group: T) => Array<{ w: string }>
): Map<string, number> {
  const index = new Map<string, number>()
  groups.forEach((group, gi) => {
    for (const item of wordsOf(group)) {
      const key = item.w.toLowerCase()
      if (!index.has(key)) index.set(key, gi)
    }
  })
  return index
}

function buildLexicon(): Lexicon {
  const wordMap = new Map<string, WordInfo>()
  for (const [word, cn, freq, ipa, flags, , cefr, catId] of WORDS) {
    const key = word.toLowerCase()
    if (!wordMap.has(key)) {
      wordMap.set(key, {
        word,
        cn,
        freq,
        ipa,
        flags,
        cefr: CEFR_LABELS[cefr] || '',
        category: VOCAB_CATEGORIES[catId] || ''
      })
    }
  }
  const relationWordMap = new Map<string, WordInfo>()
  for (const group of SIM_GROUPS) {
    for (const item of group.g) {
      const key = item.w.toLowerCase()
      if (!wordMap.has(key) && !relationWordMap.has(key)) {
        relationWordMap.set(key, { word: item.w, cn: item.cn, freq: 0, ipa: item.ipa, pos: item.pos })
      }
    }
  }
  for (const group of SYN_GROUPS) {
    for (const item of group.s) {
      const key = item.w.toLowerCase()
      if (!wordMap.has(key) && !relationWordMap.has(key)) {
        relationWordMap.set(key, { word: item.w, cn: item.cn, freq: 0, pos: item.pos })
      }
    }
  }
  const phraseByFirst = new Map<string, PhraseInfo[]>()
  const phraseMap = new Map<string, WordInfo>()
  for (const [phrase, cn, type] of PHRASES) {
    const key = phrase.toLowerCase()
    if (phraseMap.has(key)) continue
    phraseMap.set(key, { word: phrase, cn, freq: 0 })
    const parts = key.split(/\s+/)
    const bucket = phraseByFirst.get(parts[0]) ?? []
    bucket.push({ words: parts, cn, type })
    phraseByFirst.set(parts[0], bucket)
  }
  for (const bucket of phraseByFirst.values()) {
    bucket.sort((a, b) => b.words.length - a.words.length || b.words.join(' ').length - a.words.join(' ').length)
  }
  return {
    wordMap,
    relationWordMap,
    phraseMap,
    phraseByFirst,
    simIndex: buildRelationIndex(SIM_GROUPS, (group) => group.g),
    synIndex: buildRelationIndex(SYN_GROUPS, (group) => group.s),
  }
}

function getLexicon(): Lexicon {
  if (!lexiconCache) lexiconCache = buildLexicon()
  return lexiconCache
}

/** 文章自带 sent.vocab 定位用：解析表面词是否可归并到该词条的常见变形。 */
export function matchesArticleVocabSurface(surface: string, entryWord: string): boolean {
  const lower = surface.toLowerCase()
  const target = entryWord.toLowerCase()
  if (lower === target) return true
  const lex = getLexicon()
  const resolved = resolveSurface(lex, surface, false)
  return resolved?.lemma.toLowerCase() === target
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  let lastEnd = 0
  let sentenceStart = true
  for (const segment of SEGMENTER.segment(text)) {
    if (!segment.isWordLike) {
      if (SENTENCE_END.test(text.slice(lastEnd, segment.index))) sentenceStart = true
      lastEnd = segment.index + segment.segment.length
      continue
    }
    const raw = segment.segment
    const gap = text.slice(lastEnd, segment.index)
    if (SENTENCE_END.test(gap)) sentenceStart = true
    tokens.push({
      raw,
      lower: raw.toLowerCase(),
      start: segment.index,
      end: segment.index + raw.length,
      isTitleCase: /^[A-Z][a-z]+$/.test(raw),
      isSentenceStart: sentenceStart,
    })
    sentenceStart = false
    lastEnd = segment.index + raw.length
  }
  return tokens
}

/** 纯屈折规则兜底：彻底移除盲目 -er 剥离。 */
function inflectionCandidates(lower: string): string[] {
  const out: string[] = []
  const add = (value: string) => {
    if (value.length >= 3 && value !== lower && !out.includes(value)) out.push(value)
  }
  if (lower.endsWith('ies') || lower.endsWith('ied')) add(`${lower.slice(0, -3)}y`)
  if (lower.endsWith('es')) {
    add(lower.slice(0, -2))
    add(lower.slice(0, -1))
  } else if (lower.endsWith('s') && !lower.endsWith('ss')) {
    add(lower.slice(0, -1))
  }
  if (lower.endsWith('ied')) add(`${lower.slice(0, -3)}y`)
  for (const suffix of ['ed', 'ing', 'est']) {
    if (!lower.endsWith(suffix)) continue
    const base = lower.slice(0, -suffix.length)
    add(base)
    add(`${base}e`)
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) add(base.slice(0, -1))
  }
  return out
}

/** 一次屈折剥离后用于链式查表（变体/派生/关系词）。 */
function stripOneInflection(lower: string): string[] {
  const out: string[] = []
  const add = (v: string) => {
    if (v.length >= 3 && v !== lower && !out.includes(v)) out.push(v)
  }
  if (lower.endsWith('ies') || lower.endsWith('ied')) add(`${lower.slice(0, -3)}y`)
  if (lower.endsWith('es')) {
    add(lower.slice(0, -2))
    add(lower.slice(0, -1))
  } else if (lower.endsWith('s') && !lower.endsWith('ss')) {
    add(lower.slice(0, -1))
  }
  if (lower.endsWith('ed')) {
    const base = lower.slice(0, -2)
    add(base)
    add(`${base}e`)
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) add(base.slice(0, -1))
  } else if (lower.endsWith('ing')) {
    const base = lower.slice(0, -3)
    add(base)
    add(`${base}e`)
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) add(base.slice(0, -1))
  }
  return out
}

/** 规则级双向拼写兜底，仅在静态表未命中时尝试。 */
function variantRuleCandidates(lower: string): string[] {
  const out: string[] = []
  const add = (v: string) => {
    if (v.length >= 3 && v !== lower && !out.includes(v)) out.push(v)
  }
  if (lower.endsWith('our') && lower.length >= 5) add(`${lower.slice(0, -3)}or`)
  else if (lower.endsWith('or') && lower.length >= 6) add(`${lower.slice(0, -2)}our`)
  if (lower.endsWith('ise')) add(`${lower.slice(0, -3)}ize`)
  else if (lower.endsWith('ize')) add(`${lower.slice(0, -3)}ise`)
  if (lower.endsWith('isation')) add(`${lower.slice(0, -7)}ization`)
  else if (lower.endsWith('ization')) add(`${lower.slice(0, -7)}isation`)
  if (lower.endsWith('re') && lower.length >= 5) add(`${lower.slice(0, -2)}er`)
  if (lower.endsWith('ence') && lower.length >= 6) add(`${lower.slice(0, -4)}ense`)
  else if (lower.endsWith('ense') && lower.length >= 6) add(`${lower.slice(0, -4)}ence`)
  for (const suf of ['lled', 'lling', 'ller']) {
    if (lower.endsWith(suf)) add(`${lower.slice(0, -suf.length)}${suf.slice(1)}`)
  }
  for (const suf of ['led', 'ling', 'ler']) {
    if (lower.endsWith(suf) && lower.length >= 6) add(`${lower.slice(0, -suf.length)}l${suf}`)
  }
  return out
}

/** 轻量安全派生兜底（仅透明后缀、词根长度 ≥ 4、黑名单剔除）。 */
function safeDerivationCandidates(lower: string): string[] {
  if (DERIVATION_BLOCKLIST.has(lower)) return []
  const out: string[] = []
  const add = (v: string) => {
    if (v.length >= 5 && v !== lower && !out.includes(v)) out.push(v)
  }
  for (const suf of ['ically', 'ily', 'ly', 'iness', 'ness', 'ful', 'less']) {
    if (!lower.endsWith(suf)) continue
    let base = lower.slice(0, -suf.length)
    if (suf === 'ily' || suf === 'iness') base += 'y'
    if (base.length >= 4 && !DERIVATION_BLOCKLIST.has(base)) add(base)
  }
  return out
}

function disambiguateDualRole(
  lower: string,
  lexicon: Lexicon,
  context: MatchContext | null,
  tokens: Token[] | null = null,
  index = -1
): { primary: string; alts: string[] } | null {
  const alts = DUAL_ROLE_INFLECTIONS[lower]
  if (!alts) return null
  const prev = tokens && index > 0 ? tokens[index - 1].lower : ''
  const prev2 = tokens && index > 1 ? tokens[index - 2].lower : ''
  const next = tokens && index >= 0 && index + 1 < tokens.length ? tokens[index + 1].lower : ''
  const tracked = (word: string): boolean => {
    if (!context) return false
    const key = word.toLowerCase()
    const rec = context.srs[key]
    return Boolean(context.fav[key] || (rec && (rec.lapses > 0 || rec.due <= context.today)))
  }
  let inflection = ''
  switch (lower) {
    case 'found':
      inflection = AUX_OR_MODAL.has(prev) ? '' : 'find'
      break
    case 'saw':
      inflection = DET_OR_ADJ.has(prev) ? '' : 'see'
      break
    case 'rose':
      inflection = DET_OR_ADJ.has(prev) ? '' : 'rise'
      break
    case 'left': {
      const detLeft = ['the', 'my', 'his', 'her', 'your', 'its', 'to', 'on'].includes(prev)
      const nounFollows = LEFT_NOUN_RIGHT.has(next)
      const onToThe = (prev2 === 'on' || prev2 === 'to') && prev === 'the'
      inflection = detLeft && (onToThe || nounFollows) ? '' : 'leave'
      break
    }
    case 'felt':
      inflection = ['a', 'the', 'wool', 'green', 'thick'].includes(prev) && !next.endsWith('ly') ? '' : 'feel'
      break
    case 'fell':
      inflection = AUX_OR_MODAL.has(prev) ? '' : 'fall'
      break
    case 'bore':
      inflection = DET_OR_ADJ.has(prev) || AUX_OR_MODAL.has(prev) ? '' : 'bear'
      break
    case 'ground':
      inflection = PERFECT_OR_PASSIVE.has(prev) || ['freshly', 'finely', 'coarsely'].includes(prev) ? 'grind' : ''
      break
    case 'wound':
      inflection = next === 'up' || ['tightly', 'loosely'].includes(prev) ? 'wind' : ''
      break
    case 'lay':
      inflection = DET_OR_ADJ.has(next) || AUX_OR_MODAL.has(prev) ? '' : 'lie'
      break
    case 'better':
    case 'best':
      inflection = tracked('good') && !tracked(lower) ? 'good' : ''
      break
    case 'worse':
    case 'worst':
      inflection = tracked('bad') && !tracked(lower) ? 'bad' : ''
      break
    case 'being':
      inflection = tracked('be') && !tracked(lower) ? 'be' : ''
      break
    default:
      inflection = ''
  }
  const standalone = lexicon.wordMap.get(lower)
  const flipped = lexicon.wordMap.get(inflection)
  if (inflection && flipped && standalone) {
    return { primary: flipped.word, alts: [standalone.word] }
  }
  if (standalone) {
    const extra: string[] = []
    if ((lower === 'better' || lower === 'best') && lexicon.wordMap.has('good')) extra.push('good')
    if ((lower === 'worse' || lower === 'worst') && lexicon.wordMap.has('bad')) extra.push('bad')
    return { primary: standalone.word, alts: [...new Set([...alts, ...extra])] }
  }
  return null
}

function resolveSurface(
  lexicon: Lexicon,
  raw: string,
  allowRules: boolean,
  context: MatchContext | null = null,
  tokens: Token[] | null = null,
  index = -1
): Resolved | null {
  const lower = raw.toLowerCase()
  const titleCase = /^[A-Z][a-z]+$/.test(raw)
  const exact = lexicon.wordMap.get(lower)
  if (exact) {
    if (DUAL_ROLE_INFLECTIONS[lower]) {
      const dis = disambiguateDualRole(lower, lexicon, context, tokens, index)
      if (dis) {
        const primaryWord = lexicon.wordMap.get(dis.primary.toLowerCase())?.word ?? dis.primary
        return {
          lemma: primaryWord,
          matchKind: primaryWord.toLowerCase() === lower ? 'exact' : 'inflection',
          altLemmas: dis.alts.length ? dis.alts : undefined,
        }
      }
    }
    return { lemma: exact.word, matchKind: 'exact' }
  }
  // 首字母大写且非精确词条：禁止拼写变体/派生/规则兜底，保护 Peter/Parker/Baker 等专名。
  if (titleCase) allowRules = false

  const fromVariant = (word: string): Resolved | null => {
    const hit = lexicon.wordMap.get(word) ?? lexicon.relationWordMap.get(word)
    return hit ? { lemma: hit.word, matchKind: 'variant' } : null
  }
  const fromInflection = (word: string): Resolved | null => {
    const hit = lexicon.wordMap.get(word)
    if (hit) return { lemma: hit.word, matchKind: 'inflection' }
    // 若该中间词显式映射到拼写变体或派生词，优先走变体/派生而不是关系词二级表。
    if (SPELLING_VARIANTS[word] || DERIVATION_TO_LEMMA[word]) return null
    const rel = lexicon.relationWordMap.get(word)
    return rel ? { lemma: rel.word, matchKind: 'inflection' } : null
  }
  const fromDerived = (word: string): Resolved | null => {
    const hit = lexicon.wordMap.get(word)
    return hit ? { lemma: hit.word, matchKind: 'derived' } : null
  }
  const fromRelation = (word: string): Resolved | null => {
    const hit = lexicon.relationWordMap.get(word)
    return hit ? { lemma: hit.word, matchKind: 'relation' } : null
  }

  // 1. 英美拼写变体
  const staticVariant = SPELLING_VARIANTS[lower]
  if (staticVariant) {
    const hit = fromVariant(staticVariant)
    if (hit) return hit
  }
  if (allowRules) {
    for (const candidate of variantRuleCandidates(lower)) {
      const hit = fromVariant(candidate)
      if (hit) return hit
    }
  }

  // 2. 屈折表（已含核心不规则补丁）
  const tableLemma = INFLECTION_TO_LEMMA[lower]
  if (tableLemma) {
    const hit = fromInflection(tableLemma)
    if (hit) return hit
  }

  // 3. 关系词表精确命中
  const relExact = fromRelation(lower)
  if (relExact) return relExact

  // 4. 派生表精确命中
  const derived = DERIVATION_TO_LEMMA[lower]
  if (derived) {
    const hit = fromDerived(derived)
    if (hit) return hit
  }

  // 5. 一次屈折剥离后链式查表
  for (const stripped of stripOneInflection(lower)) {
    const v = SPELLING_VARIANTS[stripped] ?? (allowRules ? variantRuleCandidates(stripped)[0] : undefined)
    if (v) {
      const hit = fromVariant(v)
      if (hit) return hit
    }
    const inf = INFLECTION_TO_LEMMA[stripped]
    if (inf) {
      const hit = fromInflection(inf)
      if (hit) return hit
    }
    const rel = fromRelation(stripped)
    if (rel) return rel
    const der = DERIVATION_TO_LEMMA[stripped]
    if (der) {
      const hit = fromDerived(der)
      if (hit) return hit
    }
    const exactStripped = lexicon.wordMap.get(stripped)
    if (exactStripped && stripped !== lower) {
      return { lemma: exactStripped.word, matchKind: 'inflection' }
    }
  }

  if (!allowRules || /^[A-Z]{2,}$/.test(raw)) return null

  // 6. 受限规则兜底：纯屈折与透明派生
  for (const candidate of inflectionCandidates(lower)) {
    const hit = fromInflection(candidate)
    if (hit) return hit
    const rel = fromRelation(candidate)
    if (rel) return rel
  }
  for (const candidate of safeDerivationCandidates(lower)) {
    const hit = fromDerived(candidate)
    if (hit) return hit
  }
  return null
}

function resolveLemma(
  lexicon: Lexicon,
  raw: string,
  context: MatchContext,
  tokens: Token[],
  index: number
): Resolved | null {
  const direct = resolveSurface(lexicon, raw, true, context, tokens, index)
  if (direct) return direct
  const possessive = POSSESSIVE.exec(raw.toLowerCase())
  if (possessive) {
    const baseRaw = raw.slice(0, -2)
    return resolveSurface(lexicon, baseRaw, true, context, tokens, index)
  }
  return null
}

function tierOf(lemma: string, lemmaLower: string, context: MatchContext): { tier: VocabTier; rec?: VocabData['srs'][string] } {
  const rec = context.srs[lemma] ?? context.srs[lemmaLower]
  const fav = Boolean(context.fav[lemma] || context.fav[lemmaLower])
  if (rec && rec.lapses > 0) return { tier: 'wrong', rec }
  if (fav) return { tier: 'fav', rec }
  if (rec && rec.s === 2) return { tier: 'mastered', rec }
  if (rec && rec.s === 1) {
    return { tier: rec.due && rec.due <= context.today ? 'due' : 'learning', rec }
  }
  return { tier: 'new', rec }
}

function allowsTier(mode: VocabFilterMode, tier: VocabTier, hasRelated: boolean): boolean {
  if (mode === 'off') return false
  if (mode === 'weak') return tier === 'wrong' || tier === 'fav' || tier === 'due' || hasRelated
  if (tier === 'article') return true
  if (mode === 'all') return true
  return tier !== 'mastered'
}

function relatedTrackedOf(lemmaLower: string, lexicon: Lexicon, context: MatchContext): RelatedTrackedHint[] | undefined {
  const hits: RelatedTrackedHint[] = []
  const scan = (index: number | undefined, group: SimGroup | SynGroup | undefined, kind: 'sim' | 'syn') => {
    if (index === undefined || !group) return
    const words = 'g' in group ? group.g : group.s
    for (const item of words) {
      const key = item.w.toLowerCase()
      if (key === lemmaLower) continue
      const { tier } = tierOf(item.w, key, context)
      if (tier === 'wrong' || tier === 'fav' || tier === 'due') {
        hits.push({ lemma: item.w, tier, kind })
      }
    }
  }
  scan(lexicon.simIndex.get(lemmaLower), SIM_GROUPS[lexicon.simIndex.get(lemmaLower) ?? -1], 'sim')
  const syn = lexicon.synIndex.get(lemmaLower)
  scan(syn, SYN_GROUPS[syn ?? -1], 'syn')
  return hits.length ? hits : undefined
}

function phraseHeadCandidate(lower: string, lexicon: Lexicon, mode: 'verb' | 'noun'): string | null {
  const wordInfo = lexicon.wordMap.get(lower)
  if (wordInfo) return wordInfo.word.toLowerCase()
  const inf = INFLECTION_TO_LEMMA[lower]
  if (inf && lexicon.wordMap.has(inf)) return inf
  const variant = SPELLING_VARIANTS[lower]
  if (variant && lexicon.wordMap.has(variant)) return variant
  for (const s of stripOneInflection(lower)) {
    if (lexicon.wordMap.has(s)) return s
    if (mode === 'verb') {
      const d = DERIVATION_TO_LEMMA[s]
      if (d && lexicon.wordMap.has(d)) return d
    }
  }
  return null
}

function matchPhrase(
  text: string,
  tokens: Token[],
  index: number,
  lexicon: Lexicon
): { lemma: string; start: number; end: number; next: number } | null {
  const head = phraseHeadCandidate(tokens[index].lower, lexicon, 'verb')
  const keys = head && head !== tokens[index].lower ? [tokens[index].lower, head] : [tokens[index].lower]
  const candidates = keys.flatMap((key) => lexicon.phraseByFirst.get(key) ?? [])
  if (!candidates.length) return null
  for (const phrase of candidates) {
    const words = phrase.words
    if (index + words.length > tokens.length) continue
    let matched = true
    for (let j = 1; j < words.length; j += 1) {
      if (!/^\s+$/.test(text.slice(tokens[index + j - 1].end, tokens[index + j].start))) {
        matched = false
        break
      }
      const isLast = j === words.length - 1
      const tokenLower = tokens[index + j].lower
      if (phrase.type === 'noun_tail' && isLast) {
        if (tokenLower !== words[j] && phraseHeadCandidate(tokenLower, lexicon, 'noun') !== words[j]) {
          matched = false
          break
        }
      } else if (tokenLower !== words[j]) {
        matched = false
        break
      }
    }
    if (!matched) continue
    if (phrase.type === 'verb_head') {
      const first = phraseHeadCandidate(tokens[index].lower, lexicon, 'verb')
      if (first !== words[0]) continue
    } else if (tokens[index].lower !== words[0]) {
      continue
    }
    return {
      lemma: words.join(' '),
      start: tokens[index].start,
      end: tokens[index + words.length - 1].end,
      next: index + words.length,
    }
  }
  return null
}

function matchHyphenated(
  text: string,
  tokens: Token[],
  index: number,
  lexicon: Lexicon,
  context: MatchContext
): (Resolved & { start: number; end: number; next: number }) | null {
  const parts: Array<{ surface: string; end: number; next: number }> = [
    { surface: tokens[index].raw, end: tokens[index].end, next: index + 1 }
  ]
  let last = index
  while (last + 1 < tokens.length && parts.length < 4) {
    const gap = text.slice(tokens[last].end, tokens[last + 1].start)
    if (!/^-+$/.test(gap)) break
    last += 1
    parts.push({
      surface: `${parts[parts.length - 1].surface}${gap}${tokens[last].raw}`,
      end: tokens[last].end,
      next: last + 1,
    })
  }
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    const part = parts[i]
    const resolved = resolveSurface(lexicon, part.surface, true, context, tokens, index)
    if (resolved) {
      return { ...resolved, start: tokens[index].start, end: part.end, next: part.next }
    }
  }
  return null
}

function matchText(
  text: string,
  context: MatchContext,
  mode: VocabFilterMode,
  seen: Set<string>
): TextMatchSpan[] {
  if (mode === 'off' || !text) return []
  const tokens = tokenize(text)
  const spans: TextMatchSpan[] = []
  for (let i = 0; i < tokens.length; ) {
    const phrase = matchPhrase(text, tokens, i, context.lexicon)
    const hyphenated = phrase ? null : matchHyphenated(text, tokens, i, context.lexicon, context)
    const resolved: Resolved | null = phrase
      ? null
      : (hyphenated as Resolved | null) ?? resolveLemma(context.lexicon, tokens[i].raw, context, tokens, i)
    const start = phrase?.start ?? hyphenated?.start ?? tokens[i].start
    const end = phrase?.end ?? hyphenated?.end ?? tokens[i].end
    const next = phrase?.next ?? hyphenated?.next ?? i + 1
    i = next
    const lemma = phrase?.lemma ?? resolved?.lemma
    if (!lemma) continue
    const lemmaLower = lemma.toLowerCase()
    const { tier } = tierOf(lemma, lemmaLower, context)
    const isExplicit = tier === 'wrong' || tier === 'fav'
    const dualRoleInflection =
      resolved?.matchKind === 'inflection' &&
      Boolean(DUAL_ROLE_INFLECTIONS[tokens[next - 1].lower]) &&
      tokens[next - 1].lower !== lemmaLower
    if (STOPWORDS.has(lemmaLower) && !isExplicit && !dualRoleInflection) continue
    const relatedTracked = relatedTrackedOf(lemmaLower, context.lexicon, context)
    if (!allowsTier(mode, tier, Boolean(relatedTracked))) continue
    const isFirst = !seen.has(lemmaLower)
    if (isFirst) seen.add(lemmaLower)
    const span: TextMatchSpan = {
      start,
      end,
      surface: text.slice(start, end),
      lemma,
      tier,
      matchKind: phrase ? 'phrase' : resolved?.matchKind ?? 'exact',
      isFirst,
    }
    if (resolved?.altLemmas?.length) span.altLemmas = resolved.altLemmas
    else if (DUAL_ROLE_INFLECTIONS[lemmaLower]) {
      const dis = disambiguateDualRole(lemmaLower, context.lexicon, context, tokens, next - 1)
      const alts = dis?.alts ?? DUAL_ROLE_INFLECTIONS[lemmaLower]
      if (alts.length) span.altLemmas = alts.filter((item) => context.lexicon.wordMap.has(item.toLowerCase()))
    }
    if (relatedTracked) span.relatedTracked = relatedTracked
    spans.push(span)
  }
  return spans
}

function emptyStats(): VocabStats {
  return { total: 0, wrong: 0, fav: 0, due: 0, learning: 0, new: 0, mastered: 0, article: 0 }
}

function addStats(stats: VocabStats, tier: VocabTier) {
  stats.total += 1
  stats[tier] += 1
}

export function matchArticleVocab(
  paragraphs: Sentence[][],
  vocabData: VocabData,
  mode: VocabFilterMode
): ArticleVocabMatch {
  const context: MatchContext = {
    lexicon: getLexicon(),
    srs: vocabData.srs,
    fav: vocabData.fav,
    today: todayStr(),
  }
  const seen = new Set<string>()
  const stats = emptyStats()
  const sentences = paragraphs.map((group) =>
    group.map((sent) => {
      const spans = matchText(sent.en, context, mode, seen)
      for (const span of spans) if (span.isFirst) addStats(stats, span.tier)
      return spans
    })
  )
  return { sentences, stats }
}

function relationsOf(
  lemmaLower: string,
  lexicon: Lexicon
): Pick<MatchedVocabSummary, 'sim' | 'syn'> {
  const result: Pick<MatchedVocabSummary, 'sim' | 'syn'> = {}
  const simIndex = lexicon.simIndex.get(lemmaLower)
  if (simIndex !== undefined) {
    const group = SIM_GROUPS[simIndex]
    if (group) result.sim = { words: group.g, tip: group.tip }
  }
  const synIndex = lexicon.synIndex.get(lemmaLower)
  if (synIndex !== undefined) {
    const group = SYN_GROUPS[synIndex]
    if (group) {
      result.syn = {
        words: group.s,
        diff: group.diff,
        ...(group.ex ? { ex: group.ex } : {}),
      }
    }
  }
  return result
}

/** VC 端与 KY 端共享的整段筛词：返回命中的精简词表摘要（含形近/近义辨析）。 */
export function matchTextVocab(
  text: string,
  vocabData: VocabData,
  mode: VocabFilterMode
): { matches: MatchedVocabSummary[]; stats: VocabStats } {
  const lexicon = getLexicon()
  const context: MatchContext = {
    lexicon,
    srs: vocabData.srs,
    fav: vocabData.fav,
    today: todayStr(),
  }
  const spans = matchText(text, context, mode, new Set())
  const byLemma = new Map<string, MatchedVocabSummary>()
  const stats = emptyStats()
  for (const span of spans) {
    const lower = span.lemma.toLowerCase()
    const info = lexicon.wordMap.get(lower) ?? lexicon.relationWordMap.get(lower) ?? lexicon.phraseMap.get(lower)
    if (!info) continue
    const { rec } = tierOf(span.lemma, lower, context)
    const existing = byLemma.get(lower)
    if (existing) {
      existing.count += 1
      if (!existing.surfaces.includes(span.surface)) existing.surfaces.push(span.surface)
      if (span.altLemmas?.length && !existing.altLemmas?.length) existing.altLemmas = span.altLemmas
      if (span.relatedTracked?.length && !existing.relatedTracked?.length) existing.relatedTracked = span.relatedTracked
      continue
    }
    addStats(stats, span.tier)
    byLemma.set(lower, {
      lemma: info.word,
      surfaces: [span.surface],
      cn: info.cn,
      freq: info.freq,
      tier: span.tier,
      matchKind: span.matchKind,
      lapses: rec?.lapses ?? 0,
      fav: Boolean(vocabData.fav[info.word]) || Boolean(vocabData.fav[lower]),
      due: rec?.due ?? '',
      count: 1,
      ...(span.altLemmas?.length ? { altLemmas: span.altLemmas } : {}),
      ...(span.relatedTracked?.length ? { relatedTracked: span.relatedTracked } : {}),
      ...relationsOf(lower, lexicon),
    })
  }
  const matches = [...byLemma.values()]
  return { matches, stats }
}

export function getVocabDetail(lemma: string, vocabData: VocabData): VocabDetail | null {
  const lexicon = getLexicon()
  const lower = lemma.toLowerCase()
  const info = lexicon.wordMap.get(lower) ?? lexicon.relationWordMap.get(lower) ?? lexicon.phraseMap.get(lower)
  if (!info) return null
  const context: MatchContext = {
    lexicon,
    srs: vocabData.srs,
    fav: vocabData.fav,
    today: todayStr(),
  }
  const { tier, rec } = tierOf(info.word, lower, context)
  const alts = DUAL_ROLE_INFLECTIONS[lower]
  const dis = alts ? disambiguateDualRole(lower, lexicon, context) : null
  return {
    lemma: info.word,
    cn: info.cn,
    freq: info.freq,
    ...(info.ipa ? { ipa: info.ipa } : {}),
    ...(info.flags ? { flags: info.flags } : {}),
    ...(info.cefr ? { cefr: info.cefr } : {}),
    ...(info.category ? { category: info.category } : {}),
    ...(info.pos ? { pos: info.pos } : {}),
    tier,
    lapses: rec?.lapses ?? 0,
    fav: Boolean(vocabData.fav[info.word]) || Boolean(vocabData.fav[lower]),
    due: rec?.due ?? '',
    inVocab: Boolean(rec && rec.s > 0),
    ...(dis?.alts.length ? { altLemmas: dis.alts.filter((item) => lexicon.wordMap.has(item.toLowerCase())) } : {}),
    ...relationsOf(lower, lexicon),
  }
}

export const VOCAB_TIER_LABEL: Record<VocabTier, string> = {
  wrong: '错词',
  fav: '已收藏',
  due: '今日待复习',
  learning: '学习中',
  new: '未学考纲词',
  mastered: '已掌握',
  article: '本文精读词',
}

export const MATCH_KIND_LABEL: Record<MatchKind, string> = {
  exact: '词库原形',
  inflection: '屈折变形',
  variant: '英美拼写变体',
  derived: '派生词',
  phrase: '短语',
  relation: '形近/近义辨析词',
  article: '本文精读词',
}
