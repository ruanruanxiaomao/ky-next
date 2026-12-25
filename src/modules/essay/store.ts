import { Essay, essayKey, extractEssays, normalizeEssay } from './model'
import { parseJsonLoose, readJson, writeJson } from '../../core/store'

const BANK_KEY = 'kynext_essay_bank_v1'

type Bank = {
  v: number
  essays: Essay[]
}

export function loadEssays(): Essay[] {
  const raw = readJson(BANK_KEY)
  let list: unknown[] = []
  if (Array.isArray(raw)) list = raw
  else if (raw && typeof raw === 'object' && Array.isArray((raw as Partial<Bank>).essays)) {
    list = (raw as Bank).essays
  }

  const out: Essay[] = []
  for (const item of list) {
    const essay = normalizeEssay(item)
    if (essay) out.push(essay)
  }
  return out
}

export function saveEssays(list: Essay[]): boolean {
  const bank: Bank = { v: 1, essays: list }
  return writeJson(BANK_KEY, bank)
}

export function mergeEssays(
  current: Essay[],
  incoming: Essay[]
): { added: number; total: number; list: Essay[] } {
  const ids = new Set(current.map((essay) => essay.id))
  const keys = new Set(current.map(essayKey))
  const fresh: Essay[] = []

  for (const essay of incoming) {
    const key = essayKey(essay)
    if (ids.has(essay.id) || keys.has(key)) continue
    ids.add(essay.id)
    keys.add(key)
    fresh.push(essay)
  }

  const list = [...fresh, ...current]
  return { added: fresh.length, total: list.length, list }
}

export function importFromText(
  current: Essay[],
  text: string
): { added: number; total: number; list: Essay[]; error: string } {
  const parsed = parseJsonLoose(text)

  if (parsed == null) {
    return { added: 0, total: current.length, list: current, error: '不是合法的 JSON 文件' }
  }

  const incoming: Essay[] = []
  for (const item of extractEssays(parsed)) {
    const essay = normalizeEssay(item)
    if (essay) incoming.push(essay)
  }

  if (!incoming.length) {
    return {
      added: 0,
      total: current.length,
      list: current,
      error: '没识别到作文：需要 model.paragraphs / sentences / text 这类句子字段'
    }
  }

  return { ...mergeEssays(current, incoming), error: '' }
}

export function exportEssays(list: Essay[]): string {
  const bank: Bank = { v: 1, essays: list }
  return JSON.stringify(bank, null, 2)
}
