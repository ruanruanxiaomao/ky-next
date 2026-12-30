import {
  type Article,
  articleKey,
  extractArticles,
  normalizeArticle
} from '../modules/reader/model'
import type { VocabFilterMode } from '../modules/vocab/matcher'
import examArticles from '../modules/reader/data/exam-articles.json'
import { showToast } from './dom'

const ARTICLES_KEY = 'kynext_articles_v1'
const PREFS_KEY = 'kynext_prefs_v1'
const REMOVED_KEY = 'kynext_articles_removed_v1'
const DISMISSED_KEY = 'kynext_reader_dismissed_v1'
const MAX_ARTICLES = 300
const MAX_DISMISSED = 2000

/* 内置真题 / 精读：首次打开或本地缺文章时自动补进文章库 */
const BUILTIN_ARTICLES: Article[] = (examArticles as unknown[])
  .map((item) => normalizeArticle(item))
  .filter((item): item is Article => !!item)

export type Prefs = {
  lastArticleId: string
  lastSentence: number
  readerVocabHighlight: VocabFilterMode
  readerHideCn: boolean
}

const READER_VOCAB_MODES: VocabFilterMode[] = ['article', 'smart', 'weak', 'unmastered', 'all', 'off']

export function readJson(key: string): unknown {
  let raw: string | null
  try {
    raw = localStorage.getItem(key)
  } catch {
    return null
  }
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    /* 内容损坏（半截写入等）：原串备份到 key.corrupt，避免下一次保存直接覆盖丢失；仅首次备份时提示 */
    const corruptKey = `${key}.corrupt`
    try {
      if (localStorage.getItem(corruptKey) !== raw) {
        localStorage.setItem(corruptKey, raw)
        showToast('本地数据损坏，已备份原文并恢复默认内容')
      }
    } catch {
      /* 备份失败不阻断读取 */
    }
    return null
  }
}

/**
 * 宽容解析导入文本：先直接 parse；失败时从第一个 { 或 [ 起按括号配平（跳过字符串内字符）截出第一段完整 JSON 再 parse。
 * 旧实现用贪婪正则取首尾括号，后记里多一个 } 就会把合法内嵌对象拼坏。
 */
export function parseJsonLoose(text: string): unknown {
  try {
    return JSON.parse(text) as unknown
  } catch {
    /* 落到配平扫描 */
  }
  const start = text.search(/[[{]/)
  if (start < 0) return null
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{' || ch === '[') depth += 1
    else if (ch === '}' || ch === ']') {
      depth -= 1
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1)) as unknown
        } catch {
          return null
        }
      }
    }
  }
  return null
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** 记录被删除的内置文章 id，避免下次 loadArticles() 又把它们补回来。 */
function loadRemovedIds(): Set<string> {
  const raw = readJson(REMOVED_KEY)
  const out = new Set<string>()
  if (Array.isArray(raw)) {
    for (const id of raw) if (typeof id === 'string' && id) out.add(id)
  }
  return out
}

export function markArticlesRemoved(ids: string[]): boolean {
  if (!ids.length) return true
  const out = loadRemovedIds()
  for (const id of ids) out.add(id)
  return writeJson(REMOVED_KEY, Array.from(out))
}

export function loadArticles(): Article[] {
  const raw = readJson(ARTICLES_KEY)
  const out: Article[] = []
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const a = normalizeArticle(item)
      if (a) out.push(a)
    }
  }
  const removed = loadRemovedIds()
  const builtin = BUILTIN_ARTICLES.filter((a) => !removed.has(a.id))
  if (!out.length) return builtin
  return mergeArticles(out, builtin).list
}

export function saveArticles(list: Article[]): boolean {
  return writeJson(ARTICLES_KEY, list.slice(0, MAX_ARTICLES))
}

export function loadPrefs(): Prefs {
  const raw = readJson(PREFS_KEY) as Partial<Prefs> | null
  const highlight = raw?.readerVocabHighlight
  return {
    lastArticleId: typeof raw?.lastArticleId === 'string' ? raw.lastArticleId : '',
    lastSentence: typeof raw?.lastSentence === 'number' ? raw.lastSentence : 0,
    readerVocabHighlight:
      typeof highlight === 'string' && READER_VOCAB_MODES.includes(highlight as VocabFilterMode)
        ? (highlight as VocabFilterMode)
        : 'smart',
    readerHideCn: !!raw?.readerHideCn
  }
}

export function savePrefs(patch: Partial<Prefs>): void {
  writeJson(PREFS_KEY, { ...loadPrefs(), ...patch })
}

/** 精读中用户手动隐藏的超纲词（不在 5530 词库内），按小写 lemma 去重持久化。 */
export function loadDismissedReaderWords(): Set<string> {
  const raw = readJson(DISMISSED_KEY)
  const out = new Set<string>()
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && item.trim()) out.add(item.trim().toLowerCase())
    }
  }
  return out
}

export function dismissReaderWord(word: string): boolean {
  const key = word.trim().toLowerCase()
  if (!key) return true
  const set = loadDismissedReaderWords()
  set.add(key)
  return writeJson(DISMISSED_KEY, Array.from(set).slice(-MAX_DISMISSED))
}

export function undismissReaderWord(word: string): boolean {
  const key = word.trim().toLowerCase()
  if (!key) return true
  const set = loadDismissedReaderWords()
  if (!set.delete(key)) return true
  return writeJson(DISMISSED_KEY, Array.from(set))
}

export function mergeArticles(
  current: Article[],
  incoming: Article[]
): { added: number; total: number; list: Article[] } {
  const seen = new Set(current.map(articleKey))
  const fresh: Article[] = []
  for (const a of incoming) {
    const key = articleKey(a)
    if (seen.has(key)) continue
    seen.add(key)
    fresh.push(a)
  }
  const list = [...fresh, ...current].slice(0, MAX_ARTICLES)
  return { added: fresh.length, total: list.length, list }
}

export function importFromText(
  current: Article[],
  text: string
): { added: number; total: number; list: Article[]; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { added: 0, total: current.length, list: current, error: '不是合法的 JSON 文件' }
  }
  const raw = extractArticles(parsed)
  const incoming: Article[] = []
  for (const item of raw) {
    const a = normalizeArticle(item)
    if (a) incoming.push(a)
  }
  if (!incoming.length) {
    return {
      added: 0,
      total: current.length,
      list: current,
      error: '没识别到文章：需要 paragraphs / body / text 字段'
    }
  }
  const merged = mergeArticles(current, incoming)
  return { ...merged, error: '' }
}

export function exportArticles(list: Article[]): string {
  const payload = {
    app: 'ky-next',
    exportedAt: new Date().toISOString(),
    articles: list
  }
  return JSON.stringify(payload, null, 2)
}

