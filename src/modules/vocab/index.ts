import './style.css'
import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import {
  applyReview,
  computeStats,
  exportVocab,
  isWrong,
  loadSentRecords,
  loadVocabData,
  memoryCurve,
  mergeImport,
  parseImport,
  recordSentResult,
  recordStatus,
  reviewHistory,
  saveVocabData,
  seedSample,
  selectWords,
  sentenceHash,
  studyStreak,
  todayQueue,
  todayStr,
  totalReviews,
  WORD_MAP
} from './model'
import type { FilterKey, SentMap } from './model'
import { loadArticles } from '../../core/store'
import type { Article } from '../reader/model'
import { WORDS } from './data/words'
import { SIM_GROUPS, SYN_GROUPS } from './data/relations'
import type { SimGroup, SynGroup } from './data/relations'

const PAGE_SIZE = 80
const HIDE_MEANING_KEY = 'kynext_vocab_hidecn_v1'

/* 释义默认可见；开启后列表与记忆卡先藏中文，避免一眼看到答案 */
function loadHideMeaning(): boolean {
  try {
    return localStorage.getItem(HIDE_MEANING_KEY) === '1'
  } catch {
    return false
  }
}

function saveHideMeaning(value: boolean): void {
  try {
    if (value) localStorage.setItem(HIDE_MEANING_KEY, '1')
    else localStorage.removeItem(HIDE_MEANING_KEY)
  } catch {
    /* 无痕模式忽略 */
  }
}

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'due', label: '待复习' },
  { key: 'all', label: '全部' },
  { key: 'new', label: '未学' },
  { key: 'learning', label: '学习中' },
  { key: 'mastered', label: '已掌握' },
  { key: 'wrong', label: '错词' },
  { key: 'fav', label: '收藏' }
]

const STATUS_LABEL = { new: '未学', learning: '学习中', mastered: '已掌握' } as const

type Session = {
  words: string[]
  pos: number
  rated: number
}

type TestMode = 'en2cn' | 'cn2en' | 'mix'
type TestScope = 'dueNew' | 'all' | 'wrong'
type TestKind = 'en2cn' | 'cn2en'

type TestQuestion = {
  word: string
  kind: TestKind
  correctCn: string
  options: string[]
}

type TestWrong = { word: string; cn: string }

type TestSession = {
  mode: TestMode
  scope: TestScope
  count: number
  questions: TestQuestion[]
  pos: number
  correct: number
  wrong: TestWrong[]
  answered: boolean
  pick: number
  text: string
  right: boolean
}

type RelationKind = 'sim' | 'syn'

type SentScope = 'translated' | 'all'
type SentCount = 20 | 40 | 'all'

type SentItem = {
  hash: string
  en: string
  cn: string
  article: string
}

type SentSetup = {
  article: number | 'all'
  scope: SentScope
  count: SentCount
}

type SentSession = {
  setup: SentSetup
  items: SentItem[]
  pos: number
  correct: number
  wrong: SentItem[]
  text: string
  revealed: boolean
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = items[i]
    items[i] = items[j]
    items[j] = tmp
  }
  return items
}

function buildCnPool(): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const [, cn] of WORDS) {
    if (!cn || cn === '—' || seen.has(cn)) continue
    seen.add(cn)
    out.push(cn)
  }
  return out
}

const CN_POOL = buildCnPool()

function buildWordIndex(groups: Array<SimGroup | SynGroup>, kind: RelationKind): Map<string, number[]> {
  const index = new Map<string, number[]>()
  groups.forEach((group, groupIndex) => {
    const words = kind === 'sim' ? (group as SimGroup).g : (group as SynGroup).s
    for (const item of words) {
      const list = index.get(item.w)
      if (list) list.push(groupIndex)
      else index.set(item.w, [groupIndex])
    }
  })
  return index
}

const SIM_INDEX = buildWordIndex(SIM_GROUPS, 'sim')
const SYN_INDEX = buildWordIndex(SYN_GROUPS, 'syn')

function syncChoices(row: HTMLElement, values: Array<string | number>, active: string | number): void {
  Array.from(row.children).forEach((child, index) => {
    if (child instanceof HTMLElement) child.classList.toggle('on', values[index] === active)
  })
}

function stat(label: string, value: number): HTMLElement {
  return el(
    'div',
    { class: 'vocab-stat' },
    el('strong', { text: String(value) }),
    el('span', { text: label })
  )
}

export const mount: ModuleMount = (root, ctx) => {
  let data = loadVocabData()
  let filter: FilterKey = 'all'
  let query = ''
  let limit = PAGE_SIZE
  let session: Session | null = null
  let test: TestSession | null = null
  let sent: SentSession | null = null
  let hideMeaning = loadHideMeaning()
  let managing = false
  const selected = new Set<string>()
  const sentRecords: SentMap = loadSentRecords()

  const view = el('div', { class: 'vocab-root' })
  root.append(view)

  function persist(): void {
    if (!saveVocabData(data)) showToast('保存失败：本机存储可能已满')
  }

  function deleteWords(words: string[]): void {
    if (!words.length) return
    for (const word of words) {
      delete data.srs[word]
      delete data.fav[word]
      for (const day of Object.keys(data.newLog)) {
        if (data.newLog[day][word]) delete data.newLog[day][word]
      }
    }
    persist()
    selected.clear()
    managing = false
    showToast(`已清除 ${words.length} 个词的学习记录`)
    render()
  }

  /* 管理条计数同步：renderList 构建时把计数/删除按钮引用存到这里，勾选与搜索只同步此处不断整页 */
  let manageCountEl: HTMLElement | null = null
  let manageDeleteBtn: HTMLButtonElement | null = null

  function syncManageBar(): void {
    if (manageCountEl) manageCountEl.textContent = String(selected.size)
    if (manageDeleteBtn) {
      manageDeleteBtn.disabled = !selected.size
      manageDeleteBtn.textContent = `清除所选记录${selected.size ? `（${selected.size}）` : ''}`
    }
  }

  function render(): void {
    clear(view)
    view.append(
      test ? renderTest() : sent ? renderSent() : session ? renderStudy() : renderList()
    )
  }

  function renderList(): HTMLElement {
    const today = todayStr()
    const stats = computeStats(data, today)
    const hasRecords = Object.keys(data.srs).length > 0 || Object.keys(data.fav).length > 0

    const filters = el('div', { class: 'vocab-filters' })
    for (const item of FILTERS) {
      filters.append(
        button(item.label, {
          size: 's',
          className: `vocab-chip${item.key === filter ? ' on' : ''}`,
          onclick: () => {
            if (filter === item.key) return
            filter = item.key
            limit = PAGE_SIZE
            if (managing) selected.clear()
            render()
          }
        })
      )
    }

    const search = el('input', {
      class: 'vocab-search',
      type: 'search',
      placeholder: '搜索单词或中文',
      'aria-label': '搜索单词或中文'
    })
    search.value = query
    search.addEventListener('input', () => {
      query = search.value
      limit = PAGE_SIZE
      if (managing) selected.clear()
      /* 只刷新列表区：整页 render() 会销毁正在输入的搜索框导致焦点丢失 */
      renderBody()
      if (managing) syncManageBar()
    })

    const fileInput = el('input', {
      type: 'file',
      accept: '.json,application/json',
      class: 'hidden-input'
    })
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0]
      if (file) void importFile(file)
      fileInput.value = ''
    })

    const actions = el(
      'div',
      { class: 'vocab-actions' },
      button('开始记忆', { variant: 'primary', onclick: startToday }),
      button(hideMeaning ? '显示释义' : '隐藏释义', {
        className: 'vocab-hide-toggle',
        title: hideMeaning ? '在列表和记忆卡里显示中文释义' : '在列表和记忆卡里隐藏中文释义',
        onclick: () => {
          hideMeaning = !hideMeaning
          saveHideMeaning(hideMeaning)
          render()
        }
      }),
      button('导入旧版数据', { variant: 'solid', onclick: () => fileInput.click() }),
      button('导出 JSON', { onclick: exportJson }),
      hasRecords
        ? button(managing ? '完成' : '管理', {
            variant: managing ? 'primary' : 'ghost',
            className: 'vocab-manage-toggle',
            onclick: () => {
              managing = !managing
              selected.clear()
              render()
            }
          })
        : null,
      fileInput
    )

    const modes = renderModes()
    const body = el('div', { class: 'vocab-body' })

    function renderBody(): void {
      clear(body)
      const words = selectWords(data, filter, query, today)
      if (!words.length) {
        body.append(
          el(
            'div',
            { class: 'vocab-empty' },
            el('strong', { text: '没有符合条件的单词' }),
            el('p', { text: '换个筛选条件，或清空搜索再看。' })
          )
        )
        return
      }

      const shown = words.slice(0, limit)
      const grid = el('div', { class: 'vocab-list' })
      for (const word of shown) grid.append(renderRow(word))
      body.append(grid)

      body.append(
        el('p', {
          class: 'vocab-count',
          text:
            words.length > shown.length
              ? `共 ${words.length} 词 · 已显示 ${shown.length}`
              : `共 ${words.length} 词`
        })
      )

      if (words.length > shown.length) {
        body.append(
          el(
            'div',
            { class: 'vocab-more' },
            button(`加载更多（还剩 ${words.length - shown.length}）`, {
              onclick: () => {
                limit += PAGE_SIZE
                renderBody()
              }
            })
          )
        )
      }
    }

    const emptyBanner = Object.keys(data.srs).length
      ? null
      : el(
          'div',
          { class: 'vocab-empty vocab-banner' },
          el('strong', { text: '还没有学习记录' }),
          el('p', { text: '可以导入旧版 JSON，或先载入一份示例进度看看记忆卡。' }),
          button('载入示例进度', { variant: 'primary', size: 's', onclick: loadSample })
        )

    function renderManageBar(): HTMLElement {
      const visible = selectWords(data, filter, query, today)
      manageCountEl = el('b', { text: String(selected.size) })
      manageDeleteBtn = button(`清除所选记录${selected.size ? `（${selected.size}）` : ''}`, {
        variant: 'solid',
        size: 's',
        disabled: !selected.size,
        onclick: () => {
          if (!selected.size) return
          const words = Array.from(selected)
          confirmAction({
            title: '清除学习记录',
            subtitle: `${words.length} 个词`,
            message: `确定清除所选的 ${words.length} 个词的学习记录？清除后会回到「未学」，收藏也会取消。`,
            confirmLabel: '清除',
            onConfirm: () => deleteWords(words)
          })
        }
      })
      return el(
        'div',
        { class: 'manage-bar vocab-manage' },
        el('span', { class: 'manage-count' }, '已选 ', manageCountEl, ' 词'),
        button('全选当前筛选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            for (const word of visible) selected.add(word)
            render()
          }
        }),
        button('取消全选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            selected.clear()
            render()
          }
        }),
        manageDeleteBtn
      )
    }

    const section = el(
      'section',
      { class: 'vocab' },
      el(
        'div',
        { class: 'vocab-top' },
        button('‹ 首页', { variant: 'ghost', size: 's', onclick: ctx.home }),
        el(
          'div',
          { class: 'vocab-top-main' },
          el('h1', { class: 'vocab-title', text: '词库记忆' }),
          el('p', { class: 'vocab-sub', text: `内置词库 ${stats.total} 词 · SRS 间隔复习` })
        )
      ),
      el(
        'div',
        { class: 'vocab-stats' },
        stat('词库总数', stats.total),
        stat('学习中', stats.learning),
        stat('已掌握', stats.mastered),
        stat('今日待复习', stats.due),
        stat('错词数', stats.wrong)
      ),
      actions,
      managing ? renderManageBar() : null,
      modes,
      emptyBanner,
      el('div', { class: 'vocab-toolbar' }, filters, search),
      body
    )

    renderBody()
    return section
  }

  function renderRow(word: string): HTMLElement {
    const info = WORD_MAP.get(word)
    const rec = data.srs[word]
    const status = recordStatus(rec)
    const liked = !!data.fav[word]

    const main = el(
      'button',
      { class: 'vocab-main', type: 'button' },
      el('span', { class: 'vocab-word', text: word }),
      el('span', {
        class: `vocab-cn${hideMeaning ? ' is-hidden' : ''}`,
        text: hideMeaning ? '释义已隐藏' : info?.cn || '—'
      }),
      el(
        'span',
        { class: 'vocab-tags' },
        el('span', { class: `vocab-badge ${status}`, text: STATUS_LABEL[status] }),
        isWrong(rec) ? el('span', { class: 'vocab-badge wrong', text: '错词' }) : null
      )
    )
    if (managing) {
      const box = el('input', { type: 'checkbox', class: 'manage-check', 'aria-label': `选择 ${word}` })
      const chosen = selected.has(word)
      box.checked = chosen
      const row = el('div', { class: `vocab-item manage${chosen ? ' on' : ''}` }, box, main)
      const toggle = (): void => {
        if (selected.has(word)) selected.delete(word)
        else selected.add(word)
        const on = selected.has(word)
        box.checked = on
        row.classList.toggle('on', on)
        syncManageBar()
      }
      main.addEventListener('click', toggle)
      box.addEventListener('click', toggle)
      return row
    }

    main.addEventListener('click', () => startFrom(word))

    const star = button(liked ? '★' : '☆', {
      size: 's',
      className: `vocab-star${liked ? ' on' : ''}`,
      title: liked ? '取消收藏' : '收藏',
      onclick: (e) => toggleFav(word, e.currentTarget as HTMLButtonElement)
    })

    return el('div', { class: 'vocab-item' }, main, star)
  }

  function renderModes(): HTMLElement {
    const defs: Array<{
      name: string
      desc: string
      open: () => void
    }> = [
      {
        name: '自测与拼写',
        desc: '英译中 · 中译英 · 混合',
        open: openTestSetup
      },
      {
        name: '形近词',
        desc: '易混词成组辨析',
        open: () => openRelations('sim')
      },
      {
        name: '近义词',
        desc: '同义替换与写作升级',
        open: () => openRelations('syn')
      },
      {
        name: '句子翻译',
        desc: '文章长难句翻译练习',
        open: openSentSetup
      },
      {
        name: '学习数据与曲线',
        desc: '近 14 天复习量 · 记忆阶段分布',
        open: openDataPanel
      }
    ]
    const grid = el('div', { class: 'vocab-modes' })
    for (const def of defs) {
      const card = el(
        'div',
        { class: 'vocab-mode ready' },
        el(
          'div',
          { class: 'vocab-mode-top' },
          el('strong', { text: def.name })
        ),
        el('p', { class: 'vocab-mode-desc', text: def.desc })
      )
      card.setAttribute('role', 'button')
      card.tabIndex = 0
      card.addEventListener('click', def.open)
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          def.open()
        }
      })
      grid.append(card)
    }
    return el(
      'section',
      { class: 'vocab-modes-wrap' },
      el(
        'div',
        { class: 'vocab-modes-head' },
        el('span', { text: '更多记忆方式' }),
        el('span', { text: '点任意卡片进入对应练习' })
      ),
      grid
    )
  }

  function relationChips(kind: RelationKind, word: string): HTMLElement[] {
    const index = kind === 'sim' ? SIM_INDEX : SYN_INDEX
    const groups = index.get(word) ?? []
    const label = kind === 'sim' ? '形近词' : '近义词'
    if (!groups.length) {
      return [el('span', { class: 'vocab-slot-chip', text: `${label} · 未收录` })]
    }
    return groups.map((groupIndex) => {
      const members =
        kind === 'sim'
          ? (SIM_GROUPS[groupIndex] as SimGroup).g.map((item) => item.w)
          : (SYN_GROUPS[groupIndex] as SynGroup).s.map((item) => item.w)
      const others = members.filter((item) => item !== word)
      return button(`${label} · ${others.join(' / ')}`, {
        size: 's',
        className: 'vocab-slot-chip is-link',
        title: `打开${label}组`,
        onclick: () => openRelations(kind, word)
      })
    })
  }

  function openWordDetail(word: string): void {
    const info = WORD_MAP.get(word)
    const rec = data.srs[word]
    const status = recordStatus(rec)
    const liked = !!data.fav[word]

    const kv = (label: string, value: string): HTMLElement =>
      el('div', { class: 'vocab-kv' }, el('span', { text: label }), el('b', { text: value }))

    const body = el(
      'div',
      { class: 'vocab-detail' },
      el(
        'div',
        { class: 'vocab-detail-head' },
        el('h2', { class: 'vocab-detail-word', text: word }),
        el('p', { class: 'vocab-detail-cn', text: info?.cn || '—' }),
        el(
          'div',
          { class: 'vocab-detail-badges' },
          el('span', { class: `vocab-badge ${status}`, text: STATUS_LABEL[status] }),
          isWrong(rec) ? el('span', { class: 'vocab-badge wrong', text: '错词' }) : null,
          liked ? el('span', { class: 'vocab-badge fav', text: '已收藏' }) : null
        )
      ),
      el(
        'div',
        { class: 'vocab-detail-grid' },
        kv('词频', info ? String(info.freq) : '—'),
        kv('间隔', rec ? `${rec.i} 天` : '—'),
        kv('易度', rec ? rec.e.toFixed(2) : '—'),
        kv('到期', rec?.due || '—'),
        kv('遗忘次数', rec ? String(rec.lapses) : '0'),
        kv('连续答对', rec ? String(rec.r) : '0'),
        kv('最近复习', rec?.last || '—'),
        kv('收藏', liked ? '是' : '否')
      ),
      el(
        'div',
        { class: 'vocab-slot-chips' },
        ...relationChips('sim', word),
        ...relationChips('syn', word)
      )
    )

    let close: () => void = () => undefined
    close = openPanel({
      title: '单词详情',
      subtitle: word,
      body,
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function renderSimGroup(group: SimGroup): HTMLElement {
    const words = el('div', { class: 'vocab-rel-words' })
    for (const item of group.g) {
      words.append(
        el(
          'div',
          { class: 'vocab-rel-word' },
          el(
            'div',
            { class: 'vocab-rel-head' },
            el('strong', { text: item.w }),
            item.ipa ? el('span', { class: 'vocab-rel-ipa', text: item.ipa }) : null,
            item.pos ? el('span', { class: 'vocab-rel-pos', text: item.pos }) : null
          ),
          el('p', { class: 'vocab-rel-cn', text: item.cn })
        )
      )
    }
    return el(
      'div',
      { class: 'vocab-rel-group' },
      words,
      el('p', { class: 'vocab-rel-note', text: group.tip || '—' })
    )
  }

  function renderSynGroup(group: SynGroup): HTMLElement {
    const words = el('div', { class: 'vocab-rel-words' })
    for (const item of group.s) {
      words.append(
        el(
          'div',
          { class: 'vocab-rel-word' },
          el(
            'div',
            { class: 'vocab-rel-head' },
            el('strong', { text: item.w }),
            item.pos ? el('span', { class: 'vocab-rel-pos', text: item.pos }) : null
          ),
          el('p', { class: 'vocab-rel-cn', text: item.cn })
        )
      )
    }
    return el(
      'div',
      { class: 'vocab-rel-group' },
      words,
      el('p', { class: 'vocab-rel-note', text: group.diff || '—' }),
      group.ex ? el('p', { class: 'vocab-rel-ex', text: group.ex }) : null
    )
  }

  function openRelations(kind: RelationKind, focus?: string): void {
    const isSim = kind === 'sim'
    const label = isSim ? '形近词' : '近义词'
    const groups: Array<SimGroup | SynGroup> = isSim ? SIM_GROUPS : SYN_GROUPS

    const search = el('input', {
      class: 'vocab-search vocab-rel-search',
      type: 'search',
      placeholder: '搜索单词过滤分组',
      'aria-label': '搜索单词过滤分组'
    })
    search.value = focus ?? ''
    let pinned = (focus ?? '').toLowerCase()
    const list = el('div', { class: 'vocab-rel-list' })
    const count = el('p', { class: 'vocab-count' })

    function renderList(): void {
      clear(list)
      const q = search.value.trim().toLowerCase()
      const exact = pinned && q === pinned ? pinned : ''
      let shown = 0
      let truncated = false
      for (const group of groups) {
        const words = isSim ? (group as SimGroup).g : (group as SynGroup).s
        const matched = exact
          ? words.some((item) => item.w.toLowerCase() === exact)
          : !q || words.some((item) => item.w.toLowerCase().includes(q))
        if (!matched) continue
        shown += 1
        list.append(isSim ? renderSimGroup(group as SimGroup) : renderSynGroup(group as SynGroup))
        /* 无查询时组数上千会一次建全部 DOM，截断到 60 组（精确词查询不限） */
        if (!exact && shown >= 60) { truncated = true; break }
      }
      if (truncated) {
        list.append(el('p', { class: 'vocab-empty', text: '仅显示前 60 组，输入完整单词可精确查找' }))
      }
      count.textContent = shown ? `共 ${shown} 组` : ''
      if (!shown) {
        list.append(
          el(
            'div',
            { class: 'vocab-empty' },
            el('strong', { text: '没有匹配的词组' }),
            el('p', { text: '换个单词再搜搜看。' })
          )
        )
      }
    }

    search.addEventListener('input', () => {
      pinned = ''
      renderList()
    })
    renderList()

    const body = el('div', { class: 'vocab-rel' }, search, list, count)
    openPanel({ title: label, subtitle: `${groups.length} 组 · 成组辨析`, body, size: 'l' })
  }

  function openDataPanel(): void {
    const today = todayStr()
    const stats = computeStats(data, today)
    const history = reviewHistory(data, 14)
    const curve = memoryCurve(data)
    const reviews = totalReviews(data)
    const streak = studyStreak(data)
    const week = history.slice(-7).reduce((sum, day) => sum + day.count, 0)
    const max = Math.max(1, ...history.map((day) => day.count))

    const grid = el('div', { class: 'vocab-data-grid' })
    const cards: Array<{ label: string; value: string }> = [
      { label: '累计复习', value: `${reviews} 次` },
      { label: '连续学习', value: `${streak} 天` },
      { label: '近 7 天复习', value: `${week} 次` },
      { label: '今日待复习', value: `${stats.due} 词` },
      { label: '已掌握', value: `${stats.mastered} 词` },
      { label: '错词', value: `${stats.wrong} 词` }
    ]
    for (const item of cards) {
      grid.append(
        el(
          'div',
          { class: 'vocab-data-card' },
          el('strong', { text: item.value }),
          el('span', { text: item.label })
        )
      )
    }

    const chart = el('div', { class: 'vocab-chart' })
    for (const day of history) {
      const height = day.count ? Math.max(4, Math.round((day.count / max) * 100)) : 0
      chart.append(
        el(
          'div',
          { class: 'vocab-chart-col', title: `${day.date} · ${day.count} 次` },
          el('span', { class: 'vocab-chart-value', text: day.count ? String(day.count) : '' }),
          el('div', { class: 'vocab-chart-track' }, el('i', { style: `height:${height}%` })),
          el('span', { class: 'vocab-chart-date', text: day.label })
        )
      )
    }

    const curveTotal = curve.reduce((sum, bucket) => sum + bucket.count, 0)
    const curveBox = el('div', { class: 'vocab-curve' })
    for (const bucket of curve) {
      const width = curveTotal ? Math.round((bucket.count / curveTotal) * 100) : 0
      curveBox.append(
        el(
          'div',
          { class: 'vocab-curve-row' },
          el('span', { class: 'vocab-curve-label', text: bucket.label }),
          el('div', { class: 'vocab-curve-track' }, el('i', { style: `width:${width}%` })),
          el('b', { text: `${bucket.count} 词` })
        )
      )
    }

    const body = el(
      'div',
      { class: 'vocab-data-panel' },
      grid,
      el('h4', { class: 'vocab-data-title', text: '近 14 天复习量' }),
      chart,
      el('h4', { class: 'vocab-data-title', text: '记忆阶段分布（按下次复习间隔）' }),
      curveTotal
        ? curveBox
        : el('div', { class: 'vocab-empty' }, el('p', { text: '还没有学习中的单词。' }))
    )

    const close = openPanel({
      title: '学习数据与曲线',
      subtitle: '本机统计 · 词库 SRS',
      body,
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function openTestSetup(): void {
    let mode: TestMode = 'en2cn'
    let count = 10
    let scope: TestScope = 'dueNew'

    const modeDefs: Array<{ value: TestMode; label: string }> = [
      { value: 'en2cn', label: '英译中 · 选择' },
      { value: 'cn2en', label: '中译英 · 拼写' },
      { value: 'mix', label: '混合' }
    ]
    const countDefs = [10, 20, 30]
    const scopeDefs: Array<{ value: TestScope; label: string }> = [
      { value: 'dueNew', label: '到期 + 未学' },
      { value: 'all', label: '全部' },
      { value: 'wrong', label: '错词' }
    ]

    const modeRow = el('div', { class: 'vocab-choice' })
    const countRow = el('div', { class: 'vocab-choice' })
    const scopeRow = el('div', { class: 'vocab-choice' })

    for (const def of modeDefs) {
      modeRow.append(
        button(def.label, {
          size: 's',
          className: `vocab-chip${mode === def.value ? ' on' : ''}`,
          onclick: () => {
            mode = def.value
            syncChoices(
              modeRow,
              modeDefs.map((item) => item.value),
              mode
            )
          }
        })
      )
    }
    for (const value of countDefs) {
      countRow.append(
        button(String(value), {
          size: 's',
          className: `vocab-chip${count === value ? ' on' : ''}`,
          onclick: () => {
            count = value
            syncChoices(
              countRow,
              countDefs.map((item) => item),
              count
            )
          }
        })
      )
    }
    for (const def of scopeDefs) {
      scopeRow.append(
        button(def.label, {
          size: 's',
          className: `vocab-chip${scope === def.value ? ' on' : ''}`,
          onclick: () => {
            scope = def.value
            syncChoices(
              scopeRow,
              scopeDefs.map((item) => item.value),
              scope
            )
          }
        })
      )
    }

    const body = el(
      'div',
      { class: 'vocab-setup' },
      el('h4', { text: '题型' }),
      modeRow,
      el('h4', { text: '题量' }),
      countRow,
      el('h4', { text: '范围' }),
      scopeRow,
      el('p', {
        class: 'vocab-setup-hint',
        text: '答对计 quality=2，答错计 quality=0，直接写回 SRS；收藏与错词记录不受影响。'
      })
    )

    let close: () => void = () => undefined
    close = openPanel({
      title: '自测与拼写',
      subtitle: '选择题型、题量与范围',
      body,
      footer: [
        button('取消', { variant: 'ghost', onclick: () => close() }),
        button('开始测试', {
          variant: 'primary',
          onclick: () => {
            if (startTest(mode, count, scope)) close()
          }
        })
      ]
    })
  }

  function sentenceCount(article: Article): number {
    let n = 0
    for (const group of article.paragraphs) n += group.length
    return n
  }

  function collectSentences(
    articles: Article[],
    article: number | 'all',
    scope: SentScope
  ): SentItem[] {
    const picked = article === 'all' ? articles : articles[article] ? [articles[article]] : []
    const out: SentItem[] = []
    for (const item of picked) {
      for (const group of item.paragraphs) {
        for (const sentence of group) {
          if (!sentence.en.trim()) continue
          if (scope === 'translated' && !sentence.cn.trim()) continue
          out.push({
            hash: sentenceHash(sentence.en),
            en: sentence.en,
            cn: sentence.cn,
            article: item.headline
          })
        }
      }
    }
    return out
  }

  function openSentSetup(): void {
    const articles = loadArticles()
    let close: () => void = () => undefined

    if (!articles.length) {
      const body = el(
        'div',
        { class: 'vocab-sent-setup' },
        el(
          'div',
          { class: 'vocab-empty vocab-sent-empty' },
          el('strong', { text: '还没有导入文章' }),
          el('p', { text: '先去阅读模块导入文章，再回来练习句子翻译。' }),
          button('去阅读模块导入文章', {
            variant: 'primary',
            size: 's',
            onclick: () => {
              close()
              ctx.navigate('library')
            }
          })
        )
      )
      close = openPanel({
        title: '句子翻译',
        subtitle: '英文句子 → 中文翻译',
        body,
        footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
      })
      return
    }

    let articleValue: number | 'all' = 'all'
    let scope: SentScope = 'translated'
    let count: SentCount = 20

    const select = el('select', { class: 'vocab-select', 'aria-label': '选择文章' })
    const totalSentences = articles.reduce((sum, article) => sum + sentenceCount(article), 0)
    select.append(el('option', { value: 'all', text: `全部文章（${totalSentences} 句）` }))
    articles.forEach((article, index) => {
      select.append(
        el('option', {
          value: String(index),
          text: `${article.headline}（${sentenceCount(article)} 句）`
        })
      )
    })
    select.value = 'all'
    select.addEventListener('change', () => {
      articleValue = select.value === 'all' ? 'all' : Number(select.value)
      updateHint()
    })

    const scopeRow = el('div', { class: 'vocab-choice' })
    const scopeDefs: Array<{ value: SentScope; label: string }> = [
      { value: 'translated', label: '只含有译文的句子' },
      { value: 'all', label: '全部句子' }
    ]
    for (const def of scopeDefs) {
      scopeRow.append(
        button(def.label, {
          size: 's',
          className: `vocab-chip${scope === def.value ? ' on' : ''}`,
          onclick: () => {
            scope = def.value
            syncChoices(
              scopeRow,
              scopeDefs.map((item) => item.value),
              scope
            )
            updateHint()
          }
        })
      )
    }

    const countRow = el('div', { class: 'vocab-choice' })
    const countDefs: Array<{ value: SentCount; label: string }> = [
      { value: 20, label: '20' },
      { value: 40, label: '40' },
      { value: 'all', label: '全部' }
    ]
    for (const def of countDefs) {
      countRow.append(
        button(def.label, {
          size: 's',
          className: `vocab-chip${count === def.value ? ' on' : ''}`,
          onclick: () => {
            count = def.value
            syncChoices(
              countRow,
              countDefs.map((item) => item.value),
              count
            )
            updateHint()
          }
        })
      )
    }

    const hint = el('p', { class: 'vocab-setup-hint' })
    const notice = el('div', { class: 'vocab-sent-notice' })

    function updateHint(): void {
      clear(notice)
      const pool = collectSentences(articles, articleValue, scope)
      if (pool.length) {
        hint.textContent =
          count === 'all'
            ? `当前范围共 ${pool.length} 句，本轮全部练习。`
            : `当前范围共 ${pool.length} 句，随机抽取 ${Math.min(count, pool.length)} 句。`
      } else {
        hint.textContent = ''
        notice.append(
          el(
            'div',
            { class: 'vocab-empty vocab-sent-empty' },
            el('strong', { text: '当前范围没有可用句子' }),
            el('p', { text: '换一个范围，或先去阅读模块导入带译文的文章。' }),
            button('去阅读模块导入文章', {
              variant: 'primary',
              size: 's',
              onclick: () => {
                close()
                ctx.navigate('library')
              }
            })
          )
        )
      }
    }

    const body = el(
      'div',
      { class: 'vocab-setup vocab-sent-setup' },
      el('h4', { text: '文章' }),
      select,
      el('h4', { text: '范围' }),
      scopeRow,
      el('h4', { text: '题量' }),
      countRow,
      hint,
      notice
    )

    updateHint()

    close = openPanel({
      title: '句子翻译',
      subtitle: '英文句子 → 中文翻译，自评后记录',
      body,
      footer: [
        button('取消', { variant: 'ghost', onclick: () => close() }),
        button('开始翻译', {
          variant: 'primary',
          onclick: () => {
            if (startSent({ article: articleValue, scope, count })) close()
          }
        })
      ]
    })
  }

  function startSent(setup: SentSetup): boolean {
    const articles = loadArticles()
    if (!articles.length) {
      showToast('先去阅读模块导入文章')
      return false
    }
    const pool = collectSentences(articles, setup.article, setup.scope)
    if (!pool.length) {
      showToast('所选范围没有可用句子')
      return false
    }
    shuffle(pool)
    const picked = setup.count === 'all' ? pool : pool.slice(0, Math.min(setup.count, pool.length))
    sent = { setup, items: picked, pos: 0, correct: 0, wrong: [], text: '', revealed: false }
    session = null
    test = null
    render()
    return true
  }

  function endSent(): void {
    sent = null
    render()
  }

  function rateSent(ok: boolean): void {
    if (!sent) return
    const item = sent.items[sent.pos]
    if (!item) return
    if (!recordSentResult(sentRecords, item.hash, ok)) showToast('保存练习记录失败')
    if (ok) sent.correct += 1
    else sent.wrong.push(item)
    sent.pos += 1
    sent.text = ''
    sent.revealed = false
    render()
  }

  function renderSentResult(current: SentSession): HTMLElement {
    const done = current.correct + current.wrong.length
    const wrap = el(
      'div',
      { class: 'vocab-done vocab-sent-result' },
      el('strong', { text: '本轮句子翻译完成' }),
      el('p', {
        class: 'vocab-test-result-score',
        text: `完成 ${done} 句 · 译对 ${current.correct}${
          done ? ` · 正确率 ${Math.round((current.correct / done) * 100)}%` : ''
        }`
      })
    )
    if (current.wrong.length) {
      wrap.append(el('h4', { text: '错句列表' }))
      const list = el('div', { class: 'vocab-sent-wrong' })
      for (const item of current.wrong) {
        list.append(
          el(
            'div',
            { class: 'vocab-sent-wrong-item' },
            el('p', { class: 'vocab-sent-wrong-en', text: item.en }),
            el('p', { class: 'vocab-sent-wrong-cn', text: item.cn || '这篇还没有译文' })
          )
        )
      }
      wrap.append(list)
    } else if (done) {
      wrap.append(el('p', { class: 'vocab-test-perfect', text: '全部译对，漂亮！' }))
    }
    wrap.append(
      el(
        'div',
        { class: 'vocab-done-actions' },
        button('再来一轮', {
          variant: 'primary',
          onclick: () => startSent(current.setup)
        }),
        button('返回词库', { onclick: endSent })
      )
    )
    return wrap
  }

  function renderSent(): HTMLElement {
    const current = sent
    if (!current) return el('div')
    const total = current.items.length
    const head = el(
      'div',
      { class: 'vocab-top' },
      button('‹ 返回词库', { variant: 'ghost', size: 's', onclick: endSent }),
      el(
        'div',
        { class: 'vocab-top-main' },
        el('h1', { class: 'vocab-title', text: '句子翻译' }),
        el('p', {
          class: 'vocab-sub',
          text: `进度 ${Math.min(current.pos + 1, total)} / ${total} · 译对 ${current.correct} 句`
        })
      )
    )

    if (!total || current.pos >= total) {
      return el('section', { class: 'vocab' }, head, renderSentResult(current))
    }

    const item = current.items[current.pos]
    const card = el(
      'div',
      { class: 'vocab-card vocab-sent-card' },
      el(
        'div',
        { class: 'vocab-test-meta' },
        el('span', { class: 'vocab-card-index', text: `第 ${current.pos + 1} / ${total} 句` }),
        el('span', { class: 'vocab-test-kind', text: item.article }),
        el('span', { class: 'vocab-test-score', text: `译对 ${current.correct} 句` })
      ),
      el('p', { class: 'vocab-sent-en', text: item.en })
    )

    const textarea = el('textarea', {
      class: 'vocab-sent-input',
      rows: '4',
      placeholder: '写下你的中文翻译（Enter 换行，用下方按钮完成自评）',
      'aria-label': '中文翻译'
    })
    textarea.value = current.text
    textarea.addEventListener('input', () => {
      if (sent) sent.text = textarea.value
    })
    card.append(textarea)

    card.append(
      el(
        'div',
        { class: 'vocab-sent-tools' },
        button(current.revealed ? '收起参考译文' : '查看参考译文', {
          size: 's',
          onclick: () => {
            if (!sent) return
            sent.revealed = !sent.revealed
            render()
          }
        })
      )
    )

    if (current.revealed) {
      card.append(
        el(
          'div',
          { class: `vocab-sent-ref${item.cn ? '' : ' empty'}` },
          el('span', { class: 'vocab-sent-ref-label', text: '参考译文' }),
          el('p', { text: item.cn || '这篇还没有译文' })
        )
      )
    }

    card.append(
      el(
        'div',
        { class: 'vocab-rate vocab-sent-rate' },
        button('译对了', { variant: 'primary', onclick: () => rateSent(true) }),
        button('没译对', { variant: 'solid', onclick: () => rateSent(false) })
      ),
      el('p', { class: 'vocab-hint', text: 'Esc 退出练习；Enter 只换行，用按钮完成自评。' })
    )

    window.setTimeout(() => textarea.focus(), 0)

    return el('section', { class: 'vocab' }, head, el('div', { class: 'vocab-study' }, card))
  }

  function buildPool(scope: TestScope): string[] {
    const today = todayStr()
    const out: string[] = []
    for (const [word] of WORDS) {
      const rec = data.srs[word]
      if (scope === 'all') {
        out.push(word)
        continue
      }
      if (scope === 'wrong') {
        if (isWrong(rec)) out.push(word)
        continue
      }
      const due = !!rec && rec.s > 0 && !!rec.due && rec.due <= today
      const fresh = !rec || rec.s === 0
      if (due || fresh) out.push(word)
    }
    return out
  }

  function makeOptions(correct: string): string[] {
    const options = new Set<string>([correct])
    let guard = 0
    while (options.size < 4 && guard < 200) {
      guard += 1
      const candidate = CN_POOL[Math.floor(Math.random() * CN_POOL.length)]
      if (candidate) options.add(candidate)
    }
    return shuffle(Array.from(options))
  }

  function buildQuestions(words: string[], mode: TestMode): TestQuestion[] {
    const list: TestQuestion[] = []
    words.forEach((word, index) => {
      const info = WORD_MAP.get(word)
      if (!info || !info.cn || info.cn === '—') return
      const kind: TestKind = mode === 'mix' ? (index % 2 === 0 ? 'en2cn' : 'cn2en') : mode
      list.push({
        word,
        kind,
        correctCn: info.cn,
        options: kind === 'en2cn' ? makeOptions(info.cn) : []
      })
    })
    return list
  }

  function startTest(mode: TestMode, count: number, scope: TestScope): boolean {
    const pool = buildPool(scope)
    if (!pool.length) {
      showToast('当前范围没有可测的单词')
      return false
    }
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length))
    const questions = buildQuestions(picked, mode)
    if (!questions.length) {
      showToast('没有生成题目')
      return false
    }
    session = null
    test = {
      mode,
      scope,
      count,
      questions,
      pos: 0,
      correct: 0,
      wrong: [],
      answered: false,
      pick: -1,
      text: '',
      right: false
    }
    render()
    return true
  }

  function endTest(): void {
    test = null
    render()
  }

  function nextQuestion(): void {
    if (!test) return
    test.pos += 1
    test.answered = false
    test.pick = -1
    test.text = ''
    test.right = false
    render()
  }

  function recordAnswer(right: boolean, pick: number, text: string): void {
    if (!test || test.answered) return
    const question = test.questions[test.pos]
    if (!question) return
    test.answered = true
    test.pick = pick
    test.text = text
    test.right = right
    if (right) {
      test.correct += 1
      applyReview(data, question.word, 2)
    } else {
      test.wrong.push({ word: question.word, cn: question.correctCn })
      applyReview(data, question.word, 0)
    }
    persist()
    render()
  }

  function answerChoice(index: number): void {
    if (!test || test.answered) return
    const question = test.questions[test.pos]
    if (!question || question.kind !== 'en2cn') return
    const answer = question.options[index]
    if (typeof answer !== 'string') return
    recordAnswer(answer === question.correctCn, index, '')
  }

  function submitInput(): void {
    if (!test || test.answered) return
    const question = test.questions[test.pos]
    if (!question || question.kind !== 'cn2en') return
    const right = test.text.trim().toLowerCase() === question.word.trim().toLowerCase()
    recordAnswer(right, -1, test.text)
  }

  function renderOptions(question: TestQuestion): HTMLElement {
    const wrap = el('div', { class: 'vocab-test-options' })
    question.options.forEach((option, index) => {
      const classes = ['vocab-test-option']
      if (test?.answered) {
        if (option === question.correctCn) classes.push('correct')
        else if (test.pick === index) classes.push('wrong')
      }
      const item = el(
        'button',
        { class: classes.join(' '), type: 'button' },
        el('span', { class: 'vocab-test-key', text: String(index + 1) }),
        el('span', { class: 'vocab-test-text', text: option })
      )
      if (test?.answered) item.disabled = true
      item.addEventListener('click', () => answerChoice(index))
      wrap.append(item)
    })
    return wrap
  }

  function renderInput(): HTMLElement {
    const input = el('input', {
      class: 'vocab-test-input',
      type: 'text',
      placeholder: '输入英文单词后回车',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      'aria-label': '输入英文单词'
    })
    input.value = test?.text ?? ''
    if (test?.answered) {
      input.disabled = true
      input.classList.add(test.right ? 'correct' : 'wrong')
    } else {
      input.addEventListener('input', () => {
        if (test) test.text = input.value
      })
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          submitInput()
        }
      })
      window.setTimeout(() => input.focus(), 0)
    }

    const submit = test?.answered
      ? null
      : button('提交', { variant: 'primary', onclick: () => submitInput() })
    return el('div', { class: 'vocab-test-input-row' }, input, submit)
  }

  function renderFeedback(question: TestQuestion): HTMLElement {
    if (!test) return el('div')
    const right = test.right
    const box = el(
      'div',
      { class: `vocab-test-feedback${right ? ' correct' : ' wrong'}` },
      el('strong', { text: right ? '答对了' : '答错了' })
    )
    if (!right) {
      box.append(
        el('p', {
          text:
            question.kind === 'en2cn'
              ? `正确答案：${question.correctCn}`
              : `正确答案：${question.word} · ${question.correctCn}`
        })
      )
      if (question.kind === 'cn2en' && test.text.trim()) {
        box.append(el('p', { text: `你的答案：${test.text.trim()}` }))
      }
    } else if (question.kind === 'cn2en') {
      box.append(el('p', { text: `${question.word} · ${question.correctCn}` }))
    }
    return box
  }

  function renderTestResult(current: TestSession): HTMLElement {
    const total = current.questions.length
    const wrap = el(
      'div',
      { class: 'vocab-done vocab-test-result' },
      el('strong', { text: '本轮自测完成' }),
      el('p', {
        class: 'vocab-test-result-score',
        text: `得分 ${current.correct} / ${total}${
          total ? ` · 正确率 ${Math.round((current.correct / total) * 100)}%` : ''
        }`
      })
    )
    if (current.wrong.length) {
      wrap.append(el('h4', { text: '错题列表' }))
      const list = el('div', { class: 'vocab-test-wrong' })
      for (const item of current.wrong) {
        list.append(
          el(
            'div',
            { class: 'vocab-test-wrong-item' },
            el('strong', { text: item.word }),
            el('span', { text: item.cn })
          )
        )
      }
      wrap.append(list)
    } else if (total) {
      wrap.append(el('p', { class: 'vocab-test-perfect', text: '全部答对，漂亮！' }))
    }
    wrap.append(
      el(
        'div',
        { class: 'vocab-done-actions' },
        button('再来一轮', {
          variant: 'primary',
          onclick: () => {
            startTest(current.mode, current.count, current.scope)
          }
        }),
        button('返回词库', { onclick: endTest })
      )
    )
    return wrap
  }

  function renderTest(): HTMLElement {
    const current = test
    if (!current) return el('div')
    const total = current.questions.length
    const reviewedToday = data.revLog[todayStr()] || 0
    const head = el(
      'div',
      { class: 'vocab-top' },
      button('‹ 返回词库', { variant: 'ghost', size: 's', onclick: endTest }),
      el(
        'div',
        { class: 'vocab-top-main' },
        el('h1', { class: 'vocab-title', text: '自测与拼写' }),
        el('p', {
          class: 'vocab-sub',
          text: `进度 ${Math.min(current.pos + 1, total)} / ${total} · 已答对 ${current.correct} · 今日已复习 ${reviewedToday} 词`
        })
      )
    )

    if (!total || current.pos >= total) {
      return el('section', { class: 'vocab' }, head, renderTestResult(current))
    }

    const question = current.questions[current.pos]
    const card = el(
      'div',
      { class: 'vocab-card vocab-test-card' },
      el(
        'div',
        { class: 'vocab-test-meta' },
        el('span', { class: 'vocab-card-index', text: `第 ${current.pos + 1} / ${total} 题` }),
        el('span', { class: 'vocab-test-kind', text: question.kind === 'en2cn' ? '英译中' : '中译英' }),
        el('span', { class: 'vocab-test-score', text: `得分 ${current.correct}` })
      )
    )

    if (question.kind === 'en2cn') {
      card.append(
        el('h2', { class: 'vocab-card-word vocab-test-word', text: question.word }),
        el('p', { class: 'vocab-test-prompt', text: '选择正确的中文释义' }),
        renderOptions(question)
      )
    } else {
      card.append(
        el('h2', { class: 'vocab-test-cn', text: question.correctCn }),
        el('p', { class: 'vocab-test-prompt', text: '输入对应的英文单词' }),
        renderInput()
      )
    }

    if (current.answered) card.append(renderFeedback(question))

    if (current.answered) {
      const last = current.pos >= total - 1
      card.append(
        el(
          'div',
          { class: 'vocab-test-actions' },
          button(last ? '查看结果' : '下一题', { variant: 'primary', onclick: nextQuestion })
        )
      )
    }

    return el(
      'section',
      { class: 'vocab' },
      head,
      el(
        'div',
        { class: 'vocab-study' },
        card,
        el('p', { class: 'vocab-hint', text: '键盘：1-4 选择 · Enter 提交 / 下一题 · Esc 退出' })
      )
    )
  }

  function renderStudy(): HTMLElement {
    const today = todayStr()
    const total = session ? session.words.length : 0
    const pos = session ? session.pos : 0
    const reviewedToday = data.revLog[today] || 0

    const head = el(
      'div',
      { class: 'vocab-top' },
      button('‹ 返回词库', { variant: 'ghost', size: 's', onclick: endSession }),
      el(
        'div',
        { class: 'vocab-top-main' },
        el('h1', { class: 'vocab-title', text: '词库记忆' }),
        el('p', {
          class: 'vocab-sub',
          text: `今日已复习 ${reviewedToday} 词 · 本轮 ${total ? Math.min(pos + 1, total) : 0} / ${total}`
        })
      )
    )

    if (!session || pos >= total) {
      const done = el(
        'div',
        { class: 'vocab-done' },
        el('strong', { text: '本轮记忆完成' }),
        el('p', {
          text: `本轮已记忆 ${session?.rated || 0} 张 · 今日累计 ${reviewedToday} 词`
        }),
        el(
          'div',
          { class: 'vocab-done-actions' },
          button('返回词库', { variant: 'primary', onclick: endSession }),
          button('继续今日任务', {
            onclick: () => startToday()
          })
        )
      )
      return el('section', { class: 'vocab' }, head, done)
    }

    const word = session.words[pos]
    const info = WORD_MAP.get(word)
    const rec = data.srs[word]
    const liked = !!data.fav[word]

    const meta: string[] = []
    if (rec && rec.s > 0) {
      meta.push(`间隔 ${rec.i} 天`)
      if (rec.due) meta.push(rec.due <= today ? '今日应复习' : `下次 ${rec.due}`)
    } else {
      meta.push('未学')
    }
    if (info) meta.push(`词频 ${info.freq}`)
    if (isWrong(rec)) meta.push('错词')

    let revealed = !hideMeaning
    const cnNode = el('p', {
      class: `vocab-card-cn${revealed ? '' : ' is-hidden'}`,
      text: revealed ? info?.cn || '—' : '先回想，再显示释义'
    })
    const revealBtn = button('显示释义', {
      variant: 'quiet',
      size: 's',
      className: 'vocab-card-reveal'
    })
    revealBtn.addEventListener('click', () => {
      revealed = true
      cnNode.textContent = info?.cn || '—'
      cnNode.classList.remove('is-hidden')
      revealBtn.remove()
    })

    const card = el(
      'div',
      { class: 'vocab-card' },
      el(
        'div',
        { class: 'vocab-card-top' },
        el('span', { class: 'vocab-card-index', text: `第 ${pos + 1} / ${total} 张` }),
        el(
          'div',
          { class: 'vocab-card-tools' },
          button('详情', { size: 's', onclick: () => openWordDetail(word) }),
          button(liked ? '★ 已收藏' : '☆ 收藏', {
            size: 's',
            className: `vocab-star${liked ? ' on' : ''}`,
            title: liked ? '取消收藏' : '收藏',
            onclick: () => toggleFav(word)
          })
        )
      ),
      el('h2', { class: 'vocab-card-word', text: word }),
      cnNode,
      revealed ? null : revealBtn,
      el('p', { class: 'vocab-card-meta', text: meta.join(' · ') })
    )

    const rateRow = el(
      'div',
      { class: 'vocab-rate' },
      button('不认识', { variant: 'solid', onclick: () => rate(0) }),
      button('有点模糊', { onclick: () => rate(1) }),
      button('认识', { variant: 'primary', onclick: () => rate(2) })
    )

    return el(
      'section',
      { class: 'vocab' },
      head,
      el(
        'div',
        { class: 'vocab-study' },
        card,
        rateRow,
        el('p', { class: 'vocab-hint', text: '键盘 1 / 2 / 3 也可以评级，Esc 返回列表。' })
      )
    )
  }

  function startFrom(word: string): void {
    const words = selectWords(data, filter, query, todayStr())
    let index = words.indexOf(word)
    if (index < 0) index = 0
    session = { words: words.slice(index), pos: 0, rated: 0 }
    render()
  }

  function startToday(): void {
    const words = todayQueue(data, todayStr())
    if (!words.length) {
      showToast('今天没有待复习的单词')
      return
    }
    session = { words, pos: 0, rated: 0 }
    render()
  }

  function endSession(): void {
    session = null
    render()
  }

  function rate(quality: 0 | 1 | 2): void {
    if (!session) return
    const word = session.words[session.pos]
    if (!word) return
    applyReview(data, word, quality)
    persist()
    session.pos += 1
    session.rated += 1
    render()
  }

  function toggleFav(word: string, star?: HTMLButtonElement): void {
    if (data.fav[word]) delete data.fav[word]
    else data.fav[word] = 1
    persist()
    if (star) {
      const liked = !!data.fav[word]
      star.textContent = liked ? '★' : '☆'
      star.classList.toggle('on', liked)
      star.title = liked ? '取消收藏' : '收藏'
      return
    }
    render()
  }

  function loadSample(): void {
    const added = seedSample(data, todayStr())
    persist()
    showToast(added ? `已载入示例进度：${added} 个单词` : '示例进度已在词库中')
    render()
  }

  async function importFile(file: File): Promise<void> {
    let text: string
    try {
      text = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }

    let bundle
    try {
      bundle = parseImport(text)
    } catch (error) {
      showToast(error instanceof Error ? error.message : '导入失败')
      return
    }

    const result = mergeImport(data, bundle)
    persist()
    const parts = [`已导入 ${result.added} 个单词`]
    if (result.updated) parts.push(`更新 ${result.updated} 个`)
    if (result.favAdded) parts.push(`收藏 ${result.favAdded} 个`)
    showToast(parts.join(' · '))
    render()
  }

  function exportJson(): void {
    downloadJson(`kynext-vocab-${todayStr()}.json`, exportVocab(data))
    showToast('已导出词库数据')
  }

  function handleTestKey(event: KeyboardEvent): void {
    if (!test) return
    const target = event.target
    const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
    if (event.key === 'Escape') {
      event.preventDefault()
      endTest()
      return
    }
    if (typing) return
    if (test.answered) {
      if (event.key === 'Enter') {
        event.preventDefault()
        nextQuestion()
      }
      return
    }
    const question = test.questions[test.pos]
    if (!question || question.kind !== 'en2cn') return
    if (/^[1-4]$/.test(event.key)) {
      const index = Number(event.key) - 1
      if (index < question.options.length) {
        event.preventDefault()
        answerChoice(index)
      }
    }
  }

  const onKey = (event: KeyboardEvent): void => {
    if (test) {
      handleTestKey(event)
      return
    }
    if (sent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        endSent()
      }
      return
    }
    if (!session) return
    const target = event.target
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
    if (event.key === 'Escape') {
      event.preventDefault()
      endSession()
    } else if (event.key === '1') {
      event.preventDefault()
      rate(0)
    } else if (event.key === '2') {
      event.preventDefault()
      rate(1)
    } else if (event.key === '3') {
      event.preventDefault()
      rate(2)
    }
  }
  document.addEventListener('keydown', onKey)

  render()

  return () => {
    document.removeEventListener('keydown', onKey)
  }
}
