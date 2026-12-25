/* 错题本数据模型：字段语义对齐旧版 kyWrongBook_v1，存储键由 store.ts 负责。 */

import { djb2 as hash } from '../../core/hash'
import { addDaysYmd, todayStr } from '../../core/date'

export { todayStr }

export type WrongSubject = 'math' | 'en'

export type WrongSource = {
  title: string
  articleId: string
  index: number
  topic: string
  chapter: string
  tag: string
  gene: string
  from: string
  photo: string
}

export type WrongSnapshot = {
  stem: string
  options: string[]
  answer: string
  explain: string
  type: string
  raw: string
}

export type WrongTries = { n: number; ok: number }

export type WrongItem = {
  id: string
  sub: WrongSubject
  created: number
  ts: number
  mastered: boolean
  tries: WrongTries
  src: WrongSource
  snap: WrongSnapshot
  my: string
  right: string
  causes: string[]
  due: string
  stage: number
}

export type WrongStore = { v: 1; items: Record<string, WrongItem> }

type Raw = Record<string, unknown>

export const STAGE_DAYS = [0, 1, 3, 7, 15]

export const CAUSES: Record<WrongSubject, string[]> = {
  math: [
    '审题错',
    '概念不清',
    '公式记错/记混',
    '计算粗心',
    '步骤跳步',
    '思路断',
    '方法选错',
    '单位/符号错',
    '图形或条件转化错',
    '时间不够',
    '蒙的',
    '知识点没学',
    '抄错',
    '检查不到位'
  ],
  en: [
    '词汇不认识',
    '长难句没读懂',
    '定位错',
    '选项混淆',
    '逻辑关系没理清',
    '作者态度判断错',
    '细节记错',
    '段落主旨抓错',
    '题目理解错',
    '先入为主',
    '没读完就选',
    '时间不够',
    '干扰项太像原文',
    '靠技巧蒙'
  ]
}

const SUBJECT_NAME: Record<WrongSubject, string> = {
  math: '数学',
  en: '英语'
}

const SUBJECT_SHORT: Record<WrongSubject, string> = {
  math: '数学',
  en: '英语'
}

const str = (value: unknown): string => (value == null ? '' : String(value).trim())

const asObject = (value: unknown): Raw | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : null

function pick(source: Raw, keys: string[]): unknown {
  for (const key of keys) {
    const value = source[key]
    if (value != null && value !== '') return value
  }
  return undefined
}

function num(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return 0
}


export function subjectName(sub: WrongSubject): string {
  return SUBJECT_NAME[sub]
}

export function subjectShort(sub: WrongSubject): string {
  return SUBJECT_SHORT[sub]
}

export function clampStage(value: unknown): number {
  const stage = Math.floor(num(value))
  return Math.min(STAGE_DAYS.length - 1, Math.max(0, stage))
}

export function dueOf(stage: number, ts?: number): string {
  /* 走日历加法而非毫秒加法：跨夏令时/时区切换日不会偏一天 */
  return addDaysYmd(todayStr(ts), STAGE_DAYS[clampStage(stage)])
}

export function stageText(item: WrongItem): string {
  return `复习阶段 ${item.stage + 1}/${STAGE_DAYS.length}`
}

export function itemTitle(item: WrongItem): string {
  const src = item.src
  if (item.sub === 'math') return src.title || src.chapter || src.topic || '数学错题'
  return src.title || src.articleId || src.tag || '英语错题'
}

/** 旧版错因带括号说明，按前缀归一到新清单；认不出的原样保留。 */
export function normalizeCauses(sub: WrongSubject, value: unknown): string[] {
  const allow = CAUSES[sub]
  const list = Array.isArray(value) ? value : value == null ? [] : [value]
  const out: string[] = []
  for (const entry of list) {
    const text = str(entry)
    if (!text) continue
    const matched = allow.find((cause) => cause === text || text.startsWith(cause) || cause.startsWith(text))
    const cause = matched || text
    if (!out.includes(cause)) out.push(cause)
  }
  return out
}

function normalizeOptions(value: unknown): string[] {
  const list = Array.isArray(value) ? value : value == null ? [] : [value]
  const out: string[] = []
  list.forEach((entry, index) => {
    let text = ''
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      text = str(pick(entry as Raw, ['text', 'value', 'label', 'content']))
    } else {
      text = str(entry)
    }
    if (!text) return
    const letter = 'ABCDEFGH'.charAt(index)
    if (letter) text = text.replace(new RegExp(`^${letter}\\s*[.．、,，:：)）]\\s*`), '')
    out.push(text)
  })
  return out
}

function answerText(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map((entry) => str(entry))
      .filter(Boolean)
      .join('；')
  }
  return str(value)
}

function normalizeTries(value: unknown): WrongTries {
  const source = asObject(value)
  if (!source) return { n: 0, ok: 0 }
  return {
    n: Math.max(0, Math.floor(num(source.n))),
    ok: Math.max(0, Math.floor(num(source.ok)))
  }
}

function normalizeDue(value: unknown, stage: number, ts: number): string {
  const text = str(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  return dueOf(stage, ts || Date.now())
}

/** 把旧版 / 手工 JSON 的一条记录归一成新的错题结构。 */
export function normalizeItem(input: unknown): WrongItem | null {
  const source = asObject(input)
  if (!source) return null

  const snapObject = asObject(source.snap)
  const snapSource = snapObject && Object.keys(snapObject).length ? snapObject : source
  const stem = str(pick(snapSource, ['stem', 'question'])) || str(pick(source, ['stem', 'question']))
  const rawId = str(source.id)
  if (!stem && !rawId) return null

  const rawSub = str(pick(source, ['sub', 'subject'])).toLowerCase()
  const sub: WrongSubject = rawSub.includes('en') || rawSub.includes('英') ? 'en' : 'math'
  const stage = clampStage(source.stage)
  const ts = num(source.ts) || num(source.created) || 0
  const created = num(source.created) || ts
  const src = asObject(source.src) ?? {}
  const answer = answerText(snapSource.answer)
  const causesSource = source.causes

  return {
    id: rawId || `w-${hash(`${sub}|${stem}`)}`,
    sub,
    created,
    ts,
    mastered: !!source.mastered,
    tries: normalizeTries(source.tries),
    src: {
      title: str(src.title),
      articleId: str(src.articleId),
      index: Math.max(0, Math.floor(num(src.index))),
      topic: str(src.topic),
      chapter: str(src.chapter),
      tag: str(src.tag),
      gene: str(src.gene),
      from: str(src.from),
      photo: str(src.photo)
    },
    snap: {
      stem,
      options: normalizeOptions(snapSource.options),
      answer,
      explain: str(pick(snapSource, ['explain', 'analysis'])),
      type: str(snapSource.type),
      raw: typeof snapSource.raw === 'string' ? snapSource.raw : ''
    },
    my: str(source.my),
    right: str(source.right) || answer,
    causes: normalizeCauses(sub, causesSource),
    due: normalizeDue(source.due, stage, ts),
    stage
  }
}

function isItemLike(value: unknown): boolean {
  const item = asObject(value)
  if (!item) return false
  return item.snap != null || item.stem != null || item.sub != null || item.mastered != null || item.due != null
}

function extractAt(value: unknown, depth: number): unknown[] {
  if (depth > 4) return []

  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return []
    try {
      return extractAt(JSON.parse(text) as unknown, depth + 1)
    } catch {
      return []
    }
  }

  if (Array.isArray(value)) return value

  const source = asObject(value)
  if (!source) return []

  for (const key of ['kyWrongBook_v1', 'kynext_wrongbook_v1', 'wrongbook', 'wrongBook']) {
    if (source[key] != null) {
      const nested = extractAt(source[key], depth + 1)
      if (nested.length) return nested
    }
  }

  const boxed = source.items
  if (Array.isArray(boxed)) return boxed
  if (typeof boxed === 'string') {
    const nested = extractAt(boxed, depth + 1)
    if (nested.length) return nested
  }
  if (boxed && typeof boxed === 'object') {
    const values = Object.values(boxed as Raw)
    if (values.length && values.every(isItemLike)) return values
  }

  for (const key of ['list', 'data', 'result']) {
    if (source[key] != null) {
      const nested = extractAt(source[key], depth + 1)
      if (nested.length) return nested
    }
  }

  const values = Object.values(source)
  if (values.length && values.every(isItemLike)) return values
  return []
}

/** 兼容：{items:{…}}、裸数组、{kyWrongBook_v1:'…'} 整包、id -> item 对象。 */
export function extractItems(value: unknown): unknown[] {
  return extractAt(value, 0)
}
