import './style.css'
import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import {
  applyReview,
  batchMarkMastered,
  CEFR_LABEL,
  computeStats,
  deckWords,
  exportVocab,
  isWrong,
  markWordWrong,
  loadSentRecords,
  loadVocabData,
  loadVocabPlan,
  markWordMastered,
  memoryCurve,
  mergeImport,
  parseImport,
  planProgress,
  previewReviewIntervals,
  recordSentResult,
  recordStatus,
  restoreWordSnapshot,
  reviewHistory,
  saveVocabData,
  saveVocabPlan,
  seedSample,
  selectWords,
  sentenceHash,
  studyStreak,
  todayQueue,
  todayStr,
  totalReviews,
  unmarkWordMastered,
  WORD_MAP
} from './model'
import type { FilterKey, SentMap, SrsRecord, VocabPlan, VocabMixMode, VocabPlanOrder } from './model'
import { loadArticles } from '../../core/store'
import { loadVocabSyncInfo, mcpSyncVocab, scheduleVocabSync } from '../../core/mcp'
import type { Article } from '../reader/model'
import { WORDS } from './data/words'
import { VOCAB_FLAG } from './data/meta'
import { loadWordExample } from './data/exampleLoader'
import { STOPWORDS } from './data/stopwords'
import { SIM_GROUPS, SYN_GROUPS } from './data/relations'
import type { SimGroup, SynGroup } from './data/relations'
import { matchesArticleVocabSurface } from './matcher'

const PAGE_SIZE = 80
const HIDE_MEANING_KEY = 'kynext_vocab_hidecn_v1'

function formatSyncTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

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

/** 离线浏览器语音朗读；不支持时静默降级。 */
const AUTO_SPEAK_KEY = 'kynext_vocab_autospeak_v1'

function loadAutoSpeak(): boolean {
  try {
    return localStorage.getItem(AUTO_SPEAK_KEY) !== '0'
  } catch {
    return true
  }
}

function saveAutoSpeak(value: boolean): void {
  try {
    if (value) localStorage.setItem(AUTO_SPEAK_KEY, '1')
    else localStorage.setItem(AUTO_SPEAK_KEY, '0')
  } catch {
    /* 无痕模式忽略 */
  }
}

function ipaForWord(word: string): string {
  const lower = word.toLowerCase()
  for (const group of SIM_GROUPS) {
    const hit = group.g.find((item) => item.w.toLowerCase() === lower)
    if (hit?.ipa) return hit.ipa
  }
  return ''
}

const DECK_LABELS: Record<'core' | 'beyond_ks3000' | 'all', string> = {
  core: '真题核心',
  beyond_ks3000: '超高中课标',
  all: '全库'
}

function orderLabel(order: VocabPlanOrder): string {
  if (order === 'smart') return '智能重排'
  if (order === 'freq_core' || order === 'freq_desc') return '考频核心'
  if (order === 'random') return '日期乱序'
  return '字母序'
}

function wordMicroBadge(word: string): { text: string; cls: string } | null {
  const info = WORD_MAP.get(word)
  if (!info) return null
  if (info.flags & VOCAB_FLAG.NAWL) return { text: '学术', cls: 'academic' }
  const cefr = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'][info.cefr] || ''
  if (info.cefr >= 5) return { text: cefr, cls: 'advanced' }
  if (info.flags & VOCAB_FLAG.CORE) return { text: '核心', cls: 'core' }
  return null
}

function renderNetemExample(word: string, fallback?: () => HTMLElement | null): HTMLElement {
  const box = el('div', { class: 'vocab-netem-example' }, el('div', { class: 'vocab-example-skeleton' }))
  void loadWordExample(word).then((example) => {
    if (!example) {
      const fallbackNode = fallback?.() ?? null
      if (fallbackNode) box.replaceWith(fallbackNode)
      else box.remove()
      return
    }
    box.replaceChildren(
      el('h4', { text: '真题语境' }),
      el('p', { class: 'vocab-netem-en' }, renderHighlightedSentence(example.en, word)),
      ...(example.zh
        ? [
            el(
              'details',
              { class: 'vocab-netem-trans' },
              el('summary', { text: '查看参考译文（机翻）' }),
              el('p', { text: example.zh })
            )
          ]
        : []),
      ...(example.src ? [el('p', { class: 'vocab-netem-src', text: example.src })] : [])
    )
  })
  return box
}

function speakWord(word: string): void {
  try {
    if (typeof speechSynthesis === 'undefined' || !window.SpeechSynthesisUtterance) return
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = 'en-US'
    speechSynthesis.speak(utterance)
  } catch {
    /* 离线或无语音引擎时静默 */
  }
}

function formatPosMeaning(cn: string): DocumentFragment {
  const fragment = document.createDocumentFragment()
  const re = /(^|[\s；;])(n\.|v\.|vt\.|vi\.|adj\.|adv\.|prep\.|conj\.|pron\.|phr\.|num\.|art\.|int\.)/gi
  let last = 0
  let found = false
  for (const match of cn.matchAll(re)) {
    found = true
    const index = match.index ?? 0
    const sep = match[1] === ';' ? '；' : match[1]
    const prefix = cn.slice(last, index) + sep
    if (prefix) fragment.append(document.createTextNode(prefix))
    fragment.append(el('span', { class: 'vocab-pos-tag', text: match[2] }))
    last = index + match[0].length
  }
  if (!found) {
    fragment.append(document.createTextNode(cn))
  } else if (last < cn.length) {
    fragment.append(document.createTextNode(cn.slice(last)))
  }
  return fragment
}

function svgIcon(paths: string[], size = 16): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.75')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  for (const d of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    svg.append(path)
  }
  return svg
}

function checkIcon(checked: boolean): SVGSVGElement {
  return checked
    ? svgIcon(['M5 12.5l4.2 4.2L19 7'])
    : svgIcon(['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'])
}

function modeIcon(name: string): SVGSVGElement {
  if (name === '自测与拼写') return svgIcon(['M4 20h4L19 9l-4-4L4 16v4z', 'M13.5 6.5l4 4'])
  if (name === '形近词') return svgIcon(['M4 5h6v14H4z', 'M14 5h6v14h-6z'])
  if (name === '近义词') return svgIcon(['M4 8h14', 'M14 4l4 4-4 4', 'M20 16H6', 'M10 12l-4 4 4 4'])
  return svgIcon(['M5 5h6a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H5z', 'M19 5h-3a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h4z'])
}

type ExampleSentence = { en: string; cn: string; title: string; id: string }

let exampleIndex: { signature: string; entries: Array<{ word: string; item: ExampleSentence }> } | null = null

/** 懒加载本地精读文章索引，零外网依赖；文章库变化时按签名自动重建。 */
function findExampleSentences(word: string, max = 2): ExampleSentence[] {
  const articles = loadArticles()
  const signature = articles.map((article) => article.id).join('|')
  if (!exampleIndex || exampleIndex.signature !== signature) {
    const entries: Array<{ word: string; item: ExampleSentence }> = []
    const segmenter = new Intl.Segmenter('en', { granularity: 'word' })
    for (const article of articles) {
      const title = article.headlineEm ? `${article.headline} ${article.headlineEm}` : article.headline
      for (const paragraph of article.paragraphs) {
        for (const sent of paragraph) {
          const tokens = segmenter.segment(sent.en)
          for (const token of tokens) {
            if (!token.isWordLike) continue
            entries.push({
              word: token.segment.toLowerCase(),
              item: { en: sent.en, cn: sent.cn, title, id: article.id }
            })
          }
        }
      }
    }
    exampleIndex = { signature, entries }
  }
  const out: ExampleSentence[] = []
  const seen = new Set<string>()
  for (const entry of exampleIndex.entries) {
    if (out.length >= max) break
    if (!matchesArticleVocabSurface(entry.word, word)) continue
    if (seen.has(entry.item.en)) continue
    seen.add(entry.item.en)
    out.push(entry.item)
  }
  return out
}

function renderHighlightedSentence(en: string, targetWord: string): DocumentFragment {
  const fragment = document.createDocumentFragment()
  const segmenter = new Intl.Segmenter('en', { granularity: 'word' })
  let cursor = 0
  for (const seg of segmenter.segment(en)) {
    if (!seg.isWordLike || !matchesArticleVocabSurface(seg.segment, targetWord)) continue
    if (seg.index > cursor) fragment.append(document.createTextNode(en.slice(cursor, seg.index)))
    fragment.append(el('mark', { class: 'vocab-example-hl', text: seg.segment }))
    cursor = seg.index + seg.segment.length
  }
  if (cursor < en.length) fragment.append(document.createTextNode(en.slice(cursor)))
  return fragment
}

function renderExamples(word: string, examples: ExampleSentence[]): HTMLElement | null {
  if (!examples.length) return null
  const list = el('div', { class: 'vocab-examples' }, el('h4', { text: '真题语境' }))
  for (const item of examples) {
    const source = button(item.title, {
      variant: 'quiet',
      size: 's',
      className: 'vocab-example-source',
      title: '打开对应精读文章',
      onclick: () => {
        location.hash = `#/read/${encodeURIComponent(item.id)}`
      }
    })
    list.append(
      el(
        'div',
        { class: 'vocab-example' },
        el('p', { class: 'vocab-example-en' }, renderHighlightedSentence(item.en, word)),
        item.cn ? el('p', { class: 'vocab-example-cn', text: item.cn }) : null,
        source
      )
    )
  }
  return list
}

type UndoEntry = {
  word: string
  prevRec: SrsRecord | undefined
  prevFav: boolean
  prevNewToday: boolean
  prevRevToday: number
  prevPos: number
  prevWords: string[]
  prevRequeued: Record<string, number>
  prevMasteredCount: number
  prevCorrectCount: number
  prevWrongWords: string[]
}

type Session = {
  words: string[]
  pos: number
  rated: number
  undoStack: UndoEntry[]
  requeued: Record<string, number>
  masteredCount: number
  correctCount: number
  wrongReviewWords: string[]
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

export const mount: ModuleMount = (root, ctx) => {
  let data = loadVocabData()
  let filter: FilterKey = 'all'
  let query = ''
  let limit = PAGE_SIZE
  let session: Session | null = null
  let test: TestSession | null = null
  let sent: SentSession | null = null
  let hideMeaning = loadHideMeaning()
  let plan: VocabPlan = loadVocabPlan()
  let autoSpeak = loadAutoSpeak()
  let viewMode: 'card' | 'compact' = 'card'
  let lastSpokenWord = ''
  let revealCurrent: (() => void) | null = null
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
  let manageMasterBtn: HTMLButtonElement | null = null

  function syncManageBar(): void {
    const count = selected.size
    if (manageCountEl) manageCountEl.textContent = String(count)
    if (manageMasterBtn) {
      manageMasterBtn.disabled = !count
      manageMasterBtn.textContent = `✓ 标为已掌握${count ? `（${count}）` : ''}`
    }
    if (manageDeleteBtn) {
      const hasStudyRecord = Array.from(selected).some((word) => Boolean(data.srs[word] || data.fav[word]))
      manageDeleteBtn.disabled = !count || !hasStudyRecord
      manageDeleteBtn.textContent = `清除所选记录${count ? `（${count}）` : ''}`
    }
  }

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

  function updatePlan(next: VocabPlan, onChange?: () => void): void {
    if (!saveVocabPlan(next)) {
      showToast('保存计划失败：本机存储可能已满')
      return
    }
    plan = next
    render()
    onChange?.()
  }

  function masterWord(word: string): void {
    if (!markWordMastered(word)) return
    data = loadVocabData()
    showToast(`已标为已掌握：${word}${session ? ' · Z 撤销' : ''}`)
    render()
  }

  function toggleMastered(word: string): void {
    if (data.srs[word]?.s === 2) {
      if (!unmarkWordMastered(word)) return
      showToast(`已恢复学习：${word}`)
    } else {
      masterWord(word)
      return
    }
    data = loadVocabData()
    render()
  }

  function undoLast(): void {
    if (!session?.undoStack.length) return
    const entry = session.undoStack.pop()
    if (!entry) return
    data = loadVocabData()
    restoreWordSnapshot(entry.word, entry.prevRec, entry.prevFav)
    const today = todayStr()
    const curNew = data.newLog[today] ?? {}
    if (entry.prevNewToday) data.newLog[today] = { ...curNew, [entry.word]: 1 }
    else {
      delete curNew[entry.word]
      if (!Object.keys(curNew).length) delete data.newLog[today]
    }
    if (entry.prevRevToday) data.revLog[today] = entry.prevRevToday
    else delete data.revLog[today]
    persist()
    data = loadVocabData()
    session.pos = entry.prevPos
    session.rated = Math.max(0, session.rated - 1)
    session.words = [...entry.prevWords]
    session.requeued = { ...entry.prevRequeued }
    session.masteredCount = entry.prevMasteredCount
    session.correctCount = entry.prevCorrectCount
    session.wrongReviewWords = [...entry.prevWrongWords]
    showToast(`已撤销：${entry.word}`)
    render()
  }

  function openDeckPanel(): void {
    let close: () => void = () => undefined
    const choices = (['core', 'beyond_ks3000', 'all'] as const).map((deck) =>
      button(`${DECK_LABELS[deck]} · ${deckWords(deck).length} 词`, {
        variant: plan.deck === deck ? 'primary' : 'quiet',
        className: 'vocab-deck-option',
        onclick: () => {
          updatePlan({ ...plan, deck })
          close()
        }
      })
    )
    close = openPanel({
      title: '选择词书',
      subtitle: '按当前范围计算进度与每日队列',
      body: el('div', { class: 'vocab-more-menu' }, ...choices)
    })
  }

  function openPlanPanel(): void {
    let close: () => void = () => undefined
    const panelEl = el('div', { class: 'vocab-plan-panel' })
    const draw = (): void => {
      clear(panelEl)
      const presetRow = (values: number[], current: number, onPick: (n: number) => void) =>
        el(
          'div',
          { class: 'vocab-plan-presets' },
          ...values.map((value) =>
            button(value === 0 ? '不限' : String(value), {
              size: 's',
              variant: current === value ? 'primary' : 'quiet',
              onclick: () => onPick(value)
            })
          )
        )
      const numberInput = (min: number, max: number, value: number, onSet: (n: number) => void) => {
        const input = el('input', {
          type: 'number',
          class: 'vocab-plan-number',
          min: String(min),
          max: String(max),
          'aria-label': '自定义数量'
        })
        input.value = String(value)
        input.addEventListener('change', () => {
          const n = Math.max(min, Math.min(max, Math.round(Number(input.value) || value)))
          onSet(n)
        })
        return input
      }
      const targetInput = el('input', {
        type: 'date',
        class: 'vocab-plan-date',
        'aria-label': '考研目标日期'
      })
      targetInput.value = plan.targetDate
      targetInput.addEventListener('change', () => {
        updatePlan({ ...plan, targetDate: targetInput.value }, draw)
      })
      const advice = el('p', { class: 'vocab-plan-advice' })
      const renderAdvice = (): void => {
        const target = targetInput.value
        if (!target) {
          advice.textContent = '填写目标日期后可自动测算每日建议新词量。'
          return
        }
        const days = Math.max(1, Math.ceil((new Date(target).getTime() - Date.now()) / 86_400_000))
        const unmastered = WORDS.filter(([word]) => data.srs[word]?.s !== 2 && !STOPWORDS.has(word.toLowerCase())).length
        const suggested = Math.min(200, Math.max(5, Math.ceil(unmastered / days)))
        advice.textContent = `距离目标还有 ${days} 天，剩余未掌握 ${unmastered} 词，建议每日新词 ≥ ${suggested} 词。`
        advice.append(
          button(`套用 ${suggested} 词/天`, {
            size: 's',
            variant: 'quiet',
            onclick: () =>
              updatePlan({ ...plan, dailyNew: suggested, targetDate: target }, draw)
          })
        )
      }
      renderAdvice()
      panelEl.append(
        el('h4', { text: '每日新词目标' }),
        el(
          'div',
          { class: 'vocab-plan-row' },
          presetRow([10, 20, 30, 50, 80], plan.dailyNew, (n) =>
            updatePlan({ ...plan, dailyNew: n }, draw)
          ),
          numberInput(5, 200, plan.dailyNew, (n) => updatePlan({ ...plan, dailyNew: n }, draw))
        ),
        el('h4', { text: '每日复习上限' }),
        el(
          'div',
          { class: 'vocab-plan-row' },
          presetRow([50, 80, 120, 200, 0], plan.dailyReview, (n) =>
            updatePlan({ ...plan, dailyReview: n }, draw)
          ),
          numberInput(0, 500, plan.dailyReview, (n) => updatePlan({ ...plan, dailyReview: n }, draw))
        ),
        el('h4', { text: '当前词书' }),
        el(
          'div',
          { class: 'vocab-plan-presets' },
          ...(['core', 'beyond_ks3000', 'all'] as const).map((deck) =>
            button(`${DECK_LABELS[deck]} ${deckWords(deck).length}`, {
              size: 's',
              variant: plan.deck === deck ? 'primary' : 'quiet',
              onclick: () => updatePlan({ ...plan, deck }, draw)
            })
          )
        ),
        el('h4', { text: '新词出词顺序' }),
        el(
          'div',
          { class: 'vocab-plan-presets' },
          ...([
            ['smart', '智能重排（推荐）'],
            ['freq_core', '考频核心'],
            ['freq_desc', '考频降序'],
            ['random', '日期乱序'],
            ['alpha', '字母序']
          ] as Array<[VocabPlanOrder, string]>).map(([value, label]) =>
            button(label, {
              size: 's',
              variant: plan.order === value ? 'primary' : 'quiet',
              onclick: () => updatePlan({ ...plan, order: value }, draw)
            })
          )
        ),
        el('h4', { text: '新旧词混合' }),
        el(
          'div',
          { class: 'vocab-plan-presets' },
          ...([
            ['review_first', '先复习'],
            ['interleave', '穿插混合'],
            ['new_first', '先新词']
          ] as Array<[VocabMixMode, string]>).map(([value, label]) =>
            button(label, {
              size: 's',
              variant: plan.mixMode === value ? 'primary' : 'quiet',
              onclick: () => updatePlan({ ...plan, mixMode: value }, draw)
            })
          )
        ),
        el(
          'label',
          { class: 'vocab-plan-toggle' },
          (() => {
            const box = el('input', { type: 'checkbox' })
            box.checked = plan.skipStopwords
            box.addEventListener('change', () =>
              updatePlan({ ...plan, skipStopwords: box.checked }, draw)
            )
            return box
          })(),
          `自动跳过 ${STOPWORDS.size} 个基础功能词（the / be / of / and…）`
        ),
        el('h4', { text: '考研目标日期' }),
        targetInput,
        advice,
        el(
          'div',
          { class: 'vocab-plan-quick' },
          button(`一键斩掉 ${STOPWORDS.size} 个基础功能词`, {
            variant: 'solid',
            size: 's',
            onclick: () =>
              confirmAction({
                title: '一键斩掉基础功能词',
                subtitle: `${STOPWORDS.size} 词`,
                message: `将 ${STOPWORDS.size} 个 the / be / of / and 等基础功能词标为已掌握，不再进入新词队列与统计。`,
                confirmLabel: '确认斩词',
                onConfirm: () => {
                  const count = batchMarkMastered([...STOPWORDS])
                  data = loadVocabData()
                  scheduleVocabSync()
                  showToast(`已斩掉 ${count} 个基础功能词`)
                  close()
                  render()
                }
              })
          })
        )
      )
    }
    draw()
    close = openPanel({ title: '计划设置', subtitle: '自定义每日新词与复习节奏', body: panelEl })
  }

  function openMoreMenu(): void {
    let close: () => void = () => undefined
    const items = [
      button('导入旧版数据', { variant: 'quiet', onclick: () => { close(); fileInput.click() } }),
      button('导出 JSON', { variant: 'quiet', onclick: () => { close(); exportJson() } }),
      button('同步词库到 VC', {
        variant: 'quiet',
        onclick: () => {
          close()
          void mcpSyncVocab({ forceDict: true }).then(() => showToast('已同步词库到 VC')).catch(() => showToast('VC 未启动或同步失败'))
        }
      }),
      button('载入示例进度', { variant: 'quiet', onclick: () => { close(); loadSample() } })
    ]
    close = openPanel({
      title: '数据与同步',
      subtitle: '导入、导出、VC 联动与示例',
      body: el('div', { class: 'vocab-more-menu' }, ...items)
    })
  }

  function render(): void {
    revealCurrent = null
    clear(view)
    view.append(
      test ? renderTest() : sent ? renderSent() : session ? renderStudy() : renderList()
    )
  }

  function renderTopBar(): HTMLElement {
    return el(
      'div',
      { class: 'vocab-top' },
      button('‹ 首页', { variant: 'ghost', size: 's', onclick: ctx.home }),
      el(
        'div',
        { class: 'vocab-top-main' },
        el('h1', { class: 'vocab-title', text: '词库记忆' }),
        button(`${DECK_LABELS[plan.deck]} ${deckWords(plan.deck).length} ▾`, {
          size: 's',
          className: 'vocab-deck-btn',
          title: '切换词书',
          onclick: openDeckPanel
        }),
        el('p', { class: 'vocab-sub', text: `连续坚持 ${studyStreak(data)} 天` })
      ),
      el(
        'div',
        { class: 'vocab-top-links' },
        button('计划设置', { size: 's', onclick: openPlanPanel }),
        button('数据与曲线', { size: 's', variant: 'quiet', onclick: openDataPanel }),
        button('更多 ⋯', { size: 's', variant: 'quiet', onclick: openMoreMenu })
      )
    )
  }

  function renderHideToggle(): HTMLElement {
    return el(
      'div',
      { class: 'vocab-pill-toggle' },
      button('遮挡释义', {
        size: 's',
        variant: hideMeaning ? 'primary' : 'quiet',
        onclick: () => {
          hideMeaning = true
          saveHideMeaning(true)
          render()
        }
      }),
      button('显示释义', {
        size: 's',
        variant: !hideMeaning ? 'primary' : 'quiet',
        onclick: () => {
          hideMeaning = false
          saveHideMeaning(false)
          render()
        }
      })
    )
  }

  function renderHeroBento(): HTMLElement {
    const today = todayStr()
    const stats = computeStats(data, today, plan.deck)
    const progress = planProgress(data, today, plan)
    const reviewGoal = Math.min(plan.dailyReview || Infinity, progress.reviewedToday + progress.dueCount)
    const reviewPercent = reviewGoal > 0 ? Math.min(100, Math.round((progress.reviewedToday / reviewGoal) * 100)) : 100
    const queueTotal = progress.remainingNew + Math.min(progress.dueCount, progress.remainingReview)
    const daysLeft = plan.targetDate
      ? Math.max(0, Math.ceil((new Date(plan.targetDate).getTime() - Date.now()) / 86_400_000))
      : 0
    const eyebrow = daysLeft ? `TODAY'S FOCUS · 距离考研还有 ${daysLeft} 天` : "TODAY'S FOCUS · 每日计划"
    const bar = (value: number, total: number, kind: string): HTMLElement =>
      el(
        'div',
        { class: `vocab-progress ${kind}` },
        el('div', {
          class: 'vocab-progress-fill',
          style: `width:${total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 100}%`
        })
      )

    const primary = el(
      'div',
      { class: 'vocab-hero-primary' },
      el('span', { class: 'vocab-hero-eyebrow', text: eyebrow }),
      el(
        'div',
        { class: 'vocab-hero-metrics' },
        el(
          'div',
          { class: 'vocab-hero-metric' },
          el('span', { class: 'vocab-hero-label', text: '今日新词' }),
          el(
            'div',
            { class: 'vocab-hero-num' },
            el('strong', { text: String(progress.learnedNewToday) }),
            el('span', { text: `/ ${plan.dailyNew}` })
          ),
          bar(progress.learnedNewToday, plan.dailyNew, 'new')
        ),
        el(
          'div',
          { class: 'vocab-hero-metric' },
          el('span', {
            class: `vocab-hero-label${progress.dueCount > 0 ? ' is-hot' : ''}`,
            text: `待复习 ${progress.dueCount} 词`
          }),
          el(
            'div',
            { class: 'vocab-hero-num' },
            el('strong', { text: String(progress.reviewedToday) }),
            el('span', { text: plan.dailyReview ? `/ ${plan.dailyReview}` : '次' })
          ),
          el(
            'div',
            { class: `vocab-progress review${reviewPercent >= 100 ? ' is-done' : ''}` },
            el('div', { class: 'vocab-progress-fill', style: `width:${reviewPercent}%` })
          )
        )
      ),
      button(
        `出词：${orderLabel(plan.order)} · ${
          plan.mixMode === 'review_first' ? '先复习后新词' : plan.mixMode === 'interleave' ? '穿插混合' : '先新词后复习'
        } · ${plan.skipStopwords ? `已跳过 ${STOPWORDS.size} 基础词` : '不跳过基础词'}`,
        { size: 's', variant: 'quiet', className: 'vocab-hero-rhythm', onclick: openPlanPanel }
      ),
      el(
        'div',
        { class: 'vocab-hero-actions' },
        queueTotal > 0
          ? button(`开始今日记忆（${queueTotal} 词） →`, {
              variant: 'primary',
              className: 'vocab-hero-start',
              onclick: () => startToday()
            })
          : el(
              'div',
              { class: 'vocab-hero-done-wrap' },
              el('span', { class: 'vocab-hero-done', text: '今日计划已完成 ✓' }),
              button('+10 词加练', {
                size: 's',
                variant: 'primary',
                className: 'vocab-hero-extra',
                onclick: () => startToday({ extraNew: 10 })
              }),
              button('错词/自测巩固', {
                size: 's',
                variant: 'quiet',
                onclick: openTestSetup
              })
            )
      )
    )

    const metricBtn = (cls: string, label: string, value: number, onPick: () => void): HTMLButtonElement => {
      const btn = button('', { className: 'vocab-metric', onclick: onPick })
      btn.append(
        el('i', { class: `vocab-metric-dot ${cls}` }),
        el('span', { text: label }),
        el('b', { text: String(value) })
      )
      return btn
    }

    const side = el(
      'div',
      { class: 'vocab-hero-side' },
      el(
        'div',
        { class: 'vocab-mastery' },
        el(
          'div',
          { class: 'vocab-mastery-head' },
          el('span', { class: 'vocab-hero-eyebrow', text: '全库掌握进度' }),
          el('span', {
            class: 'vocab-mastery-readout',
            text: `${((stats.mastered / stats.total) * 100).toFixed(1)}% · ${stats.mastered} / ${stats.total}`
          })
        ),
        el(
          'div',
          { class: 'vocab-mastery-bar' },
          el('div', {
            class: 'seg mastered',
            style: `${stats.mastered ? 'min-width:6px;' : ''}width:${(stats.mastered / stats.total) * 100}%`
          }),
          el('div', {
            class: 'seg learning',
            style: `${stats.learning ? 'min-width:6px;' : ''}width:${(stats.learning / stats.total) * 100}%`
          }),
          el('div', { class: 'seg unlearned' })
        ),
        el(
          'div',
          { class: 'vocab-mastery-metrics' },
          metricBtn('mastered', '已掌握', stats.mastered, () => { filter = 'mastered'; render() }),
          metricBtn('learning', '学习中', stats.learning, () => { filter = 'learning'; render() }),
          metricBtn('wrong', '错词', stats.wrong, () => { filter = 'wrong'; render() })
        )
      ),
      renderModes()
    )
    return el('div', { class: 'vocab-hero-bento' }, primary, side)
  }

  function renderList(): HTMLElement {
    const today = todayStr()
    const stats = computeStats(data, today, plan.deck)
    const scope = deckWords(plan.deck)
    const newCount = scope.filter((word) => {
      const rec = data.srs[word]
      return !rec || rec.s === 0
    }).length
    const filterCounts: Record<FilterKey, number> = {
      due: stats.due,
      all: scope.length,
      new: newCount,
      learning: stats.learning,
      mastered: stats.mastered,
      wrong: stats.wrong,
      fav: scope.filter((word) => data.fav[word]).length
    }

    const filters = el('div', { class: 'vocab-filters' })
    for (const item of FILTERS) {
      const count = filterCounts[item.key]
      const btn = button('', {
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
      btn.append(
        document.createTextNode(item.label),
        el('span', {
          class: `vocab-chip-count${count === 0 ? ' is-zero' : ''}${(item.key === 'wrong' || item.key === 'due') && count > 0 ? ' is-hot' : ''}`,
          text: String(count)
        })
      )
      filters.append(btn)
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

    const body = el('div', { class: 'vocab-body' })

    function renderBody(): void {
      clear(body)
      const words = selectWords(data, filter, query, today, plan)
      if (filter === 'all' && !query.trim()) {
        const rank = (word: string): number => {
          const rec = data.srs[word]
          if (isWrong(rec)) return 0
          if (data.fav[word]) return 1
          if (rec?.s === 1) return 2
          if (!rec || rec.s === 0) return 3
          return 4
        }
        words.sort((a, b) => rank(a) - rank(b))
      }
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
      const grid = el('div', { class: `vocab-list ${viewMode === 'compact' ? 'is-compact' : ''}` })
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
      const visible = selectWords(data, filter, query, today, plan)
      manageCountEl = el('b', { text: String(selected.size) })
      manageMasterBtn = button(`✓ 标为已掌握${selected.size ? `（${selected.size}）` : ''}`, {
        variant: 'primary',
        size: 's',
        disabled: !selected.size,
        onclick: () => {
          if (!selected.size) return
          const count = batchMarkMastered(Array.from(selected))
          data = loadVocabData()
          selected.clear()
          managing = false
          showToast(`已标为已掌握 ${count} 词`)
          render()
        }
      })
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
        manageMasterBtn,
        manageDeleteBtn
      )
    }

    const section = el(
      'section',
      { class: 'vocab' },
      renderTopBar(),
      renderHeroBento(),
      managing ? renderManageBar() : null,
      emptyBanner,
      el(
        'div',
        { class: 'vocab-toolbar' },
        filters,
        el(
          'div',
          { class: 'vocab-toolbar-right' },
          search,
          renderHideToggle(),
          button(viewMode === 'card' ? '紧凑视图' : '卡片视图', {
            size: 's',
            variant: 'quiet',
            title: '切换词表视图',
            onclick: () => {
              viewMode = viewMode === 'card' ? 'compact' : 'card'
              render()
            }
          }),
          button(managing ? '完成' : '批量管理', {
            size: 's',
            variant: managing ? 'primary' : 'quiet',
            onclick: () => {
              managing = !managing
              selected.clear()
              render()
            }
          })
        )
      ),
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
    const wrong = isWrong(rec)

    const cnNode = el('span', {
      class: `vocab-cn${hideMeaning ? ' is-hidden' : ''}`,
      text: hideMeaning ? '轻点偷看释义' : info?.cn || '—'
    })
    const micro = wordMicroBadge(word)
    const main = el(
      'button',
      { class: 'vocab-main', type: 'button' },
      el(
        'span',
        { class: 'vocab-main-top' },
        el('span', { class: 'vocab-word', text: word }),
        info?.ipa ? el('span', { class: 'vocab-word-ipa', text: info.ipa }) : null,
        wrong
          ? el('span', { class: 'vocab-badge wrong', text: '错词' })
          : micro
            ? el('span', { class: `vocab-micro ${micro.cls}`, text: micro.text })
            : null
      ),
      cnNode
    )
    if (hideMeaning) {
      let peeked = false
      cnNode.addEventListener('click', (event) => {
        event.stopPropagation()
        peeked = !peeked
        cnNode.textContent = peeked ? info?.cn || '—' : '轻点偷看释义'
        cnNode.classList.toggle('is-hidden', !peeked)
      })
    }
    const itemClass = `vocab-item${status === 'mastered' ? ' is-mastered' : ''}${wrong ? ' is-wrong' : ''}${status === 'learning' ? ' is-learning' : ''}`
    if (managing) {
      const box = el('input', { type: 'checkbox', class: 'manage-check', 'aria-label': `选择 ${word}` })
      const chosen = selected.has(word)
      box.checked = chosen
      const row = el('div', { class: `${itemClass} manage${chosen ? ' on' : ''}` }, box, main)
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

    main.addEventListener('click', () => openWordDetail(word))

    const check = button('', {
      size: 's',
      className: `vocab-check${status === 'mastered' ? ' on' : ''}`,
      title: status === 'mastered' ? '恢复学习' : '斩词（标为已掌握）',
      onclick: () => toggleMastered(word)
    })
    check.append(checkIcon(status === 'mastered'))
    check.setAttribute('aria-label', status === 'mastered' ? '恢复学习' : '标为已掌握')
    const speak = button('♪', {
      size: 's',
      variant: 'quiet',
      className: 'vocab-row-speak',
      title: '朗读',
      onclick: () => speakWord(word)
    })
    const star = button(liked ? '★' : '☆', {
      size: 's',
      className: `vocab-star${liked ? ' on' : ''}`,
      title: liked ? '取消收藏' : '收藏',
      onclick: (e) => toggleFav(word, e.currentTarget as HTMLButtonElement)
    })
    const exampleBtn = button('', {
      size: 's',
      variant: 'quiet',
      className: 'vocab-example-btn',
      title: '查看真题例句',
      onclick: () => openWordDetail(word)
    })
    exampleBtn.append(svgIcon(['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z']))
    const actions = el(
      'div',
      { class: 'vocab-row-actions' },
      el('div', { class: 'vocab-actions-left' }, speak, exampleBtn),
      el('div', { class: 'vocab-actions-right' }, check, star)
    )
    return el('div', { class: itemClass }, main, actions)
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
          el('span', { class: 'vocab-mode-icon' }, modeIcon(def.name)),
          el('strong', { text: def.name }),
          el('span', { class: 'vocab-mode-arrow', text: '↗' })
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

  function relationChips(kind: RelationKind, word: string, hideEmpty = false): HTMLElement[] {
    const index = kind === 'sim' ? SIM_INDEX : SYN_INDEX
    const groups = index.get(word) ?? []
    const label = kind === 'sim' ? '形近词' : '近义词'
    if (!groups.length) {
      return hideEmpty ? [] : [el('span', { class: 'vocab-slot-chip', text: `${label} · 未收录` })]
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
        el(
          'div',
          { class: 'vocab-detail-word-row' },
          el('h2', { class: 'vocab-detail-word', text: word }),
          info?.ipa ? el('span', { class: 'vocab-detail-ipa', text: info.ipa }) : null,
          button('♪', { size: 's', variant: 'quiet', title: '朗读单词', onclick: () => speakWord(word) })
        ),
        el(
          'p',
          { class: 'vocab-detail-meta' },
          [
            info ? CEFR_LABEL(info.cefr) : '',
            info && info.freq ? `考频 ${info.freq} 次` : '',
            info && info.flags & VOCAB_FLAG.CORE ? '真题核心' : info && info.flags & VOCAB_FLAG.BEYOND_KS3000 ? '超高中课标' : '',
            info?.category || ''
          ]
            .filter(Boolean)
            .join(' · ')
        ),
        el('p', { class: 'vocab-detail-cn' }, formatPosMeaning(info?.cn || '—')),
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
        { class: 'vocab-detail-actions' },
        button(status === 'mastered' ? '↺ 恢复学习' : '✓ 标为已掌握', {
          size: 's',
          variant: status === 'mastered' ? 'quiet' : 'primary',
          onclick: () => { toggleMastered(word); close() }
        }),
        button('✗ 标为错词', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            markWordWrong(word)
            data = loadVocabData()
            showToast(`已标为错词：${word}`)
            close()
          }
        }),
        button(liked ? '★ 取消收藏' : '★ 收藏', {
          size: 's',
          variant: 'quiet',
          onclick: () => { toggleFav(word); render() }
        }),
        button('开始复习此词', { size: 's', variant: 'quiet', onclick: () => { startFrom(word); close() } })
      ),
      renderNetemExample(word, () => renderExamples(word, findExampleSentences(word))),
      el(
        'div',
        { class: 'vocab-slot-chips' },
        ...relationChips('sim', word),
        ...relationChips('syn', word)
      ),
      el(
        'details',
        { class: 'vocab-archive' },
        el('summary', { text: '记忆档案' }),
        el(
          'div',
          { class: 'vocab-detail-grid' },
          kv('阶段', STATUS_LABEL[status]),
          kv('下次复习', rec?.due || '—'),
          kv('遗忘/连对', `${rec?.lapses ?? 0} / ${rec?.r ?? 0}`),
          kv('词频', info ? String(info.freq) : '—')
        )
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
    const stats = computeStats(data, today, plan.deck)
    const history = reviewHistory(data, 14)
    const curve = memoryCurve(data, plan.deck)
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

    const syncInfo = loadVocabSyncInfo()
    const syncStatus = el('p', {
      class: 'vocab-sync-status',
      text: syncInfo
        ? `上次同步：${formatSyncTime(syncInfo.syncedAt)} · 已同步 ${syncInfo.trackedCount} 词`
        : '尚未同步到 VC；保持 KY 与 VC 同时在线，或点击下方按钮立即推送。'
    })
    const syncBtn = button('立即同步词库到 VC', {
      variant: 'quiet',
      size: 's',
      onclick: () => {
        syncBtn.disabled = true
        syncBtn.textContent = '同步中…'
        void mcpSyncVocab()
          .then((info) => {
            syncStatus.textContent = `上次同步：${formatSyncTime(info.syncedAt)} · 已同步 ${info.trackedCount} 词${info.sentDict ? ' · 已上传词典' : ''}`
            showToast('词库已同步到 VC')
          })
          .catch((error: unknown) => {
            showToast(`词库同步失败：${error instanceof Error ? error.message : String(error)}`)
          })
          .finally(() => {
            syncBtn.disabled = false
            syncBtn.textContent = '立即同步词库到 VC'
          })
      }
    })
    const syncBox = el(
      'section',
      { class: 'vocab-sync-box' },
      el('h4', { class: 'vocab-data-title', text: 'VC 词库同步' }),
      syncStatus,
      syncBtn
    )

    const body = el(
      'div',
      { class: 'vocab-data-panel' },
      grid,
      el('h4', { class: 'vocab-data-title', text: '近 14 天复习量' }),
      chart,
      el('h4', { class: 'vocab-data-title', text: '记忆阶段分布（按下次复习间隔）' }),
      curveTotal
        ? curveBox
        : el('div', { class: 'vocab-empty' }, el('p', { text: '还没有学习中的单词。' })),
      syncBox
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
      const due = !!rec && rec.s === 1 && !!rec.due && rec.due <= today
      const fresh =
        (!rec || rec.s === 0) && (!plan.skipStopwords || !STOPWORDS.has(word.toLowerCase()))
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
    const remaining = session ? session.words.slice(pos) : []
    const remainingNew = remaining.filter((word) => (data.srs[word]?.s ?? 0) === 0).length
    const remainingReview = remaining.length - remainingNew

    const head = el(
      'div',
      { class: 'vocab-top vocab-study-top' },
      button('‹ 退出', { variant: 'ghost', size: 's', onclick: endSession }),
      el('span', {
        class: 'vocab-study-count',
        text: `本轮 ${total ? Math.min(pos + 1, total) : 0} / ${total} · 剩 ${remainingNew} 新词 · ${remainingReview} 复习`
      }),
      el(
        'div',
        { class: 'vocab-study-tools' },
        button(autoSpeak ? '🔊 自动发音' : '🔇 自动发音', {
          size: 's',
          variant: autoSpeak ? 'primary' : 'quiet',
          title: '切到新词自动朗读英文',
          onclick: () => {
            autoSpeak = !autoSpeak
            saveAutoSpeak(autoSpeak)
            render()
          }
        }),
        button('↶ 撤销', {
          size: 's',
          variant: 'quiet',
          disabled: !session?.undoStack.length,
          onclick: undoLast
        })
      )
    )

    if (!session || pos >= total) {
      const rated = session?.rated || 0
      const accuracy = rated ? Math.round(((session?.correctCount || 0) / rated) * 100) : 0
      const wrongWords = session?.wrongReviewWords ?? []
      const done = el(
        'div',
        { class: 'vocab-done' },
        el('strong', { text: '本轮记忆完成' }),
        el('p', { text: `今日累计已复习 ${reviewedToday} 词` }),
        el(
          'div',
          { class: 'vocab-done-stats' },
          el('div', {}, el('b', { text: String(rated) }), el('span', { text: '本轮记忆' })),
          el('div', {}, el('b', { text: `${accuracy}%` }), el('span', { text: '认识率' })),
          el('div', {}, el('b', { text: String(session?.masteredCount || 0) }), el('span', { text: '本轮斩词' }))
        ),
        wrongWords.length
          ? el(
              'div',
              { class: 'vocab-done-wrong' },
              el('h4', { text: `本轮薄弱词（${wrongWords.length}）` }),
              ...wrongWords.map((word) =>
                el(
                  'div',
                  { class: 'vocab-done-wrong-row' },
                  el('b', { text: word }),
                  el('span', { text: WORD_MAP.get(word)?.cn || '—' })
                )
              )
            )
          : null,
        el(
          'div',
          { class: 'vocab-done-actions' },
          wrongWords.length
            ? button(`仅重背这 ${wrongWords.length} 个错词`, {
                variant: 'primary',
                onclick: () => {
                  session = createSession([...wrongWords])
                  render()
                }
              })
            : null,
          button('返回词库', { variant: wrongWords.length ? 'quiet' : 'primary', onclick: endSession }),
          button('+10 词加练', { variant: 'quiet', onclick: () => startToday({ extraNew: 10 }) })
        )
      )
      return el('section', { class: 'vocab vocab-study-view' }, head, done)
    }

    const word = session.words[pos]
    const info = WORD_MAP.get(word)
    const rec = data.srs[word]
    const liked = !!data.fav[word]
    const wrong = isWrong(rec)
    const requeued = (session.requeued[word] || 0) > 0
    const preview = previewReviewIntervals(rec)
    const ipa = info?.ipa || ipaForWord(word)
    let revealed = !hideMeaning

    const progress = el(
      'div',
      { class: 'vocab-study-progress' },
      el('div', {
        class: 'vocab-study-progress-fill',
        style: `width:${total ? Math.round((pos / total) * 100) : 0}%`
      })
    )

    const tag = requeued
      ? '本轮巩固'
      : wrong
        ? '错词回炉'
        : rec && rec.s > 0
          ? `复习 · 第 ${rec.r} 次`
          : '新词'
    const freqLabel = !info ? '' : info.freq >= 500 ? '高频核心' : info.freq >= 80 ? '考研进阶' : '低频难词'

    const revealContent = el(
      'div',
      { class: 'vocab-card-reveal-content' },
      el('div', { class: 'vocab-card-cn' }, formatPosMeaning(info?.cn || '—')),
      renderNetemExample(word, () => renderExamples(word, findExampleSentences(word, 2))),
      ...relationChips('sim', word, true).slice(0, 1),
      ...relationChips('syn', word, true).slice(0, 1)
    )
    const recallBox = el(
      'div',
      { class: `vocab-recall-box${revealed ? ' hidden' : ''}` },
      el('span', { text: '点击卡片空白处或按 Space 查看释义' })
    )
    const revealBody = el('div', { class: 'vocab-card-reveal-body' })
    if (revealed) {
      revealBody.append(revealContent)
    }

    const card = el(
      'div',
      { class: 'vocab-card' },
      el(
        'div',
        { class: 'vocab-card-top' },
        el('span', { class: 'vocab-card-identity', text: tag }),
        el(
          'div',
          { class: 'vocab-card-tools' },
          button('ⓘ', { size: 's', variant: 'quiet', title: '详情', onclick: () => openWordDetail(word) }),
          button(liked ? '★' : '☆', {
            size: 's',
            variant: 'quiet',
            className: `vocab-star${liked ? ' on' : ''}`,
            title: liked ? '取消收藏' : '收藏',
            onclick: () => toggleFav(word)
          }),
          button('✓', {
            size: 's',
            variant: 'quiet',
            className: 'vocab-card-master',
            title: '斩词（K）',
            onclick: () => masterAndAdvance(word)
          })
        )
      ),
      el('h2', { class: 'vocab-card-word', text: word }),
      el(
        'div',
        { class: 'vocab-card-meta' },
        freqLabel ? el('span', { text: freqLabel }) : null,
        ipa ? el('span', { class: 'vocab-card-ipa', text: ipa }) : null,
        button('♪', { size: 's', variant: 'quiet', title: '朗读（R）', onclick: () => speakWord(word) })
      ),
      recallBox,
      revealBody
    )
    const reveal = (): void => {
      if (revealed) return
      revealed = true
      recallBox.remove()
      revealBody.replaceChildren(revealContent)
      revealBody.classList.add('is-revealed')
      dock.replaceChildren(renderRateDock())
      revealCurrent = null
    }
    card.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a, summary, details')) return
      reveal()
    })
    revealCurrent = revealed ? null : reveal

    if (autoSpeak && lastSpokenWord !== word) {
      lastSpokenWord = word
      window.setTimeout(() => speakWord(word), 80)
    }

    function renderRateDock(): HTMLElement {
      if (!revealed) {
        return el(
          'div',
          { class: 'vocab-rate-dock pre-reveal' },
          button('显示释义 [Space]', { variant: 'primary', className: 'vocab-dock-reveal', onclick: reveal }),
          button('太简单 · 直接斩词 [K]', { variant: 'quiet', onclick: () => masterAndAdvance(word) })
        )
      }
      const keys: Array<{ label: string; preview: string; key: string; cls: string; fn: () => void }> = [
        { label: '不认识', preview: preview['0'], key: '1', cls: 'wrong', fn: () => rate(0) },
        { label: '模糊', preview: preview['1'], key: '2', cls: 'fuzzy', fn: () => rate(1) },
        { label: '认识', preview: preview['2'], key: '3', cls: 'good', fn: () => rate(2) },
        { label: '斩词', preview: preview.K, key: 'K', cls: 'master', fn: () => masterAndAdvance(word) }
      ]
      return el(
        'div',
        { class: 'vocab-rate-dock' },
        ...keys.map((item) => {
          const btn = button('', { className: `vocab-rate-key ${item.cls}`, onclick: item.fn })
          btn.append(
            el('strong', { text: item.label }),
            el('small', { text: item.preview }),
            el('kbd', { text: item.key })
          )
          return btn
        })
      )
    }
    const dock = el('div', { class: 'vocab-dock-wrap' }, renderRateDock())

    return el(
      'section',
      { class: 'vocab vocab-study-view' },
      head,
      progress,
      el(
        'div',
        { class: 'vocab-study' },
        card,
        dock,
        el('p', {
          class: 'vocab-shortcut-hint',
          text: 'Space 翻面 · 1 不认识 · 2 模糊 · 3 认识 · K 斩词 · R 朗读 · Z 撤销 · Esc 退出'
        })
      )
    )
  }

  function pushUndo(word: string): void {
    if (!session) return
    const today = todayStr()
    session.undoStack.push({
      word,
      prevRec: data.srs[word] ? { ...data.srs[word] } : undefined,
      prevFav: Boolean(data.fav[word]),
      prevNewToday: Boolean(data.newLog[today]?.[word]),
      prevRevToday: data.revLog[today] || 0,
      prevPos: session.pos,
      prevWords: [...session.words],
      prevRequeued: { ...session.requeued },
      prevMasteredCount: session.masteredCount,
      prevCorrectCount: session.correctCount,
      prevWrongWords: [...session.wrongReviewWords]
    })
    if (session.undoStack.length > 20) session.undoStack.shift()
  }

  function createSession(words: string[]): Session {
    return {
      words,
      pos: 0,
      rated: 0,
      undoStack: [],
      requeued: {},
      masteredCount: 0,
      correctCount: 0,
      wrongReviewWords: []
    }
  }

  function startFrom(word: string): void {
    const words = selectWords(data, filter, query, todayStr(), plan)
    const index = words.indexOf(word)
    session = createSession(index >= 0 ? words.slice(index) : [word, ...words])
    render()
  }

  function startToday(options: { extraNew?: number } = {}): void {
    const today = todayStr()
    let words = todayQueue(data, today, plan)
    if (options.extraNew) {
      const extra = deckWords(plan.deck)
        .filter((w) => !data.srs[w] && (!plan.skipStopwords || !STOPWORDS.has(w.toLowerCase())))
        .slice(0, options.extraNew)
      words = words.concat(extra.filter((w) => !words.includes(w)))
    }
    if (!words.length) {
      showToast('今天没有待复习的单词')
      return
    }
    session = createSession(words)
    render()
  }

  function endSession(): void {
    session = null
    render()
  }

  function advance(): void {
    if (!session) return
    session.pos += 1
    session.rated += 1
    render()
  }

  function masterAndAdvance(word: string): void {
    if (!session) return
    pushUndo(word)
    markWordMastered(word)
    data = loadVocabData()
    session.masteredCount += 1
    showToast(`已标为已掌握 · ${word} · Z 撤销`)
    advance()
  }

  function rate(quality: 0 | 1 | 2): void {
    if (!session) return
    const word = session.words[session.pos]
    if (!word) return
    pushUndo(word)
    applyReview(data, word, quality)
    persist()
    data = loadVocabData()
    if (quality === 2) session.correctCount += 1
    if (quality === 0 && !session.wrongReviewWords.includes(word)) {
      session.wrongReviewWords.push(word)
    }
    if (quality === 0 && (session.requeued[word] || 0) < 2) {
      session.requeued[word] = (session.requeued[word] || 0) + 1
      session.words.splice(session.pos + 4, 0, word)
    }
    advance()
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
    const currentWord = session.words[session.pos]
    if (event.key === 'Escape') {
      event.preventDefault()
      endSession()
    } else if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault()
      revealCurrent?.()
    } else if ((event.key === 'k' || event.key === 'K' || event.key === '4') && currentWord) {
      event.preventDefault()
      masterAndAdvance(currentWord)
    } else if ((event.key === 'r' || event.key === 'R') && currentWord) {
      event.preventDefault()
      speakWord(currentWord)
    } else if ((event.key === 'z' || event.key === 'Z') && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      undoLast()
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
