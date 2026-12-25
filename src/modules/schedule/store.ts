import type { Course, ScheduleData, WeekRange } from './model'
import {
  courseClientKey,
  DEFAULT_WEEK1,
  defaultPeriods,
  normalizeSchedule,
  parseYmd,
  unwrapScheduleValue
} from './model'
import { LEGACY_DEFAULT_SCHEDULE } from './legacy'
import { parseJsonLoose, readJson, writeJson } from '../../core/store'

export const SCHEDULE_KEY = 'kynext_schedule_v1'
export const LEGACY_SCHEDULE_KEY = 'kySched_v1'

type MergeOptions = {
  periods?: boolean
  week1Monday?: boolean
  semester?: boolean
  weekOffset?: boolean
}

type ImportResult = {
  data: ScheduleData
  added: number
  updated: number
  error: string
}

export function emptySchedule(): ScheduleData {
  return {
    v: 1,
    semester: '',
    week1Monday: DEFAULT_WEEK1,
    weekOffset: 0,
    periods: defaultPeriods(),
    courses: [],
    practice: []
  }
}

function readScheduleKey(key: string): ScheduleData | null {
  /* 解析失败由 readJson 统一备份损坏原文并提示，不再静默套默认课表 */
  const raw = readJson(key)
  return raw == null ? null : normalizeSchedule(raw)
}

export function loadSchedule(): ScheduleData {
  const saved = readScheduleKey(SCHEDULE_KEY)
  if (saved) return saved
  const legacy = readScheduleKey(LEGACY_SCHEDULE_KEY)
  if (legacy) return legacy
  return normalizeSchedule(LEGACY_DEFAULT_SCHEDULE) ?? emptySchedule()
}

export function saveSchedule(data: ScheduleData): boolean {
  return writeJson(SCHEDULE_KEY, data)
}

export function loadLegacySchedule(): ScheduleData | null {
  return readScheduleKey(LEGACY_SCHEDULE_KEY)
}

export function exportSchedule(data: ScheduleData): string {
  return JSON.stringify(data, null, 2)
}

function cloneCourse(course: Course): Course {
  return {
    ...course,
    periods: [...course.periods],
    weeks: course.weeks.map((week) => [...week] as WeekRange)
  }
}

export function mergeSchedule(
  current: ScheduleData,
  incoming: ScheduleData,
  options: MergeOptions = {}
): { data: ScheduleData; added: number; updated: number } {
  const courses = current.courses.map(cloneCourse)
  const idIndex = new Map<string, number>()
  const keyIndex = new Map<string, number>()
  courses.forEach((course, index) => {
    idIndex.set(course.id, index)
    keyIndex.set(courseClientKey(course), index)
  })

  let added = 0
  let updated = 0

  for (const item of incoming.courses) {
    const next = cloneCourse(item)
    const key = courseClientKey(next)
    const idHit = idIndex.get(next.id)
    const index = idHit == null ? keyIndex.get(key) : idHit

    if (index == null) {
      courses.push(next)
      const nextIndex = courses.length - 1
      idIndex.set(next.id, nextIndex)
      keyIndex.set(key, nextIndex)
      added += 1
      continue
    }

    const previous = courses[index]
    const merged: Course = { ...previous, ...next, id: previous.id }
    courses[index] = merged
    keyIndex.delete(courseClientKey(previous))
    keyIndex.set(courseClientKey(merged), index)
    idIndex.set(merged.id, index)
    updated += 1
  }

  const data: ScheduleData = {
    v: 1,
    semester: options.semester ? incoming.semester : current.semester,
    week1Monday: options.week1Monday ? incoming.week1Monday : current.week1Monday,
    weekOffset: options.weekOffset ? incoming.weekOffset : current.weekOffset,
    periods: options.periods ? incoming.periods.map((period) => ({ ...period })) : current.periods.map((period) => ({ ...period })),
    courses,
    practice: incoming.practice.length ? incoming.practice : current.practice
  }

  return { data, added, updated }
}

export function importFromText(current: ScheduleData, text: string): ImportResult {
  const parsed = parseJsonLoose(text)

  if (parsed == null) {
    return { data: current, added: 0, updated: 0, error: '不是合法的 JSON 文件' }
  }

  const value = unwrapScheduleValue(parsed)
  const incoming = normalizeSchedule(value)
  if (!incoming) {
    return { data: current, added: 0, updated: 0, error: '没识别到课表：需要 courses 数组或完整课表包' }
  }
  if (!incoming.courses.length) {
    return { data: current, added: 0, updated: 0, error: '没有识别到课程，请检查课程字段' }
  }

  const object = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
  const merged = mergeSchedule(current, incoming, {
    periods: !!object && Array.isArray(object.periods) && object.periods.length > 0,
    week1Monday: !!object && typeof object.week1Monday === 'string' && !!parseYmd(object.week1Monday),
    semester: !!object && typeof object.semester === 'string' && object.semester.trim() !== '',
    weekOffset: !!object && typeof object.weekOffset === 'number' && Number.isFinite(object.weekOffset)
  })

  return { ...merged, error: '' }
}
