import { djb2 as hash } from '../../core/hash'

export type EssaySentence = {
  en: string
  zh: string
  note: string
}

export type EssayWord = {
  w: string
  zh: string
  note: string
}

export type EssayPattern = {
  en: string
  zh: string
  note: string
}

export type Essay = {
  id: string
  title: string
  type: string
  year: string | number
  paper: string
  directions: string
  directionsZh: string
  outline: string[]
  score: string | number
  comment: string
  words: EssayWord[]
  patterns: EssayPattern[]
  model: {
    title: string
    paragraphs: EssaySentence[][]
  }
}

export type EssayKind = 'big' | 'small' | 'other'

type Raw = Record<string, unknown>

const str = (value: unknown): string => (value == null ? '' : String(value).trim())

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  return value == null || value === '' ? [] : [value]
}

function pick(object: Raw, keys: string[]): unknown {
  for (const key of keys) {
    const value = object[key]
    if (value != null && value !== '') return value
  }
  return undefined
}


function splitSentences(text: string): string[] {
  const value = text.trim()
  if (!value) return []
  const parts = value.match(/[^.!?。！？]+[.!?。！？]+["')\]]*|[^.!?。！？]+$/g)
  return (parts || [value]).map((part) => part.trim()).filter(Boolean)
}

function normalizeSentence(raw: unknown): EssaySentence | null {
  if (typeof raw === 'string') {
    const en = raw.trim()
    return en ? { en, zh: '', note: '' } : null
  }
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Raw
  const en = str(pick(o, ['en', 'text', 's', 'sentence', 'english']))
  const zh = str(pick(o, ['zh', 'cn', 't', 'chinese', 'trans', 'translation']))
  const note = str(pick(o, ['note', 'tip', 'analysis', 'ana', 'point']))
  if (!en && !zh) return null
  return { en, zh, note }
}

function normalizeParagraphs(o: Raw): EssaySentence[][] {
  const model = o.model
  const modelObject = model && typeof model === 'object' ? (model as Raw) : null

  let source: unknown = null
  if (modelObject && Array.isArray(modelObject.paragraphs)) source = modelObject.paragraphs
  else if (Array.isArray(o.paragraphs)) source = o.paragraphs
  else if (Array.isArray(o.sentences)) source = [o.sentences]
  else if (typeof model === 'string') source = [model]
  else if (typeof o.text === 'string') source = [o.text]
  else if (modelObject && Array.isArray(modelObject.sentences)) source = [modelObject.sentences]
  if (source == null) return []

  const groups = Array.isArray(source) ? source : [source]
  const out: EssaySentence[][] = []

  for (const group of groups) {
    let items: unknown[]
    if (group && typeof group === 'object' && !Array.isArray(group) && Array.isArray((group as Raw).s)) {
      items = (group as Raw).s as unknown[]
    } else {
      items = Array.isArray(group) ? group : [group]
    }

    const sentences: EssaySentence[] = []
    for (const item of items) {
      if (typeof item === 'string' && item.length > 200) {
        for (const piece of splitSentences(item)) {
          const sentence = normalizeSentence(piece)
          if (sentence) sentences.push(sentence)
        }
      } else {
        const sentence = normalizeSentence(item)
        if (sentence) sentences.push(sentence)
      }
    }

    if (sentences.length) out.push(sentences)
  }

  return out
}

function normalizeWords(raw: unknown): EssayWord[] {
  const out: EssayWord[] = []
  for (const item of toArray(raw)) {
    if (typeof item === 'string') {
      const w = item.trim()
      if (w) out.push({ w, zh: '', note: '' })
      continue
    }
    if (!item || typeof item !== 'object') continue
    const o = item as Raw
    const w = str(pick(o, ['w', 'en', 'word', 'phrase']))
    const zh = str(pick(o, ['zh', 'cn', 't']))
    if (!w && !zh) continue
    out.push({ w, zh, note: str(o.note) })
  }
  return out
}

function normalizePatterns(raw: unknown): EssayPattern[] {
  const out: EssayPattern[] = []
  for (const item of toArray(raw)) {
    if (typeof item === 'string') {
      const en = item.trim()
      if (en) out.push({ en, zh: '', note: '' })
      continue
    }
    if (!item || typeof item !== 'object') continue
    const o = item as Raw
    const en = str(pick(o, ['en', 's', 'text', 'phrase']))
    const zh = str(pick(o, ['zh', 'cn', 't']))
    if (!en && !zh) continue
    out.push({ en, zh, note: str(o.note) })
  }
  return out
}

export function normalizeEssay(raw: unknown): Essay | null {
  if (!raw || typeof raw !== 'object') return null
  let o = raw as Raw
  const nested = o.essay
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) o = nested as Raw

  const paragraphs = normalizeParagraphs(o)
  if (!paragraphs.length) return null

  const directions = str(pick(o, ['directions', 'prompt', 'question', 'titleEn']))
  const directionsZh = str(pick(o, ['directionsZh', 'topicZh']))
  const rawTitle = str(pick(o, ['title', 'name', 'topic']))
  const first = paragraphs[0]?.[0]?.en || paragraphs[0]?.[0]?.zh || ''
  const title = rawTitle || directionsZh || clip(directions, 40) || '未命名作文'

  const outline = toArray(o.outline)
    .map((item) => {
      if (item && typeof item === 'object') {
        return str(pick(item as Raw, ['md', 'text', 'h']))
      }
      return str(item)
    })
    .filter(Boolean)

  const modelObject = o.model && typeof o.model === 'object' ? (o.model as Raw) : null
  const yearValue = pick(o, ['year', 'examYear'])
  const scoreValue = o.score
  const id = str(o.id) || `essay-${hash(`${title}|${first}`)}`

  return {
    id,
    title,
    type: str(pick(o, ['type', 'kind'])),
    year: typeof yearValue === 'number' ? yearValue : str(yearValue),
    paper: str(pick(o, ['paper', 'examPaper'])),
    directions,
    directionsZh,
    outline,
    score: scoreValue == null ? '' : typeof scoreValue === 'number' ? scoreValue : str(scoreValue),
    comment: str(pick(o, ['comment', 'review'])),
    words: normalizeWords(pick(o, ['words', 'vocab', 'lexis'])),
    patterns: normalizePatterns(pick(o, ['patterns', 'sentenceTypes', 'models'])),
    model: {
      title: modelObject ? str(modelObject.title) : '',
      paragraphs
    }
  }
}

/** 从导入的 JSON / 旧版备份里取出作文数组。 */
export function extractEssays(value: unknown): unknown[] {
  let v = value
  if (typeof v === 'string') {
    const text = v.trim()
    if (!text) return []
    try {
      v = JSON.parse(text)
    } catch {
      return []
    }
  }
  if (Array.isArray(v)) return v
  if (!v || typeof v !== 'object') return []
  const o = v as Raw
  if (o.kyEssayBank_v1 != null) return extractEssays(o.kyEssayBank_v1)
  if (Array.isArray(o.essays)) return o.essays
  if (o.essay != null && typeof o.essay === 'object') return extractEssays(o.essay)
  return [o]
}

function firstSentence(essay: Essay): string {
  const first = essay.model.paragraphs[0]?.[0]
  return first?.en || first?.zh || ''
}

export function essayKey(essay: Essay): string {
  return `${essay.title}|${firstSentence(essay)}`
}

export function essayKind(essay: Essay): EssayKind {
  const type = essay.type || ''
  if (type.includes('小')) return 'small'
  if (type.includes('大')) return 'big'
  return 'other'
}

export function sentenceCount(essay: Essay): number {
  let count = 0
  for (const group of essay.model.paragraphs) count += group.length
  return count
}

export function yearText(essay: Essay): string {
  return essay.year === '' ? '' : String(essay.year)
}
