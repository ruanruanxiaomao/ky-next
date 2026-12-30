import { djb2 as hash } from '../../core/hash'
import type { VocabFilterMode } from '../vocab/matcher'

export type ArticleCategory = 'exam' | 'intensive' | 'extensive'

export type Vocab = {
  w: string
  ipa: string
  pos: string
  cn: string
  gk: boolean
}

export type Sentence = {
  en: string
  cn: string
  vocab: Vocab[]
  syntax: string[]
}

export type QuizQuestion = {
  tag: string
  stem: string
  options: string[]
  correct: number
  explanation: string
}

export type Quiz = {
  type: string
  sub: string
  intro: string
  questions: QuizQuestion[]
}

export type Article = {
  id: string
  headline: string
  headlineEm: string
  deck: string
  tagline: string
  vol: string
  date: string
  readMin: string
  category: ArticleCategory
  footer: string
  year: string
  paper: string
  paragraphs: Sentence[][]
  quiz: Quiz | null
  wordTotal: number
  addedAt: number
  vcConversationId?: string
  vcSessionTitle?: string
  vocabMode?: VocabFilterMode
}

type Raw = Record<string, unknown>

const str = (v: unknown): string => (v == null ? '' : String(v).trim())

function toArray(v: unknown): unknown[] {
  if (Array.isArray(v)) return v
  return v == null ? [] : [v]
}

function pick(o: Raw, keys: string[]): unknown {
  for (const key of keys) {
    if (o[key] != null && o[key] !== '') return o[key]
  }
  return undefined
}

export function normalizeCategory(value: string): ArticleCategory {
  const v = value.trim().toLowerCase()
  if (v === 'exam' || v.includes('真题')) return 'exam'
  if (v === 'extensive' || v.includes('泛读')) return 'extensive'
  return 'intensive'
}

function splitSentences(text: string): string[] {
  const t = text.trim()
  if (!t) return []
  const parts = t.match(/[^.!?。！？]+[.!?。！？]+["')\]]*|[^.!?。！？]+$/g)
  return (parts || [t]).map((s) => s.trim()).filter(Boolean)
}

function normalizeVocab(raw: unknown): Vocab[] {
  return toArray(raw)
    .filter((v): v is Raw => !!v && typeof v === 'object')
    .map((v) => ({
      w: str(pick(v, ['w', 'word'])),
      ipa: str(pick(v, ['ipa', 'phonetic'])),
      pos: str(v.pos),
      cn: str(pick(v, ['cn', 'meaning', 'def'])),
      gk: !!(v.gk || v.syllabus || v.exam)
    }))
    .filter((v) => v.w)
}

function normalizeSentence(raw: unknown): Sentence {
  if (typeof raw === 'string') return { en: raw.trim(), cn: '', vocab: [], syntax: [] }
  const o = (raw && typeof raw === 'object' ? raw : {}) as Raw
  const syntax = toArray(pick(o, ['syntax', 'notes'])).map(str).filter(Boolean)
  return {
    en: str(pick(o, ['en', 'text', 'sentence', 's'])),
    cn: str(pick(o, ['cn', 'zh', 'translation', 'trans'])),
    vocab: normalizeVocab(pick(o, ['vocab', 'words'])),
    syntax
  }
}

function normalizeQuiz(raw: unknown): Quiz | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Raw
  const questions = toArray(Array.isArray(raw) ? raw : pick(o, ['questions', 'items']))
    .filter((q): q is Raw => !!q && typeof q === 'object')
    .map((q) => {
      const options = toArray(pick(q, ['options', 'choices'])).map(str).filter(Boolean)
      let correct = q.correct
      if (typeof correct === 'string') {
        const idx = 'ABCD'.indexOf(correct.trim().toUpperCase())
        correct = idx >= 0 ? idx : 0
      }
      const n = typeof correct === 'number' && Number.isInteger(correct) ? correct : 0
      return {
        tag: str(pick(q, ['tag', 'type'])),
        stem: str(pick(q, ['stem', 'q', 'question'])),
        options,
        correct: n >= 0 && n < options.length ? n : 0,
        explanation: str(pick(q, ['explanation', 'exp']))
      }
    })
    .filter((q) => q.stem && q.options.length)
  if (!questions.length) return null
  return {
    type: str(o.type) || '阅读练习',
    sub: str(o.sub) || `${questions.length} 道题`,
    intro: str(o.intro),
    questions
  }
}


function normalizeParagraphs(raw: Raw): Sentence[][] {
  let source = pick(raw, ['paragraphs', 'body', 'content', 'text'])
  if (typeof source === 'string') source = source.split(/\n{2,}/)
  const paras = toArray(source)
  const out: Sentence[][] = []
  for (const p of paras) {
    let group: Sentence[] = []
    if (typeof p === 'string') {
      group = splitSentences(p).map(normalizeSentence)
    } else if (Array.isArray(p)) {
      group = p.map(normalizeSentence)
    } else if (p && typeof p === 'object') {
      const o = p as Raw
      if (o.paragraphs) continue
      if (pick(o, ['en', 'text', 's', 'sentence'])) group = [normalizeSentence(o)]
      else group = toArray(o.sentences).map(normalizeSentence)
    }
    group = group.filter((s) => s.en)
    if (group.length) out.push(group)
  }
  if (!out.length) {
    const flat = toArray(raw.sentences).map(normalizeSentence).filter((s) => s.en)
    if (flat.length) out.push(flat)
  }
  return out
}

export function countWords(paragraphs: Sentence[][]): number {
  let n = 0
  for (const group of paragraphs) {
    for (const s of group) n += s.en.split(/\s+/).filter(Boolean).length
  }
  return n
}

export function normalizeArticle(raw: unknown): Article | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Raw
  const paragraphs = normalizeParagraphs(o)
  if (!paragraphs.length) return null
  const headline = str(pick(o, ['headline', 'title']))
  const first = paragraphs[0]?.[0]?.en || ''
  return {
    id: str(o.id) || `art-${hash(headline + '|' + first)}`,
    headline: headline || first.split(/\s+/).slice(0, 8).join(' ') || '未命名文章',
    headlineEm: str(pick(o, ['headlineEm', 'subtitle'])),
    deck: str(pick(o, ['deck', 'summary', 'abstract'])),
    tagline: str(o.tagline),
    vol: str(o.vol),
    date: str(o.date),
    readMin: str(pick(o, ['readMin', 'readingTime'])),
    category: normalizeCategory(str(pick(o, ['category', 'cat']))),
    footer: str(pick(o, ['footer', 'tags'])),
    year: str(pick(o, ['year', 'examYear'])),
    paper: str(pick(o, ['paper', 'examPaper'])),
    paragraphs,
    quiz: normalizeQuiz(o.quiz),
    wordTotal: countWords(paragraphs),
    addedAt: typeof o.addedAt === 'number' ? o.addedAt : Date.now(),
    ...(str(o.vcConversationId) ? { vcConversationId: str(o.vcConversationId) } : {}),
    ...(str(o.vcSessionTitle) ? { vcSessionTitle: str(o.vcSessionTitle) } : {}),
    ...(['article', 'smart', 'weak', 'unmastered', 'all', 'off'].includes(str(o.vocabMode))
      ? { vocabMode: str(o.vocabMode) as VocabFilterMode }
      : {})
  }
}

/** 从旧版导出的 JSON / localStorage 备份里取出文章数组。 */
export function extractArticles(value: unknown): unknown[] {
  let v = value
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v)
    } catch {
      return []
    }
  }
  if (!v || typeof v !== 'object') return []
  if (Array.isArray(v)) return v
  const o = v as Raw
  const legacy = o.gr_reader_articles_v1
  if (legacy != null) return extractArticles(legacy)
  if (Array.isArray(o.articles)) return o.articles
  if (o.paragraphs || o.headline) return [o]
  return []
}

export function articleKey(a: Article): string {
  return `${a.headline}|${a.paragraphs[0]?.[0]?.en || ''}`
}
