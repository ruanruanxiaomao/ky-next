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

export type MergeQuestionsResult = {
  added: number
  updated: number
  total: number
  list: MathQuestion[]
  /** 本次新入或命中的第一道题 ID（供 VC 投递后直达第一题） */
  firstId: string
  /** 本次入库题目的共同 source；不一致或为空时返回空串 */
  batchSource: string
}

function stepWeight(question: MathQuestion): number {
  return question.explainSteps.reduce((sum, step) => sum + step.h.length + step.md.length, 0)
}

function hasRicherSolution(incoming: MathQuestion, existing: MathQuestion): boolean {
  const incomingSteps = incoming.explainSteps
  const existingSteps = existing.explainSteps
  if (
    incomingSteps.length > existingSteps.length ||
    stepWeight(incoming) > stepWeight(existing)
  ) {
    return true
  }
  return (
    incoming.explanation.length > existing.explanation.length &&
    incomingSteps.length >= existingSteps.length
  )
}

export function mergeQuestions(
  current: MathQuestion[],
  incoming: MathQuestion[]
): MergeQuestionsResult {
  const existingList = [...current]
  const idIndex = new Map<string, number>()
  const stemIndex = new Map<string, number>()
  existingList.forEach((question, index) => {
    idIndex.set(question.id, index)
    const key = stemKey(question.stem)
    if (key && !stemIndex.has(key)) stemIndex.set(key, index)
  })

  const fresh: MathQuestion[] = []
  const freshIds = new Map<string, number>()
  const freshStems = new Map<string, number>()
  const touchedIds: string[] = []
  let updated = 0

  for (const question of incoming) {
    const key = stemKey(question.stem)
    const hitIndex = idIndex.get(question.id) ?? (key ? stemIndex.get(key) : undefined)
    if (hitIndex !== undefined) {
      const existing = existingList[hitIndex]
      touchedIds.push(existing.id)
      if (hasRicherSolution(question, existing)) {
        existingList[hitIndex] = {
          ...existing,
          explainSteps: question.explainSteps,
          explanation: question.explanation,
          ...(question.source ? { source: question.source } : {})
        }
        updated += 1
      }
      continue
    }
    const freshIndex = freshIds.get(question.id) ?? (key ? freshStems.get(key) : undefined)
    if (freshIndex !== undefined) {
      const existing = fresh[freshIndex]
      touchedIds.push(existing.id)
      if (hasRicherSolution(question, existing)) {
        fresh[freshIndex] = {
          ...existing,
          explainSteps: question.explainSteps,
          explanation: question.explanation,
          ...(question.source ? { source: question.source } : {})
        }
        updated += 1
      }
      continue
    }
    const at = fresh.length
    fresh.push(question)
    freshIds.set(question.id, at)
    if (key) freshStems.set(key, at)
    touchedIds.push(question.id)
  }

  const list = [...fresh, ...existingList]
  const sources = incoming.map((question) => question.source.trim())
  const batchSource =
    sources.length > 0 && sources.every((source) => source && source === sources[0])
      ? sources[0]
      : ''
  return {
    added: fresh.length,
    updated,
    total: list.length,
    list,
    firstId: touchedIds[0] || '',
    batchSource
  }
}

export function importFromText(
  current: MathQuestion[],
  text: string
): MergeQuestionsResult & { error: string } {
  const empty = {
    added: 0,
    updated: 0,
    total: current.length,
    list: current,
    firstId: '',
    batchSource: ''
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    return { ...empty, error: '不是合法的 JSON 文件' }
  }

  const raw = extractQuestions(parsed)
  if (!raw.length) {
    return {
      ...empty,
      error: '没识别到题目：支持数组、{math:[…]}、{questions:[…]} 或旧版 kyMathBank_v1 备份'
    }
  }

  const incoming: MathQuestion[] = []
  for (const item of raw) {
    const question = normalizeQuestion(item)
    if (question) incoming.push(question)
  }
  if (!incoming.length) {
    return { ...empty, error: '题目都缺少题干，无法导入' }
  }

  const merged = mergeQuestions(current, incoming)
  return { ...merged, error: '' }
}

export function exportBank(bank: MathQuestion[]): string {
  return JSON.stringify({ math: bank }, null, 2)
}
