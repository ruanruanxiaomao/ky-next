import { Prefs } from '../../core/store'
import { el } from '../../core/dom'
import { button } from '../../core/ui'
import { loadHomeSummary, type HomeSummary } from '../../core/homeSummary'
import { Article } from '../reader/model'

export type HomeHandlers = {
  openLibrary: () => void
  openArticle: (id: string) => void
  openVocab: () => void
  openMath: () => void
  openEssay: () => void
  openWrongbook: () => void
  openDoc: () => void
  openMarkdown: () => void
  openSchedule: () => void
}

type ModuleCardDef = {
  name: string
  desc: string
  foot: string
  action: () => void
  badge?: string
  metric?: { value: string; label: string }
}

function scheduleSummary(summary: HomeSummary): string {
  if (summary.scheduleWeek < 1) return '假期中，暂无课程'
  if (summary.scheduleNext) return `下一节 ${summary.scheduleNext.start} · ${summary.scheduleNext.name}`
  if (summary.scheduleToday > 0) return '今日课程已结束'
  return '今天没有课'
}

function statusItem(
  label: string,
  value: string,
  unit: string,
  sub: string,
  onclick: () => void
): HTMLButtonElement {
  const btn = button('', {
    variant: 'quiet',
    size: 's',
    className: 'home-status-item',
    onclick
  })
  btn.setAttribute('aria-label', `${label}：${value}${unit}，${sub}`)
  btn.append(
    el('span', { class: 'home-status-label', text: label }),
    el(
      'span',
      { class: 'home-status-value' },
      el('strong', { text: value }),
      el('span', { class: 'home-status-unit', text: unit })
    ),
    el('span', { class: 'home-status-sub', text: sub })
  )
  return btn
}

function moduleCard(item: ModuleCardDef): HTMLButtonElement {
  const card = el(
    'button',
    { class: 'module-card', type: 'button' },
    el(
      'div',
      { class: 'module-top' },
      el('span', { class: 'module-name', text: item.name }),
      item.badge ? el('span', { class: 'module-badge', text: item.badge }) : null
    ),
    item.metric
      ? el(
          'div',
          { class: 'module-metric' },
          el('strong', { text: item.metric.value }),
          el('span', { text: item.metric.label })
        )
      : null,
    el('p', { class: 'module-desc', text: item.desc }),
    el('div', { class: 'module-foot', text: item.foot })
  )
  card.addEventListener('click', item.action)
  return card
}

export function renderHome(
  root: HTMLElement,
  articles: Article[],
  prefs: Prefs,
  handlers: HomeHandlers
): void {
  const summary = loadHomeSummary()
  const last = articles.find((a) => a.id === prefs.lastArticleId)
  const quizCount = articles.filter((a) => a.quiz).length
  const totalSentences = last ? last.paragraphs.reduce((sum, paragraph) => sum + paragraph.length, 0) : 0
  const progress = last && totalSentences > 0
    ? Math.min(100, Math.round(((Math.min(prefs.lastSentence + 1, totalSentences)) / totalSentences) * 100))
    : 0

  const hero = el(
    'section',
    { class: 'home-hero' },
    el('div', { class: 'eyebrow', text: `KY · 学习工作台 · ${summary.dateLabel}` }),
    el('h1', { text: '今天，从哪一块开始？' }),
    el('p', {
      class: 'lede',
      text: '把今天要读的、要背的、要练的，放在一张安静的书桌上，慢慢完成。'
    })
  )

  const continueCard = last
    ? el(
        'section',
        { class: 'home-continue' },
        el(
          'div',
          { class: 'home-continue-main' },
          el('div', { class: 'home-continue-label', text: '上次读到' }),
          el('h2', { class: 'home-continue-title', text: last.headline }),
          el('div', {
            class: 'home-continue-meta',
            text:
              totalSentences > 0
                ? `${last.vol || 'KY · 阅读'} · ${last.wordTotal} 词 · 第 ${Math.min(prefs.lastSentence + 1, totalSentences)} / ${totalSentences} 句 · ${progress}%`
                : `${last.vol || 'KY · 阅读'} · ${last.wordTotal} 词`
          }),
          totalSentences > 0
            ? el(
                'div',
                {
                  class: 'home-progress',
                  role: 'progressbar',
                  'aria-valuemin': 0,
                  'aria-valuemax': 100,
                  'aria-valuenow': progress,
                  'aria-label': '阅读进度'
                },
                el('span', { class: 'home-progress-fill', style: `width:${progress}%` })
              )
            : null
        ),
        el(
          'div',
          { class: 'home-continue-actions' },
          button('继续阅读', { variant: 'primary', onclick: () => handlers.openArticle(last.id) }),
          button('文章库', { variant: 'ghost', onclick: handlers.openLibrary })
        )
      )
    : null

  const statusBar = el(
    'section',
    { class: 'home-status', 'aria-label': '今日学习状态' },
    statusItem(
      '词库待复习',
      String(summary.vocabDue),
      '词',
      `新词 ${summary.vocabNewToday}/${summary.vocabDailyNew} · 已复习 ${summary.vocabReviewed} 次`,
      handlers.openVocab
    ),
    statusItem(
      '错题待巩固',
      String(summary.wrongPending),
      '道',
      summary.wrongDue > 0 ? `今日到期 ${summary.wrongDue} 道` : '今天没有到期错题',
      handlers.openWrongbook
    ),
    statusItem('今日课程', String(summary.scheduleToday), '节', scheduleSummary(summary), handlers.openSchedule)
  )

  const vocabDeckLabel =
    summary.vocabDeck === 'core' ? '真题核心' : summary.vocabDeck === 'beyond_ks3000' ? '超高中课标' : '全库'
  const vocabMasteryRate = summary.vocabTotal
    ? Math.round((summary.vocabMastered / summary.vocabTotal) * 100)
    : 0

  const coreModules: ModuleCardDef[] = [
    {
      name: '阅读精读',
      desc: '文章库、逐句译文、考纲词汇、长难句与阅读练习。',
      foot: `含练习 ${quizCount} 篇 · 逐句精读`,
      metric: { value: String(articles.length), label: '篇文章' },
      action: handlers.openLibrary
    },
    {
      name: '词库记忆',
      desc: '单词卡、SRS、复习队列与错词本。',
      foot: `${vocabDeckLabel} · ${summary.vocabTotal} 词 · 已掌握 ${summary.vocabMastered}（${vocabMasteryRate}%）`,
      metric: { value: String(summary.vocabDue), label: '今日待复习' },
      action: handlers.openVocab
    },
    {
      name: '数学',
      desc: '题库、章节筛选、步骤解析与作答记录。',
      foot: `${summary.mathTotal} 题 · 已答 ${summary.mathAnswered} 题`,
      action: handlers.openMath
    },
    {
      name: '作文',
      desc: '范文库、逐句精读、好词与句型。',
      foot: `${summary.essayTotal} 篇范文 · 逐句精读`,
      action: handlers.openEssay
    },
    {
      name: '错题本',
      desc: '数学与英语错题汇总、错因与复习阶段。',
      foot: `${summary.wrongPending} 道待巩固 · 今日到期 ${summary.wrongDue} 道`,
      badge: summary.wrongPending > 0 ? `待巩固 ${summary.wrongPending}` : undefined,
      action: handlers.openWrongbook
    }
  ]

  const toolModules: ModuleCardDef[] = [
    {
      name: '文档精读',
      desc: 'PDF / EPUB 逐句阅读与对照。',
      foot: summary.docName ? `上次：${summary.docName}` : 'PDF / EPUB · 逐句阅读',
      action: handlers.openDoc
    },
    {
      name: 'KY 查看器',
      desc: '查看 Markdown 与交互 HTML，支持导入与其它应用发送。',
      foot: `${summary.markdownTotal} 篇文档 · Markdown / HTML`,
      action: handlers.openMarkdown
    },
    {
      name: '课表',
      desc: '周课表、今日课程与周次管理。',
      foot: scheduleSummary(summary),
      badge: summary.scheduleToday > 0 ? `今日 ${summary.scheduleToday} 节` : undefined,
      action: handlers.openSchedule
    }
  ]

  const head = el('div', { class: `home-head${continueCard ? '' : ' is-single'}` }, hero)
  if (continueCard) head.append(continueCard)

  root.append(
    head,
    statusBar,
    el(
      'section',
      { class: 'home-section' },
      el(
        'header',
        { class: 'home-section-head' },
        el('h2', { text: '核心备考' }),
        el('span', { text: 'CORE' })
      ),
      el('div', { class: 'module-grid module-grid-core' }, ...coreModules.map(moduleCard))
    ),
    el(
      'section',
      { class: 'home-section' },
      el(
        'header',
        { class: 'home-section-head' },
        el('h2', { text: '文档与工具' }),
        el('span', { text: 'TOOLS' })
      ),
      el('div', { class: 'module-grid module-grid-tools' }, ...toolModules.map(moduleCard))
    )
  )
}
