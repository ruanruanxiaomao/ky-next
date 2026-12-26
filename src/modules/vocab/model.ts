import { WORDS } from './data/words'
import { CEFR_LABELS, LEMMA_MIGRATION_MAP, VOCAB_CATEGORIES, VOCAB_FLAG } from './data/meta'
import { STOPWORDS } from './data/stopwords'
import { SIM_GROUPS, SYN_GROUPS } from './data/relations'
import { djb2 } from '../../core/hash'
import { addDaysYmd, todayStr } from '../../core/date'

export { todayStr }

export type SrsRecord = {
  s: number
  r: number
  i: number
  e: number
  due: string
  lapses: number
  last: string | null
  g: number
}

export type SrsMap = Record<string, SrsRecord>
export type RevLog = Record<string, number>
export type FavMap = Record<string, number>
export type NewLog = Record<string, Record<string, number>>

export type VocabData = {
  srs: SrsMap
  revLog: RevLog
  fav: FavMap
  newLog: NewLog
}

export type FilterKey = 'due' | 'all' | 'new' | 'learning' | 'mastered' | 'wrong' | 'fav'

export type WordInfo = {
  cn: string
  freq: number
  ipa: string
  flags: number
  rerank: number
  cefr: number
  category: string
}

export const KEYS = {
  srs: 'kynext_vocab_srs_v1',
  revLog: 'kynext_vocab_revlog_v1',
  fav: 'kynext_vocab_fav_v1',
  newLog: 'kynext_vocab_newlog_v1',
  plan: 'kynext_vocab_plan_v1'
} as const

export type VocabDeck = 'core' | 'beyond_ks3000' | 'all'
export type VocabPlanOrder = 'smart' | 'freq_core' | 'freq_desc' | 'random' | 'alpha'
export type VocabMixMode = 'review_first' | 'interleave' | 'new_first'

export type VocabPlan = {
  dailyNew: number
  dailyReview: number
  deck: VocabDeck
  order: VocabPlanOrder
  mixMode: VocabMixMode
  skipStopwords: boolean
  targetDate: string
}

export const DEFAULT_PLAN: VocabPlan = {
  dailyNew: 20,
  dailyReview: 80,
  deck: 'core',
  order: 'smart',
  mixMode: 'review_first',
  skipStopwords: true,
  targetDate: ''
}

const PLAN_ORDERS: VocabPlanOrder[] = ['smart', 'freq_core', 'freq_desc', 'random', 'alpha']
const PLAN_DECKS: VocabDeck[] = ['core', 'beyond_ks3000', 'all']
const PLAN_MODES: VocabMixMode[] = ['review_first', 'interleave', 'new_first']

export function normalizePlan(raw: unknown): VocabPlan {
  const obj = asObject(raw)
  if (!obj) return { ...DEFAULT_PLAN }
  return {
    dailyNew: intField(obj.dailyNew, DEFAULT_PLAN.dailyNew, 5, 200),
    dailyReview: intField(obj.dailyReview, DEFAULT_PLAN.dailyReview, 0, 500),
    deck: PLAN_DECKS.includes(obj.deck as VocabDeck) ? (obj.deck as VocabDeck) : DEFAULT_PLAN.deck,
    order: PLAN_ORDERS.includes(obj.order as VocabPlanOrder) ? (obj.order as VocabPlanOrder) : DEFAULT_PLAN.order,
    mixMode: PLAN_MODES.includes(obj.mixMode as VocabMixMode) ? (obj.mixMode as VocabMixMode) : DEFAULT_PLAN.mixMode,
    skipStopwords: typeof obj.skipStopwords === 'boolean' ? obj.skipStopwords : DEFAULT_PLAN.skipStopwords,
    targetDate: isDate(obj.targetDate) ? obj.targetDate : ''
  }
}

export function loadVocabPlan(): VocabPlan {
  return normalizePlan(readRaw(KEYS.plan))
}

export function saveVocabPlan(plan: VocabPlan): boolean {
  try {
    localStorage.setItem(KEYS.plan, JSON.stringify(plan))
    return true
  } catch {
    return false
  }
}

export const WORD_MAP = new Map<string, WordInfo>(
  WORDS.map(([w, cn, freq, ipa, flags, rerank, cefr, catId]) => [
    w,
    {
      cn,
      freq,
      ipa: ipa || '',
      flags,
      rerank,
      cefr,
      category: VOCAB_CATEGORIES[catId] || ''
    }
  ])
)

const relationInfo = (cn: string, ipa = ''): WordInfo => ({
  cn,
  freq: 0,
  ipa,
  flags: 0,
  rerank: 0,
  cefr: 0,
  category: ''
})

/** relations.ts 独有的形近/近义辨析词：可命中、可加入 SRS，但不混入 WORDS 主表统计。 */
export const RELATION_WORD_MAP = new Map<string, WordInfo>()
for (const group of SIM_GROUPS) {
  for (const item of group.g) {
    const key = item.w.toLowerCase()
    if (!WORD_MAP.has(key) && !RELATION_WORD_MAP.has(key)) {
      RELATION_WORD_MAP.set(key, relationInfo(item.cn, item.ipa || ''))
    }
  }
}
for (const group of SYN_GROUPS) {
  for (const item of group.s) {
    const key = item.w.toLowerCase()
    if (!WORD_MAP.has(key) && !RELATION_WORD_MAP.has(key)) {
      RELATION_WORD_MAP.set(key, relationInfo(item.cn))
    }
  }
}

export const CEFR_LABEL = (code: number): string => CEFR_LABELS[code] || ''
export function deckWords(deck: VocabDeck): string[] {
  if (deck === 'all') return WORDS.map(([word]) => word)
  const flag = deck === 'core' ? VOCAB_FLAG.CORE : VOCAB_FLAG.BEYOND_KS3000
  return WORDS.filter(([, , , , flags]) => (flags & flag) !== 0).map(([word]) => word)
}

const EB_STEPS = [1, 2, 4, 7, 15]

export function addDays(ymd: string, n: number): string {
  return addDaysYmd(ymd, n)
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
  return Number.isFinite(n) ? n : fallback
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

function intField(value: unknown, fallback: number, min: number, max: number): number {
  return clamp(Math.round(asNumber(value, fallback)), min, max)
}

function asObject(value: unknown): Record<string, unknown> | null {
  const parsed = typeof value === 'string' ? safeParse(value) : value
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  return parsed as Record<string, unknown>
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function normalizeRecord(raw: unknown): SrsRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const o = raw as Record<string, unknown>
  const known = ['s', 'r', 'i', 'e', 'due', 'lapses', 'last', 'g']
  if (!known.some((key) => key in o)) return null
  return {
    s: intField(o.s, 0, 0, 2),
    r: intField(o.r, 0, 0, 999),
    i: intField(o.i, 0, 0, 9999),
    e: clamp(asNumber(o.e, 2.5), 1.3, 2.8),
    due: isDate(o.due) ? o.due : '',
    lapses: intField(o.lapses, 0, 0, 9999),
    last: isDate(o.last) ? o.last : null,
    g: intField(o.g, 0, 0, 9999)
  }
}

function readSrs(value: unknown): SrsMap {
  const obj = asObject(value)
  const out: SrsMap = {}
  if (!obj) return out
  for (const [word, raw] of Object.entries(obj)) {
    const rec = normalizeRecord(raw)
    if (rec) {
      if (rec.s === 2) rec.due = ''
      out[word] = rec
    }
  }
  return out
}

function readRevLog(value: unknown): RevLog {
  const obj = asObject(value)
  const out: RevLog = {}
  if (!obj) return out
  for (const [date, raw] of Object.entries(obj)) {
    if (!isDate(date)) continue
    const n = Math.round(asNumber(raw, 0))
    if (n > 0) out[date] = n
  }
  return out
}

function readFav(value: unknown): FavMap {
  const obj = asObject(value)
  const out: FavMap = {}
  if (!obj) return out
  for (const [word, raw] of Object.entries(obj)) {
    if (raw) out[word] = 1
  }
  return out
}

function readNewLog(value: unknown): NewLog {
  const obj = asObject(value)
  const out: NewLog = {}
  if (!obj) return out
  for (const [date, raw] of Object.entries(obj)) {
    if (!isDate(date)) continue
    const day = asObject(raw)
    if (!day) continue
    const words: Record<string, number> = {}
    for (const word of Object.keys(day)) words[word] = 1
    if (Object.keys(words).length) out[date] = words
  }
  return out
}

export function migrateLemmaKeys(
  data: VocabData,
  map: Readonly<Record<string, string>> = LEMMA_MIGRATION_MAP
): boolean {
  let changed = false
  const rename = (oldKey: string): string => {
    const target = map[oldKey] || map[oldKey.toLowerCase()]
    return target && WORD_MAP.has(target) ? target : oldKey
  }
  for (const [oldKey, rec] of Object.entries({ ...data.srs })) {
    const target = rename(oldKey)
    if (target === oldKey) continue
    const existing = data.srs[target]
    if (!existing || isNewer(rec, existing)) data.srs[target] = rec
    delete data.srs[oldKey]
    changed = true
  }
  for (const oldKey of Object.keys({ ...data.fav })) {
    const target = rename(oldKey)
    if (target === oldKey) continue
    data.fav[target] = 1
    delete data.fav[oldKey]
    changed = true
  }
  for (const day of Object.values(data.newLog)) {
    for (const oldKey of Object.keys({ ...day })) {
      const target = rename(oldKey)
      if (target === oldKey) continue
      day[target] = 1
      delete day[oldKey]
      changed = true
    }
  }
  return changed
}

export function loadVocabData(): VocabData {
  const data: VocabData = {
    srs: readSrs(readRaw(KEYS.srs) ?? {}),
    revLog: readRevLog(readRaw(KEYS.revLog) ?? {}),
    fav: readFav(readRaw(KEYS.fav) ?? {}),
    newLog: readNewLog(readRaw(KEYS.newLog) ?? {})
  }
  const migrated = readRaw('kynext_vocab_migrated_v2')
  if (migrated !== '1') {
    const changed = migrateLemmaKeys(data)
    try {
      if (changed) {
        localStorage.setItem(KEYS.srs, JSON.stringify(data.srs))
        localStorage.setItem(KEYS.fav, JSON.stringify(data.fav))
        localStorage.setItem(KEYS.newLog, JSON.stringify(data.newLog))
      }
      localStorage.setItem('kynext_vocab_migrated_v2', '1')
    } catch {
      /* 本地存储不可用时下次启动再试 */
    }
  }
  return data
}

function readRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (safeParse(raw) ?? null) : null
  } catch {
    return null
  }
}

type AddWordResult = 'added' | 'exists' | 'unknown'

let vocabSyncHook: (() => void) | null = null

/** 保存成功后触发防抖同步钩子（由 mcp.ts 注入，避免 model 反向依赖网络层）。 */
export function setVocabSyncHook(hook: (() => void) | null): void {
  vocabSyncHook = hook
}

/** 将展示词形规范成 KY 内置词条名（含 relations.ts 辨析词）；不在词表中返回 null。 */
export function resolveVocabWord(raw: string): string | null {
  const clean = raw.trim().replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '')
  if (!clean) return null
  const lower = clean.toLowerCase()
  if (WORD_MAP.has(clean)) return clean
  if (WORD_MAP.has(lower)) return lower
  if (RELATION_WORD_MAP.has(lower)) return lower
  return WORDS.find(([entry]) => entry.toLowerCase() === lower)?.[0] ?? null
}

/** 划词加入词库：接受内置词表与辨析词表中的词，直接创建/保留学习记录并排入今日复习。 */
export function addWordToVocab(raw: string): AddWordResult {
  const word = resolveVocabWord(raw)
  if (!word) return 'unknown'
  const data = loadVocabData()
  const existing = data.srs[word]
  if (existing && existing.s > 0) return 'exists'
  data.srs[word] = {
    s: 1,
    r: 0,
    i: 1,
    e: 2.5,
    due: todayStr(),
    lapses: 0,
    last: null,
    g: 0
  }
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return 'added'
}

/** 切换收藏；返回切换后的收藏状态，词不在词表返回 null。 */
export function toggleWordFav(raw: string): boolean | null {
  const word = resolveVocabWord(raw)
  if (!word) return null
  const data = loadVocabData()
  if (data.fav[word]) delete data.fav[word]
  else data.fav[word] = 1
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return Boolean(data.fav[word])
}

/** 标为不认识：按 quality=0 记一次遗忘并重新排入今日复习。 */
export function markWordWrong(raw: string): boolean {
  const word = resolveVocabWord(raw)
  if (!word) return false
  const data = loadVocabData()
  applyReview(data, word, 0)
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return true
}

/** 标为已掌握（斩词）：s=2 且清空 due，永不再回到待复习队列。 */
export function markWordMastered(raw: string): boolean {
  const word = resolveVocabWord(raw)
  if (!word) return false
  const data = loadVocabData()
  const today = todayStr()
  const rec: SrsRecord = data.srs[word] ?? {
    s: 2,
    r: 0,
    i: 15,
    e: 2.5,
    due: '',
    lapses: 0,
    last: today,
    g: 0
  }
  rec.s = 2
  rec.lapses = 0
  rec.i = Math.max(rec.i, 15)
  rec.due = ''
  rec.last = today
  data.srs[word] = rec
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return true
}

/** 从已掌握恢复为学习中并排入今日复习。 */
export function unmarkWordMastered(raw: string): boolean {
  const word = resolveVocabWord(raw)
  if (!word) return false
  const data = loadVocabData()
  const today = todayStr()
  const rec: SrsRecord = data.srs[word] ?? {
    s: 1, r: 0, i: 1, e: 2.5, due: today, lapses: 0, last: today, g: 0
  }
  rec.s = 1
  rec.due = today
  data.srs[word] = rec
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return true
}

/** 批量斩词：一次落盘并触发一次防抖同步。 */
export function batchMarkMastered(words: string[]): number {
  const data = loadVocabData()
  const today = todayStr()
  let count = 0
  for (const raw of words) {
    const word = resolveVocabWord(raw)
    if (!word) continue
    const rec: SrsRecord = data.srs[word] ?? {
      s: 2, r: 0, i: 15, e: 2.5, due: '', lapses: 0, last: today, g: 0
    }
    rec.s = 2
    rec.lapses = 0
    rec.i = Math.max(rec.i, 15)
    rec.due = ''
    rec.last = today
    data.srs[word] = rec
    count += 1
  }
  if (count && !saveVocabData(data)) throw new Error('保存失败：本机存储已满')
  return count
}

/** 单步撤销：完整还原某词的状态与收藏。 */
export function restoreWordSnapshot(
  word: string,
  prevRec: SrsRecord | undefined,
  prevFav: boolean
): void {
  const data = loadVocabData()
  if (prevRec) data.srs[word] = prevRec
  else delete data.srs[word]
  if (prevFav) data.fav[word] = 1
  else delete data.fav[word]
  if (!saveVocabData(data)) throw new Error('保存失败：本机存储已满')
}

/** 评分按钮的下次间隔预览文案。 */
export function previewReviewIntervals(rec: SrsRecord | undefined): Record<'0' | '1' | '2' | 'K', string> {
  if (rec?.s === 2) return { '0': '本轮重现', '1': '1 天后', '2': '已掌握', K: '已掌握' }
  const next = (quality: 1 | 2): string => {
    const r = (rec?.r ?? 0) + 1
    const e = rec?.e ?? 2.5
    let step = EB_STEPS[Math.min(r - 1, EB_STEPS.length - 1)]
    if (quality === 1) step = Math.max(1, Math.floor(step / 2))
    step = Math.max(1, Math.round(step * (e / 2.5)))
    return r >= 5 && step >= 15 ? '→ 已掌握' : `${step} 天后`
  }
  return { '0': '本轮重现', '1': next(1), '2': next(2), K: '斩词 · 不再复习' }
}

export function saveVocabData(data: VocabData): boolean {
  /* 四键先备好字符串，写到一半失败则把已写键回滚到旧值，避免新旧快照混写 */
  const entries: Array<[string, string]> = [
    [KEYS.srs, JSON.stringify(data.srs)],
    [KEYS.revLog, JSON.stringify(data.revLog)],
    [KEYS.fav, JSON.stringify(data.fav)],
    [KEYS.newLog, JSON.stringify(data.newLog)]
  ]
  const previous = new Map<string, string | null>()
  const written: string[] = []
  try {
    for (const [key] of entries) previous.set(key, localStorage.getItem(key))
    for (const [key, value] of entries) {
      localStorage.setItem(key, value)
      written.push(key)
    }
    vocabSyncHook?.()
    return true
  } catch {
    for (const key of written) {
      try {
        const old = previous.get(key)
        if (old == null) localStorage.removeItem(key)
        else localStorage.setItem(key, old)
      } catch {
        /* 回滚也失败时只能放弃 */
      }
    }
    return false
  }
}

/** quality: 0 不认识 / 1 模糊 / 2 认识 */
export function applyReview(data: VocabData, word: string, quality: 0 | 1 | 2): void {
  const today = todayStr()
  const rec: SrsRecord = data.srs[word] ?? {
    s: 0,
    r: 0,
    i: 0,
    e: 2.5,
    due: '',
    lapses: 0,
    last: null,
    g: 0
  }
  const wasNew = rec.s === 0

  if (quality === 0) {
    rec.lapses += 1
    rec.g = 0
    rec.r = 0
    rec.i = 1
    rec.e = Math.max(1.3, rec.e - 0.2)
    rec.s = 1
  } else {
    rec.r += 1
    if (rec.s === 0) rec.s = 1
    let step = EB_STEPS[Math.min(rec.r - 1, EB_STEPS.length - 1)]
    if (quality === 1) step = Math.max(1, Math.floor(step / 2))
    else rec.g += 1
    step = Math.max(1, Math.round(step * ((rec.e || 2.5) / 2.5)))
    rec.i = step
    if (quality === 2) rec.e = Math.min(2.8, rec.e + 0.1)
    if (rec.r >= 5 && rec.i >= 15) rec.s = 2
  }

  rec.last = today
  rec.due = rec.s === 2 ? '' : addDays(today, rec.i)
  data.srs[word] = rec
  data.revLog[today] = (data.revLog[today] || 0) + 1
  if (wasNew) {
    if (!data.newLog[today]) data.newLog[today] = {}
    data.newLog[today][word] = 1
  }
}

export type WordStatus = 'new' | 'learning' | 'mastered'

export function recordStatus(rec: SrsRecord | undefined): WordStatus {
  if (!rec || rec.s === 0) return 'new'
  return rec.s === 2 ? 'mastered' : 'learning'
}

export function isWrong(rec: SrsRecord | undefined): boolean {
  if (!rec) return false
  return rec.lapses > 0 || (rec.s === 1 && rec.r === 0)
}

export type Stats = {
  total: number
  learning: number
  mastered: number
  due: number
  wrong: number
}

export function computeStats(data: VocabData, today: string, deck: VocabDeck = 'all'): Stats {
  const scope = deck === 'all' ? null : new Set(deckWords(deck))
  let learning = 0
  let mastered = 0
  let due = 0
  let wrong = 0
  for (const [word, rec] of Object.entries(data.srs)) {
    if (scope && !scope.has(word)) continue
    if (rec.s === 1) learning += 1
    else if (rec.s === 2) mastered += 1
    if (rec.s === 1 && rec.due && rec.due <= today) due += 1
    if (isWrong(rec)) wrong += 1
  }
  return { total: deck === 'all' ? WORDS.length : deckWords(deck).length, learning, mastered, due, wrong }
}

export type CurveBucket = { label: string; count: number }

/** 记忆阶段分布：按当前复习间隔归到 1 / 2 / 4 / 7 / 15 天档 */
export function memoryCurve(data: VocabData, deck: VocabDeck = 'all'): CurveBucket[] {
  const buckets: CurveBucket[] = [
    { label: '1 天', count: 0 },
    { label: '2 天', count: 0 },
    { label: '4 天', count: 0 },
    { label: '7 天', count: 0 },
    { label: '15 天+', count: 0 }
  ]
  const scope = deck === 'all' ? null : new Set(deckWords(deck))
  for (const [word, rec] of Object.entries(data.srs)) {
    if (scope && !scope.has(word)) continue
    if (rec.s <= 0) continue
    const interval = rec.i
    if (interval <= 1) buckets[0].count += 1
    else if (interval <= 2) buckets[1].count += 1
    else if (interval <= 4) buckets[2].count += 1
    else if (interval <= 7) buckets[3].count += 1
    else buckets[4].count += 1
  }
  return buckets
}

export type ReviewDay = { date: string; label: string; count: number }

/** 最近 N 天复习量，按时间从旧到新 */
export function reviewHistory(data: VocabData, days = 14): ReviewDay[] {
  const today = todayStr()
  const out: ReviewDay[] = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i)
    out.push({ date, label: date.slice(8), count: data.revLog[date] || 0 })
  }
  return out
}

/** 连续学习天数：今天没复习就从昨天往前算 */
export function studyStreak(data: VocabData): number {
  let cursor = todayStr()
  if (!(data.revLog[cursor] > 0)) cursor = addDays(cursor, -1)
  let streak = 0
  while ((data.revLog[cursor] || 0) > 0) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function totalReviews(data: VocabData): number {
  return Object.values(data.revLog).reduce((sum, count) => sum + (count || 0), 0)
}

export function selectWords(
  data: VocabData,
  filter: FilterKey,
  query: string,
  today: string,
  plan: VocabPlan = loadVocabPlan()
): string[] {
  const q = query.trim().toLowerCase()
  const scope = plan.deck === 'all' ? null : new Set(deckWords(plan.deck))
  const out: string[] = []
  for (const [word, cn] of WORDS) {
    if (scope && !scope.has(word)) continue
    if (q && !word.toLowerCase().includes(q) && !cn.toLowerCase().includes(q)) continue
    if (plan.skipStopwords && !q && (filter === 'all' || filter === 'new') && STOPWORDS.has(word.toLowerCase())) {
      continue
    }
    const rec = data.srs[word]
    if (filter === 'due' && !(rec && rec.s === 1 && rec.due && rec.due <= today)) continue
    if (filter === 'new' && rec && rec.s !== 0) continue
    if (filter === 'learning' && !(rec && rec.s === 1)) continue
    if (filter === 'mastered' && !(rec && rec.s === 2)) continue
    if (filter === 'wrong' && !isWrong(rec)) continue
    if (filter === 'fav' && !data.fav[word]) continue
    out.push(word)
  }
  if (filter === 'due') {
    out.sort((a, b) => (data.srs[a]?.due || '').localeCompare(data.srs[b]?.due || ''))
  } else if (filter === 'wrong') {
    out.sort((a, b) => (data.srs[b]?.lapses || 0) - (data.srs[a]?.lapses || 0))
  } else if (plan.order === 'smart') {
    out.sort((a, b) => (WORD_MAP.get(a)?.rerank || 0) - (WORD_MAP.get(b)?.rerank || 0))
  }
  return out
}

/** 今日队列：到期复习（按到期日）+ 新词配额 */
export type PlanProgress = {
  learnedNewToday: number
  reviewedToday: number
  dueCount: number
  remainingNew: number
  remainingReview: number
}

export function planProgress(data: VocabData, today: string, plan: VocabPlan = loadVocabPlan()): PlanProgress {
  const learnedNewToday = Object.keys(data.newLog[today] ?? {}).length
  const reviewedToday = Math.max(0, (data.revLog[today] || 0) - learnedNewToday)
  const scope = plan.deck === 'all' ? null : new Set(deckWords(plan.deck))
  const dueCount = Object.entries(data.srs).filter(
    ([word, rec]) =>
      (!scope || scope.has(word)) && rec.s === 1 && !!rec.due && rec.due <= today
  ).length
  return {
    learnedNewToday,
    reviewedToday,
    dueCount,
    remainingNew: Math.max(0, plan.dailyNew - learnedNewToday),
    remainingReview: plan.dailyReview > 0 ? Math.max(0, plan.dailyReview - reviewedToday) : Infinity
  }
}

export function todayQueue(
  data: VocabData,
  today: string,
  plan: VocabPlan = loadVocabPlan()
): string[] {
  const progress = planProgress(data, today, plan)
  const scope = plan.deck === 'all' ? null : new Set(deckWords(plan.deck))
  const review = Object.keys(data.srs)
    .filter((word) => {
      const rec = data.srs[word]
      return (!scope || scope.has(word)) && rec.s === 1 && !!rec.due && rec.due <= today
    })
    .sort((a, b) => {
      const ra = data.srs[a]
      const rb = data.srs[b]
      return Number(rb.lapses > 0) - Number(ra.lapses > 0) ||
        (ra.due || '').localeCompare(rb.due || '')
    })
    .slice(0, progress.remainingReview === Infinity ? undefined : progress.remainingReview)

  let candidates = WORDS
    .filter(([word, , , , flags]) => (scope ? scope.has(word) : (flags & (VOCAB_FLAG.CORE | VOCAB_FLAG.BEYOND_KS3000)) !== 0))
    .map(([word, , freq, , , rerank]) => ({ word, freq, rerank }))
    .filter(({ word }) => {
      const rec = data.srs[word]
      return (!rec || rec.s === 0) && (!plan.skipStopwords || !STOPWORDS.has(word.toLowerCase()))
    })
  if (plan.order === 'smart') {
    candidates = candidates.sort((a, b) => a.rerank - b.rerank)
  } else if (plan.order === 'freq_core' || plan.order === 'freq_desc') {
    candidates = candidates.sort((a, b) => b.freq - a.freq)
  } else if (plan.order === 'alpha') {
    candidates = candidates.sort((a, b) => a.word.localeCompare(b.word))
  } else {
    candidates = candidates.sort((a, b) => djb2(a.word + today).localeCompare(djb2(b.word + today)))
  }
  const fresh = candidates.slice(0, progress.remainingNew).map((item) => item.word)

  if (plan.mixMode === 'new_first') return fresh.concat(review)
  if (plan.mixMode === 'interleave') {
    const out: string[] = []
    let ri = 0
    let fi = 0
    while (ri < review.length || fi < fresh.length) {
      for (let k = 0; k < 3 && ri < review.length; k += 1) out.push(review[ri++])
      if (fi < fresh.length) out.push(fresh[fi++])
    }
    return out
  }
  return review.concat(fresh)
}

export type SentRecord = { ok: number; n: number; ts: number }
export type SentMap = Record<string, SentRecord>

export const SENT_KEY = 'kynext_vocab_sent_v1'

export const sentenceHash = djb2

function readSent(value: unknown): SentMap {
  const obj = asObject(value)
  const out: SentMap = {}
  if (!obj) return out
  for (const [hash, raw] of Object.entries(obj)) {
    const rec = asObject(raw)
    if (!rec) continue
    const n = Math.max(0, Math.round(asNumber(rec.n, 0)))
    const ok = Math.min(n, Math.max(0, Math.round(asNumber(rec.ok, 0))))
    const ts = Math.max(0, Math.round(asNumber(rec.ts, 0)))
    if (!n && !ok) continue
    out[hash] = { ok, n, ts }
  }
  return out
}

export function loadSentRecords(): SentMap {
  return readSent(readRaw(SENT_KEY) ?? {})
}

/** 自评后累加该句的 ok / n 并刷新时间戳；返回是否成功写入 */
export function recordSentResult(map: SentMap, hash: string, ok: boolean): boolean {
  const prev = map[hash] ?? { ok: 0, n: 0, ts: 0 }
  map[hash] = { ok: prev.ok + (ok ? 1 : 0), n: prev.n + 1, ts: Date.now() }
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(map))
    return true
  } catch {
    return false
  }
}

export type ImportBundle = {
  srs: SrsMap
  revLog: RevLog
  fav: FavMap
  newLog: NewLog
  plan?: VocabPlan
}

/** 兼容旧版整包 {gr_srs_v1:{...}, ...}（值可能是 JSON 字符串）、新键整包或直接 SRS 对象 */
export function parseImport(text: string): ImportBundle {
  const parsed = safeParse(text)
  const root = asObject(parsed)
  if (!root) throw new Error('不是合法的 JSON 文件')

  const pick = (names: string[]): unknown => {
    for (const name of names) if (root[name] !== undefined) return root[name]
    return undefined
  }

  let srs = readSrs(pick(['gr_srs_v1', KEYS.srs, 'srs']))
  const revLog = readRevLog(pick(['gr_revlog_v1', KEYS.revLog, 'revlog']))
  const fav = readFav(pick(['gr_fav_v1', KEYS.fav, 'fav']))
  const newLog = readNewLog(pick(['gr_newlog_v1', KEYS.newLog, 'newlog']))
  const rawPlan = pick([KEYS.plan, 'plan'])
  const plan = rawPlan ? normalizePlan(rawPlan) : undefined

  if (!Object.keys(srs).length) srs = readSrs(root)

  if (
    !Object.keys(srs).length &&
    !Object.keys(revLog).length &&
    !Object.keys(fav).length &&
    !Object.keys(newLog).length &&
    !plan
  ) {
    throw new Error('没识别到词库数据：需要 SRS 记录')
  }
  return { srs, revLog, fav, newLog, ...(plan ? { plan } : {}) }
}

function isNewer(candidate: SrsRecord, current: SrsRecord): boolean {
  const a = candidate.last || ''
  const b = current.last || ''
  if (a !== b) return a > b
  if (candidate.s !== current.s) return candidate.s > current.s
  if (candidate.r !== current.r) return candidate.r > current.r
  return candidate.lapses > current.lapses
}

export type MergeResult = { added: number; updated: number; favAdded: number }

/** 合并导入：单词只补缺、同日复习数取较大值、收藏取并集 */
export function mergeImport(current: VocabData, incoming: ImportBundle): MergeResult {
  let added = 0
  let updated = 0

  for (const [word, rec] of Object.entries(incoming.srs)) {
    const existing = current.srs[word]
    if (!existing) {
      current.srs[word] = rec
      added += 1
    } else if (isNewer(rec, existing)) {
      current.srs[word] = rec
      updated += 1
    }
  }

  for (const [date, count] of Object.entries(incoming.revLog)) {
    current.revLog[date] = Math.max(current.revLog[date] || 0, count)
  }

  let favAdded = 0
  for (const word of Object.keys(incoming.fav)) {
    if (!current.fav[word]) {
      current.fav[word] = 1
      favAdded += 1
    }
  }

  for (const [date, words] of Object.entries(incoming.newLog)) {
    if (!current.newLog[date]) current.newLog[date] = {}
    for (const word of Object.keys(words)) current.newLog[date][word] = 1
  }
  if (incoming.plan) saveVocabPlan(incoming.plan)

  return { added, updated, favAdded }
}

export function exportVocab(data: VocabData, plan: VocabPlan = loadVocabPlan()): string {
  return JSON.stringify(
    {
      app: 'ky-next',
      exportedAt: new Date().toISOString(),
      [KEYS.srs]: data.srs,
      [KEYS.revLog]: data.revLog,
      [KEYS.fav]: data.fav,
      [KEYS.newLog]: data.newLog,
      [KEYS.plan]: plan
    },
    null,
    2
  )
}

/** 空数据时的示例进度：混合已掌握 / 学习中 / 到期 / 错词 / 收藏 */
export function seedSample(data: VocabData, today: string): number {
  const picks = WORDS.slice(0, 14)
  const plans: Array<{
    s: number
    r: number
    i: number
    e: number
    dueOffset: number
    lapses: number
    lastOffset: number
    g: number
  }> = [
    { s: 2, r: 6, i: 30, e: 2.7, dueOffset: 30, lapses: 0, lastOffset: -20, g: 3 },
    { s: 2, r: 5, i: 15, e: 2.6, dueOffset: -1, lapses: 0, lastOffset: -20, g: 2 },
    { s: 1, r: 4, i: 15, e: 2.5, dueOffset: 10, lapses: 0, lastOffset: -5, g: 2 },
    { s: 1, r: 3, i: 7, e: 2.4, dueOffset: 0, lapses: 0, lastOffset: -7, g: 2 },
    { s: 1, r: 2, i: 4, e: 2.3, dueOffset: 0, lapses: 0, lastOffset: -4, g: 1 },
    { s: 1, r: 1, i: 2, e: 2.2, dueOffset: -1, lapses: 0, lastOffset: -3, g: 1 },
    { s: 1, r: 0, i: 1, e: 2.1, dueOffset: 0, lapses: 1, lastOffset: -1, g: 0 },
    { s: 1, r: 0, i: 1, e: 1.9, dueOffset: -1, lapses: 2, lastOffset: -2, g: 0 },
    { s: 1, r: 1, i: 2, e: 2.4, dueOffset: 0, lapses: 1, lastOffset: -3, g: 1 },
    { s: 2, r: 7, i: 30, e: 2.8, dueOffset: 30, lapses: 0, lastOffset: -15, g: 4 }
  ]

  let added = 0
  picks.forEach(([word], idx) => {
    if (data.srs[word]) return
    const plan = plans[idx % plans.length]
    data.srs[word] = {
      s: plan.s,
      r: plan.r,
      i: plan.i,
      e: plan.e,
      due: addDays(today, plan.dueOffset),
      lapses: plan.lapses,
      last: addDays(today, plan.lastOffset),
      g: plan.g
    }
    added += 1
  })

  for (const idx of [0, 6, 8]) {
    const word = picks[idx]?.[0]
    if (word && !data.fav[word]) data.fav[word] = 1
  }

  return added
}
