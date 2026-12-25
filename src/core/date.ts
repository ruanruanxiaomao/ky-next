/** 本地日期工具：YYYY-MM-DD 格式化/解析/加天，统一走 setDate 避免毫秒加法跨时区偏一天。 */

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/** 解析失败返回 null；构造后回读年月日校验，拒绝 2026-02-31 这类溢出日期 */
export function parseYmd(value: string): Date | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

export function ymd(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayStr(ts: number = Date.now()): string {
  return ymd(new Date(ts))
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime())
  next.setDate(next.getDate() + days)
  return next
}

/** YYYY-MM-DD 加 n 天；输入不合法时按今天起算（兼容旧行为） */
export function addDaysYmd(value: string, days: number): string {
  const base = parseYmd(value) ?? new Date()
  return ymd(addDays(base, days))
}
