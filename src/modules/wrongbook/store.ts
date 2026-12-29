import type { WrongItem, WrongStore } from './model'
import { dueOf, extractItems, normalizeItem } from './model'
import type { MathQuestion } from '../math/model'
import { answerAsText } from '../math/model'
import { readJson, writeJson } from '../../core/store'

const STORE_KEY = 'kynext_wrongbook_v1'

export function loadStore(): WrongStore {
  const items: Record<string, WrongItem> = {}
  for (const entry of extractItems(readJson(STORE_KEY))) {
    const item = normalizeItem(entry)
    if (item) items[item.id] = item
  }
  return { v: 1, items }
}

export function saveStore(store: WrongStore): boolean {
  return writeJson(STORE_KEY, store)
}

function hasText(value: string): boolean {
  return value.trim() !== ''
}

function earlierDue(a: string, b: string): string {
  if (!a) return b
  if (!b) return a
  return a <= b ? a : b
}

function mergeItem(current: WrongItem, incoming: WrongItem): WrongItem {
  const keepCurrentSrc = hasText(current.src.title) || hasText(current.src.chapter) || hasText(current.src.articleId)
  const keepCurrentSnap = hasText(current.snap.stem) || current.snap.options.length > 0 || hasText(current.snap.answer)

  return {
    ...current,
    created: current.created || incoming.created,
    ts: Math.max(current.ts, incoming.ts),
    mastered: current.mastered || incoming.mastered,
    tries: {
      n: Math.max(current.tries.n, incoming.tries.n),
      ok: Math.max(current.tries.ok, incoming.tries.ok)
    },
    src: keepCurrentSrc ? current.src : incoming.src,
    snap: keepCurrentSnap ? current.snap : incoming.snap,
    my: current.my || incoming.my,
    right: current.right || incoming.right,
    causes: Array.from(new Set([...current.causes, ...incoming.causes])),
    due: current.mastered ? current.due : earlierDue(current.due, incoming.due),
    stage: Math.max(current.stage, incoming.stage)
  }
}

export function mergeItems(
  current: Record<string, WrongItem>,
  incoming: WrongItem[]
): { items: Record<string, WrongItem>; added: number; updated: number } {
  const items: Record<string, WrongItem> = { ...current }
  let added = 0
  let updated = 0

  for (const item of incoming) {
    const existing = items[item.id]
    if (!existing) {
      items[item.id] = item
      added += 1
    } else {
      items[item.id] = mergeItem(existing, item)
      updated += 1
    }
  }

  return { items, added, updated }
}

export function importFromText(
  current: Record<string, WrongItem>,
  text: string
): { items: Record<string, WrongItem>; added: number; updated: number; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    return { items: current, added: 0, updated: 0, error: '不是合法的 JSON 文件' }
  }

  const raw = extractItems(parsed)
  if (!raw.length) {
    return {
      items: current,
      added: 0,
      updated: 0,
      error: '没识别到错题：支持 {items:{…}}、数组，或旧版 kyWrongBook_v1 整包'
    }
  }

  const incoming: WrongItem[] = []
  for (const entry of raw) {
    const item = normalizeItem(entry)
    if (item) incoming.push(item)
  }
  if (!incoming.length) {
    return { items: current, added: 0, updated: 0, error: '错题记录缺少题干，无法导入' }
  }

  const merged = mergeItems(current, incoming)
  return { ...merged, error: '' }
}

export function exportItems(items: Record<string, WrongItem>): string {
  return JSON.stringify({ v: 1, items }, null, 2)
}

export type AddWrongQuestionOptions = {
  /** 用户误选 / 自评作答文本 */
  my?: string
  /** 正确答案展示文本，缺省取题目标准答案 */
  right?: string
  causes?: string[]
}

/** 把一道数学题加入错题本（按题目 id 去重，重复添加时更新快照与我的作答）。 */
export function addWrongQuestion(
  question: MathQuestion,
  options: AddWrongQuestionOptions = {}
): { ok: boolean; added: boolean; id: string } {
  const store = loadStore()
  const id = `w-math-${question.id}`
  const existing = store.items[id]
  const now = Date.now()
  const answer = answerAsText(question)
  const explain =
    question.explainSteps.map((step) => `${step.h ? `${step.h}：` : ''}${step.md}`).join('\n') ||
    question.explanation
  const item: WrongItem = {
    id,
    sub: 'math',
    created: existing?.created || now,
    ts: now,
    mastered: existing?.mastered || false,
    tries: existing?.tries || { n: 0, ok: 0 },
    src: {
      title: question.source || '数学题库',
      articleId: '',
      index: 0,
      topic: question.topic,
      chapter: question.chapter,
      tag: '',
      gene: '',
      from: 'math',
      photo: ''
    },
    snap: {
      stem: question.stem,
      options: question.options,
      answer,
      explain,
      type: question.type,
      raw: ''
    },
    my: options.my ?? existing?.my ?? '',
    right: options.right ?? answer,
    causes: options.causes ?? existing?.causes ?? [],
    due: existing?.due || dueOf(0, now),
    stage: existing?.stage ?? 0
  }
  store.items[id] = item
  return { ok: saveStore(store), added: !existing, id }
}
