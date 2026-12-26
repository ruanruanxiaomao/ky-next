/**
 * 首页「今日学习」轻量汇总：只读各模块已经落盘的数据，不改变任何模块状态。
 * 文档精读的完整记录在 IndexedDB，这里不阻塞首屏，只读取 localStorage 里的最近文档元信息。
 */
import { todayStr } from './date'
import { readJson } from './store'
import { computeStats, loadVocabData, loadVocabPlan, planProgress } from '../modules/vocab/model'
import { loadBank, loadState } from '../modules/math/store'
import { loadEssays } from '../modules/essay/store'
import { loadStore as loadWrongbook } from '../modules/wrongbook/store'
import { courseActiveIn, todayWeekday, weekOf } from '../modules/schedule/model'
import { loadSchedule } from '../modules/schedule/store'
import { loadDocCount } from '../modules/markdown/store'

type HomeScheduleNext = {
  name: string
  start: string
}

export type HomeSummary = {
  dateLabel: string
  vocabDue: number
  vocabReviewed: number
  vocabTotal: number
  vocabMastered: number
  vocabDeck: 'core' | 'beyond_ks3000' | 'all'
  vocabNewToday: number
  vocabDailyNew: number
  wrongPending: number
  wrongDue: number
  scheduleWeek: number
  scheduleToday: number
  scheduleNext: HomeScheduleNext | null
  mathTotal: number
  mathAnswered: number
  essayTotal: number
  markdownTotal: number
  docName: string
}

function readDocName(): string {
  const meta = readJson('kynext_doc_meta_v1')
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return ''
  const name = (meta as { name?: unknown }).name
  return typeof name === 'string' ? name : ''
}

export function loadHomeSummary(now: Date = new Date()): HomeSummary {
  const today = todayStr()
  const vocab = loadVocabData()
  const vocabPlan = loadVocabPlan()
  const vocabStats = computeStats(vocab, today, vocabPlan.deck)
  const vocabProgress = planProgress(vocab, today, vocabPlan)

  const wrongItems = Object.values(loadWrongbook().items)
  const wrongActive = wrongItems.filter((item) => !item.mastered)
  const wrongDue = wrongActive.filter((item) => !item.due || item.due <= today).length

  const schedule = loadSchedule()
  const scheduleWeek = weekOf(now, schedule)
  const weekday = todayWeekday(now)
  const todayCourses =
    scheduleWeek >= 1
      ? schedule.courses
          .filter((course) => course.weekday === weekday && courseActiveIn(course, scheduleWeek))
          .sort((a, b) => (a.periods[0] ?? 0) - (b.periods[0] ?? 0))
      : []
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  let scheduleNext: HomeScheduleNext | null = null
  for (const course of todayCourses) {
    const start = schedule.periods.find((period) => period.n === (course.periods[0] ?? 0))?.start
    if (start && start >= nowHHMM) {
      scheduleNext = { name: course.name, start }
      break
    }
  }

  const mathTotal = loadBank().length
  const mathAnswered = Object.keys(loadState().answers).length

  return {
    dateLabel: new Intl.DateTimeFormat('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    }).format(now),
    vocabDue: vocabStats.due,
    vocabReviewed: vocab.revLog[today] || 0,
    vocabTotal: vocabStats.total,
    vocabMastered: vocabStats.mastered,
    vocabDeck: vocabPlan.deck,
    vocabNewToday: vocabProgress.learnedNewToday,
    vocabDailyNew: vocabPlan.dailyNew,
    wrongPending: wrongActive.length,
    wrongDue,
    scheduleWeek,
    scheduleToday: todayCourses.length,
    scheduleNext,
    mathTotal,
    mathAnswered,
    essayTotal: loadEssays().length,
    markdownTotal: loadDocCount(),
    docName: readDocName()
  }
}
