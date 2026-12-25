import type { AnswerRecord, MathNote, MathNotes, MathQuestion, MathState, Picked } from './model'
import { extractQuestions, normalizeQuestion, stemKey } from './model'
import { readJson, writeJson } from '../../core/store'

const BANK_KEY = 'kynext_math_bank_v1'
const STATE_KEY = 'kynext_math_state_v1'
const NOTES_KEY = 'kynext_math_notes_v1'

type Raw = Record<string, unknown>

function asPicked(value: unknown): Picked | null {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return null
}

export function loadBank(): MathQuestion[] {
  const raw = readJson(BANK_KEY)
  if (!Array.isArray(raw)) return []
  const out: MathQuestion[] = []
  for (const item of raw) {
    const question = normalizeQuestion(item)
    if (question) out.push(question)
  }
  return out
}

export function saveBank(bank: MathQuestion[]): boolean {
  return writeJson(BANK_KEY, bank)
}

export function loadState(): MathState {
  const raw = readJson(STATE_KEY)
  const answers: Record<string, AnswerRecord> = {}
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const source = (raw as Raw).answers
    if (source && typeof source === 'object' && !Array.isArray(source)) {
      for (const [id, value] of Object.entries(source as Record<string, unknown>)) {
        if (!id || !value || typeof value !== 'object' || Array.isArray(value)) continue
        const record = value as Raw
        const n = typeof record.n === 'number' && record.n > 0 ? Math.floor(record.n) : 0
        if (!n) continue
        answers[id] = {
          n,
          ok: !!record.ok,
          picked: asPicked(record.picked),
          ts: typeof record.ts === 'number' ? record.ts : 0
        }
      }
    }
  }
  return { answers }
}

export function saveState(state: MathState): boolean {
  return writeJson(STATE_KEY, state)
}

export function loadNotes(): MathNotes {
  const raw = readJson(NOTES_KEY)
  const notes: MathNotes = {}
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
      if (!id || !value || typeof value !== 'object' || Array.isArray(value)) continue
      const source = value as Raw
      const text = source.t == null ? '' : String(source.t)
      if (!text.trim()) continue
      notes[id] = {
        t: text,
        c: typeof source.c === 'number' ? source.c : 0,
        u: typeof source.u === 'number' ? source.u : 0
      }
    }
  }
  return notes
}

export function saveNotes(notes: MathNotes): boolean {
  return writeJson(NOTES_KEY, notes)
}

/** 按题保存笔记；正文为空时删除该题笔记。返回是否写入成功。 */
export function saveNote(id: string, text: string): boolean {
  const notes = loadNotes()
  if (!text.trim()) {
    delete notes[id]
    return writeJson(NOTES_KEY, notes)
  }
  const old = notes[id]
  const now = Date.now()
  const note: MathNote = { t: text, c: old ? old.c : now, u: now }
  notes[id] = note
  return writeJson(NOTES_KEY, notes)
}

export function mergeQuestions(
  current: MathQuestion[],
  incoming: MathQuestion[]
): { added: number; total: number; list: MathQuestion[] } {
  const ids = new Set(current.map((question) => question.id))
  const stems = new Set(current.map((question) => stemKey(question.stem)).filter(Boolean))
  const fresh: MathQuestion[] = []

  for (const question of incoming) {
    const key = stemKey(question.stem)
    if (ids.has(question.id) || (key && stems.has(key))) continue
    ids.add(question.id)
    if (key) stems.add(key)
    fresh.push(question)
  }

  const list = [...fresh, ...current]
  return { added: fresh.length, total: list.length, list }
}

export function importFromText(
  current: MathQuestion[],
  text: string
): { added: number; total: number; list: MathQuestion[]; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    return { added: 0, total: current.length, list: current, error: '不是合法的 JSON 文件' }
  }

  const raw = extractQuestions(parsed)
  if (!raw.length) {
    return {
      added: 0,
      total: current.length,
      list: current,
      error: '没识别到题目：支持数组、{math:[…]}、{questions:[…]} 或旧版 kyMathBank_v1 备份'
    }
  }

  const incoming: MathQuestion[] = []
  for (const item of raw) {
    const question = normalizeQuestion(item)
    if (question) incoming.push(question)
  }
  if (!incoming.length) {
    return { added: 0, total: current.length, list: current, error: '题目都缺少题干，无法导入' }
  }

  const merged = mergeQuestions(current, incoming)
  return { ...merged, error: '' }
}

export function exportBank(bank: MathQuestion[]): string {
  return JSON.stringify({ math: bank }, null, 2)
}
