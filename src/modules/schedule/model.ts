/* 课表数据模型：字段语义对齐旧版 kySched_v1，存储与导入由 store.ts 负责。 */

import { djb2 } from '../../core/hash'
import { addDays, pad2, parseYmd, startOfDay, ymd } from '../../core/date'

export { addDays, parseYmd, startOfDay, ymd }

export type Period = {
  n: number
  start: string
  end: string
}

export type WeekRange = [number, number, number?]

export type Course = {
  id: string
  name: string
  weekday: number
  periods: number[]
  weeks: WeekRange[]
  room: string
  teacher: string
  type: string
}

export type ScheduleData = {
  v: number
  semester: string
  week1Monday: string
  weekOffset: number
  periods: Period[]
  courses: Course[]
  practice: unknown[]
}

export const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

export const COURSE_TYPES = ['讲课', '实验', '实践', '上机', '讨论', '自习']

export const DEFAULT_WEEK1 = '2026-09-07'

export const MAX_WEEK = 30

export const FALLBACK_PERIODS: Period[] = [
  { n: 1, start: '08:00', end: '08:45' },
  { n: 2, start: '09:00', end: '09:40' },
  { n: 3, start: '10:10', end: '10:55' },
  { n: 4, start: '11:05', end: '11:50' },
  { n: 5, start: '14:00', end: '14:45' },
  { n: 6, start: '14:55', end: '15:40' },
  { n: 7, start: '16:00', end: '16:45' },
  { n: 8, start: '16:55', end: '17:40' },
  { n: 9, start: '18:15', end: '19:00' },
  { n: 10, start: '19:10', end: '19:55' },
  { n: 11, start: '20:05', end: '20:50' },
  { n: 12, start: '21:00', end: '21:45' },
  { n: 13, start: '21:55', end: '22:40' },
  { n: 14, start: '22:50', end: '23:35' }
]

const DAY_MS = 86400000

type Raw = Record<string, unknown>

function text(value: unknown): string {
  return value == null ? '' : String(value).trim()
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value)
  if (typeof value === 'string' && /^\s*\d+\s*$/.test(value)) return parseInt(value, 10)
  return null
}

export function defaultPeriods(): Period[] {
  return FALLBACK_PERIODS.map((period) => ({ ...period }))
}



export function todayWeekday(date: Date = new Date()): number {
  const day = date.getDay()
  return day === 0 ? 7 : day
}

export function weekOf(date: Date, data: ScheduleData): number {
  const week1 = parseYmd(data.week1Monday) || parseYmd(DEFAULT_WEEK1) || new Date(2026, 8, 7)
  const days = Math.round((startOfDay(date).getTime() - startOfDay(week1).getTime()) / DAY_MS)
  return Math.floor(days / 7) + 1 + (data.weekOffset || 0)
}

export function weekStart(week: number, data: ScheduleData): Date {
  const week1 = parseYmd(data.week1Monday) || parseYmd(DEFAULT_WEEK1) || new Date(2026, 8, 7)
  const offset = week - 1 - (data.weekOffset || 0)
  return addDays(startOfDay(week1), offset * 7)
}

export function dateOf(week: number, weekday: number, data: ScheduleData): Date {
  return addDays(weekStart(week, data), weekday - 1)
}

export function formatMonthDay(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function formatShortDate(date: Date): string {
  return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function maxPeriod(periods: Period[]): number {
  let max = 0
  for (const period of periods) {
    if (period.n > max) max = period.n
  }
  return max
}

export function normalizeWeekday(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const n = Math.trunc(value)
    if (n === 0) return 7
    if (n >= 1 && n <= 7) return n
  }

  const valueText = text(value)
  if (!valueText) return 0

  if (/^\d+$/.test(valueText)) {
    const n = parseInt(valueText, 10)
    if (n === 0) return 7
    if (n >= 1 && n <= 7) return n
  }

  const cn = valueText.replace(/^星期/, '').replace(/^周/, '').replace(/^礼拜/, '')
  const map: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 }
  if (map[cn]) return map[cn]

  if (/^mon/i.test(valueText)) return 1
  if (/^tue/i.test(valueText)) return 2
  if (/^wed/i.test(valueText)) return 3
  if (/^thu/i.test(valueText)) return 4
  if (/^fri/i.test(valueText)) return 5
  if (/^sat/i.test(valueText)) return 6
  if (/^sun/i.test(valueText)) return 7

  for (const key of Object.keys(map)) {
    if (valueText.includes(`星期${key}`) || valueText.includes(`周${key}`)) return map[key]
  }
  return 0
}

export function normalizePeriods(value: unknown): Period[] {
  const out: Period[] = []
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!item || typeof item !== 'object') continue
      const raw = item as Raw
      const n = toInt(raw.n)
      if (n == null || n < 1) continue
      const fallback = FALLBACK_PERIODS.find((period) => period.n === n)
      out.push({
        n,
        start: text(raw.start) || fallback?.start || '',
        end: text(raw.end) || fallback?.end || ''
      })
    }
  }
  if (!out.length) return defaultPeriods()

  out.sort((a, b) => a.n - b.n)
  const seen = new Set<number>()
  return out.filter((period) => {
    if (seen.has(period.n)) return false
    seen.add(period.n)
    return true
  })
}

export function normalizePeriodList(value: unknown, periods: Period[]): number[] {
  const items = Array.isArray(value) ? value : value == null || value === '' ? [] : [value]
  const max = maxPeriod(periods)
  const out = new Set<number>()
  const add = (n: number): void => {
    if (n >= 1 && n <= max) out.add(n)
  }

  for (const item of items) {
    if (Array.isArray(item)) {
      const first = toInt(item[0])
      const last = toInt(item[1])
      if (first == null) continue
      const end = last == null ? first : last
      for (let n = Math.min(first, end); n <= Math.max(first, end); n += 1) add(n)
      continue
    }

    if (typeof item === 'number') {
      const n = toInt(item)
      if (n != null) add(n)
      continue
    }

    const itemText = text(item)
    if (!itemText) continue

    let matchedRange = false
    const rangeRe = /(\d{1,2})\s*[-–~至到]\s*(\d{1,2})/g
    let range: RegExpExecArray | null = null
    while ((range = rangeRe.exec(itemText))) {
      const first = parseInt(range[1], 10)
      const last = parseInt(range[2], 10)
      for (let n = Math.min(first, last); n <= Math.max(first, last); n += 1) add(n)
      matchedRange = true
    }
    if (matchedRange) continue

    const single = itemText.match(/^\s*第?\s*(\d{1,2})\s*节?\s*$/)
    if (single) {
      add(parseInt(single[1], 10))
      continue
    }

    const times = itemText.match(/(\d{1,2}):(\d{2})\s*[-–~至]\s*(\d{1,2}):(\d{2})/)
    if (times) {
      const startText = `${pad2(Number(times[1]))}:${times[2]}`
      const endText = `${pad2(Number(times[3]))}:${times[4]}`
      const startPeriod = periods.find(
        (period) => period.start && period.start <= startText && startText < (period.end || '24:00')
      )
      if (startPeriod) add(startPeriod.n)
      const endPeriod = periods.find(
        (period) => period.start && period.start <= endText && endText <= (period.end || '24:00')
      )
      if (endPeriod) add(endPeriod.n)
    }
  }

  return Array.from(out).sort((a, b) => a - b)
}

function makeWeekRange(first: number, last: number, step: number): WeekRange {
  let start = Math.min(MAX_WEEK, Math.max(1, Math.trunc(first) || 1))
  let end = Math.min(MAX_WEEK, Math.max(1, Math.trunc(last) || start))
  if (start > end) {
    const swap = start
    start = end
    end = swap
  }
  const size = Number.isFinite(step) ? Math.max(1, Math.trunc(step)) : 1
  return size > 1 ? [start, end, size] : [start, end]
}

function weeksFromText(value: string): WeekRange[] {
  const out: WeekRange[] = []
  const rangeRe = /(\d{1,2})\s*[-–~至到]\s*(\d{1,2})/g
  let range: RegExpExecArray | null = null
  let rest = value
  while ((range = rangeRe.exec(value))) {
    out.push(makeWeekRange(parseInt(range[1], 10), parseInt(range[2], 10), 1))
    rest = rest.replace(range[0], ' ')
  }
  const singleRe = /\d{1,2}/g
  let single: RegExpExecArray | null = null
  while ((single = singleRe.exec(rest))) {
    const week = parseInt(single[0], 10)
    out.push(makeWeekRange(week, week, 1))
  }
  return out
}

export function normalizeWeeks(value: unknown): WeekRange[] {
  if (value == null) return []
  const list = Array.isArray(value) ? value : [value]

  if (list.length >= 2 && list.length <= 3 && list.every((item) => typeof item === 'number')) {
    const first = Number(list[0])
    const last = Number(list[1])
    const step = list.length === 3 ? Number(list[2]) : 1
    return [makeWeekRange(first, last, step)]
  }

  const out: WeekRange[] = []
  for (const item of list) {
    if (Array.isArray(item)) {
      const first = toInt(item[0])
      if (first == null) continue
      const last = toInt(item[1])
      const step = toInt(item[2])
      out.push(makeWeekRange(first, last == null ? first : last, step == null ? 1 : step))
      continue
    }

    if (typeof item === 'number') {
      const week = toInt(item)
      if (week != null) out.push(makeWeekRange(week, week, 1))
      continue
    }

    const itemText = text(item)
    if (itemText) out.push(...weeksFromText(itemText))
  }

  const seen = new Set<string>()
  const unique = out.filter((range) => {
    const key = range.join('-')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  unique.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  return unique
}

export function parseWeeksInput(value: string): WeekRange[] {
  const out: WeekRange[] = []
  const tokens = value.split(/[,，;；\s]+/).filter(Boolean)

  for (const token of tokens) {
    const range = /^(\d{1,2})\s*[-–~至到]\s*(\d{1,2})(?:\s*[/／]\s*(\d{1,2}))?$/.exec(token)
    if (range) {
      out.push(makeWeekRange(parseInt(range[1], 10), parseInt(range[2], 10), range[3] ? parseInt(range[3], 10) : 1))
      continue
    }
    const single = /^(\d{1,2})(?:\s*[/／]\s*(\d{1,2}))?$/.exec(token)
    if (single) {
      const week = parseInt(single[1], 10)
      out.push(makeWeekRange(week, week, single[2] ? parseInt(single[2], 10) : 1))
    }
  }

  return out
}

export function weeksText(weeks: WeekRange[]): string {
  const parts = weeks.map(([start, end, step]) => {
    const base = start === end ? String(start) : `${start}-${end}`
    if (step && step > 1) {
      if (step === 2) return `${base}（${start % 2 === 1 ? '单' : '双'}周）`
      return `${base}（每${step}周）`
    }
    return base
  })
  return parts.length ? `${parts.join('、')}周` : '未填周次'
}

export function periodsText(periods: number[]): string {
  const sorted = [...periods].sort((a, b) => a - b)
  if (!sorted.length) return '未定'
  if (sorted.length === 1) return String(sorted[0])
  const consecutive = sorted.every((n, index) => index === 0 || n === sorted[index - 1] + 1)
  return consecutive ? `${sorted[0]}-${sorted[sorted.length - 1]}` : sorted.join('、')
}

export function courseClientKey(course: Course): string {
  return `${course.name.trim()}|${course.weekday}|${[...course.periods].sort((a, b) => a - b).join(',')}`
}

export function courseActiveIn(course: Course, week: number): boolean {
  return course.weeks.some(([start, end, step]) => {
    if (week < start || week > end) return false
    const size = step && step > 1 ? step : 1
    return (week - start) % size === 0
  })
}

const hashText = djb2

function makeCourseId(name: string, weekday: number, periods: number[]): string {
  return `c-${hashText(`${name}|${weekday}|${periods.join(',')}`)}`
}

export function normalizeCourse(value: unknown, periods: Period[]): Course | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Raw
  const name = text(raw.name ?? raw.course ?? raw.title ?? raw.subject)
  if (!name) return null

  const weekday = normalizeWeekday(raw.weekday ?? raw.day ?? raw.week) || 1
  let periodList = normalizePeriodList(raw.periods ?? raw.period ?? raw.section ?? raw.time, periods)
  if (!periodList.length) {
    const max = maxPeriod(periods)
    periodList = max >= 2 ? [1, 2] : [1]
  }

  const weeks = normalizeWeeks(raw.weeks ?? raw.weekRange ?? raw.weeksText ?? raw.week)
  const type = text(raw.type ?? raw.kind) || '讲课'
  const id = text(raw.id) || makeCourseId(name, weekday, periodList)

  return {
    id,
    name,
    weekday,
    periods: periodList,
    weeks: weeks.length ? weeks : [[1, 16] as WeekRange],
    room: text(raw.room ?? raw.location ?? raw.place),
    teacher: text(raw.teacher ?? raw.instructor),
    type
  }
}

/* 兼容 {kySched_v1: "…"}、{data: {courses:[…]}} 与 JSON 字符串 */
export function unwrapScheduleValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return null
  if (typeof value === 'string') {
    const raw = value.trim()
    if (!raw) return null
    try {
      return unwrapScheduleValue(JSON.parse(raw), depth + 1)
    } catch {
      return null
    }
  }
  if (!value || typeof value !== 'object') return value

  const raw = value as Raw
  if ('kySched_v1' in raw) return unwrapScheduleValue(raw.kySched_v1, depth + 1)
  if ('data' in raw) {
    const inner = raw.data
    if (Array.isArray(inner)) return unwrapScheduleValue(inner, depth + 1)
    if (inner && typeof inner === 'object' && Array.isArray((inner as Raw).courses)) {
      return unwrapScheduleValue(inner, depth + 1)
    }
  }
  return raw
}

export function normalizeSchedule(value: unknown): ScheduleData | null {
  const raw = unwrapScheduleValue(value)
  if (!raw) return null

  let coursesRaw: unknown[] | null = null
  let object: Raw | null = null
  if (Array.isArray(raw)) {
    coursesRaw = raw
  } else if (typeof raw === 'object') {
    object = raw as Raw
    if (Array.isArray(object.courses)) coursesRaw = object.courses
  }
  if (!coursesRaw) return null

  const periods = normalizePeriods(object ? object.periods : null)
  const courses: Course[] = []
  for (const item of coursesRaw) {
    const course = normalizeCourse(item, periods)
    if (course) courses.push(course)
  }

  const week1 = object ? text(object.week1Monday) : ''
  return {
    v: 1,
    semester: object ? text(object.semester) : '',
    week1Monday: parseYmd(week1) ? week1 : DEFAULT_WEEK1,
    weekOffset:
      object && typeof object.weekOffset === 'number' && Number.isFinite(object.weekOffset)
        ? Math.trunc(object.weekOffset)
        : 0,
    periods,
    courses,
    practice: object && Array.isArray(object.practice) ? object.practice : []
  }
}
