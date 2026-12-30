import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import { connectorChat, probeConnector } from '../../core/connector'
import { leaveFocusMode, onFocusChange, toggleFocusMode } from '../../core/focus'
import { quoteToVc } from '../../core/quote'
import type { AnswerRecord, MathQuestion, MathSubject } from './model'
import { answerAsText, extractQuestions, normalizeQuestion, subjectName, subjectShort, typeLabel } from './model'
import {
  exportBank,
  importFromText,
  loadBank,
  loadNotes,
  loadState,
  mergeQuestions,
  saveBank,
  saveNote,
  saveNotes,
  saveState
} from './store'
import { sampleQuestions } from './sample'
import { mathNode, setMathText } from './tex'
import { createScratchpad } from './scratchpad'
import { addWrongQuestion } from '../wrongbook/store'
import 'katex/dist/katex.min.css'
import './style.css'

const ANSWER_LETTERS = 'ABCDEFGH'

type StatusFilter = '' | 'unanswered' | 'wrong' | 'noted'

function stamp(ts: number): string {
  if (!ts) return '—'
  const date = new Date(ts)
  const pad = (value: number): string => (value < 10 ? `0${value}` : String(value))
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function progressText(record: AnswerRecord | undefined): string {
  if (!record || !record.n) return '还未记录作答'
  return `本题作答 ${record.n} 次 · 最近一次${record.ok ? '答对' : '答错'}`
}

function expectedChoiceLetter(question: MathQuestion): string {
  const raw = Array.isArray(question.answer) ? question.answer[0] : question.answer
  const matched = String(raw ?? '')
    .trim()
    .toUpperCase()
    .match(/^([A-H])(?:\s*[.．、,，:：)）])?$/)
  return matched ? matched[1] : ''
}

function normalizeBlank(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, '')
    .replace(/，/g, ',')
    .replace(/；/g, ';')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
}

function blankAccepted(question: MathQuestion): string[] {
  if (Array.isArray(question.answer)) {
    return question.answer.map((item) => normalizeBlank(String(item))).filter(Boolean)
  }
  const text = String(question.answer ?? '')
  return [normalizeBlank(text), text ? normalizeBlank(answerAsText(question)) : ''].filter(Boolean)
}

function pickedDisplay(question: MathQuestion, picked: AnswerRecord['picked'] | null): string {
  if (picked == null || picked === '') return ''
  if (typeof picked === 'number') return String(picked)
  const text = String(picked).trim()
  if (question.type === 'choice') {
    const letter = text.toUpperCase().match(/^([A-H])(?:\s*[.．、,，:：)）])?$/)?.[1]
    if (letter) {
      const index = ANSWER_LETTERS.indexOf(letter)
      const option = question.options[index]
      return option ? `${letter}. ${option}` : letter
    }
  }
  return text
}

function isShortOption(text: string): boolean {
  return text.trim().length <= 32 && !/[\n\r]|\\begin/.test(text)
}

function stepText(question: MathQuestion): string {
  return (
    question.explainSteps.map((step) => `${step.h ? `${step.h}：` : ''}${step.md}`).join('\n') ||
    question.explanation
  )
}

/* 模型偶尔带 Markdown 加粗 / 分隔线，去掉后再按公式排版 */
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^---+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/* 模型偶尔会在 JSON 外包 ``` 或说明文字，这里只截取第一个 JSON 结构 */
function jsonFromText(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)
  const body = fenced ? fenced[1] : text
  const start = body.search(/[[{]/)
  const end = Math.max(body.lastIndexOf('}'), body.lastIndexOf(']'))
  if (start < 0 || end <= start) throw new Error('模型返回里没有找到 JSON')
  return JSON.parse(body.slice(start, end + 1)) as unknown
}

function parseMathHashQuery(): { batch: string; focus: string } {
  const hash = window.location.hash || ''
  const question = hash.indexOf('?')
  if (question < 0) return { batch: '', focus: '' }
  const params = new URLSearchParams(hash.slice(question + 1))
  return {
    batch: (params.get('batch') || '').trim(),
    focus: (params.get('focus') || '').trim()
  }
}

/* 知识手册 / 框架速记：全屏面板内嵌 public 下的静态页 */
function openMathDoc(title: string, src: string): void {
  const frame = el('iframe', { class: 'math-frame', src, title, loading: 'lazy' })
  const hint = el('p', { class: 'math-frame-hint', text: '资源未找到' })
  hint.hidden = true
  const body = el('div', { class: 'math-frame-wrap' }, frame, hint)

  const fail = (): void => {
    frame.hidden = true
    hint.hidden = false
  }
  frame.addEventListener('error', fail)

  openPanel({ size: 'full', title, body })

  void fetch(src, { method: 'HEAD' })
    .then((response) => {
      if (!response.ok) fail()
    })
    .catch(() => {
      /* 离线或 file:// 下无法探测，交给 iframe 自身的 error 事件 */
    })
}

export const mount: ModuleMount = (root, ctx) => {
  let bank = loadBank()
  let state = loadState()
  let notes = loadNotes()

  let filterSubject: '' | MathSubject = ''
  let filterChapter = ''
  let filterPaper = 0
  let filterStatus: StatusFilter = ''
  let filterSource = ''
  let search = ''
  let limit = 100
  let selectedId = bank[0]?.id ?? ''
  let focusMode = false
  let showReviewCard = false

  let noteTimer = 0
  let pendingNote: { id: string; text: string } | null = null

  const page = el('div', { class: 'math-page' })
  const progressPill = el('span', { class: 'math-progress-pill', text: '共 0 题 · 已答 0 · 正确率 —' })
  const batchPill = el('div', { class: 'math-current-batch', hidden: true })
  const focusIndexPill = el('span', { class: 'math-focus-index', hidden: true })
  let focusBtnEl: HTMLButtonElement | null = null
  let scratchBtnEl: HTMLButtonElement | null = null

  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'hidden-input'
  })
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    fileInput.value = ''
    if (file) void importFile(file)
  })

  const scratch = createScratchpad({
    onOpenChange: () => {
      syncScratchUi()
    }
  })

  const header = el(
    'header',
    { class: 'math-head' },
    button('‹ 首页', {
      variant: 'ghost',
      size: 's',
      onclick: () => {
        flushNote()
        ctx.home()
      }
    }),
    el('h1', { class: 'math-title', text: '数学' }),
    batchPill,
    focusIndexPill,
    progressPill,
    el(
      'div',
      { class: 'math-actions' },
      (focusBtnEl = button('专注模式', {
        size: 's',
        variant: 'ghost',
        className: 'math-focus-btn',
        onclick: () => setFocusMode(!focusMode)
      })),
      (scratchBtnEl = button('演草纸', {
        size: 's',
        variant: 'ghost',
        className: 'math-scratch-btn',
        onclick: () => scratch.toggle()
      })),
      button('工具与资料', { variant: 'ghost', size: 's', onclick: () => openToolsPanel() }),
      fileInput
    )
  )

  const subjectDefs: Array<{ key: '' | MathSubject; label: string }> = [
    { key: '', label: '全部' },
    { key: 'calc', label: '高数' },
    { key: 'linear', label: '线代' },
    { key: 'prob', label: '概率' }
  ]
  const chipButtons: Array<{ key: '' | MathSubject; node: HTMLButtonElement }> = []
  const chips = el('div', { class: 'math-chips' })
  for (const def of subjectDefs) {
    const node = button(def.label, {
      size: 's',
      className: 'math-chip',
      onclick: () => {
        flushNote()
        filterSubject = def.key
        filterChapter = ''
        limit = 100
        renderChapters()
        renderList()
        renderDetail()
      }
    })
    chipButtons.push({ key: def.key, node })
    chips.append(node)
  }

  const statusDefs: Array<{ key: StatusFilter; label: string }> = [
    { key: '', label: '全部' },
    { key: 'unanswered', label: '未做' },
    { key: 'wrong', label: '错题' },
    { key: 'noted', label: '有笔记' }
  ]
  const statusButtons: Array<{ key: StatusFilter; node: HTMLButtonElement }> = []
  const statusTabs = el('div', { class: 'math-status-tabs', role: 'group', 'aria-label': '作答状态' })
  for (const def of statusDefs) {
    const node = button(def.label, {
      size: 's',
      variant: 'quiet',
      className: 'math-status-tab',
      onclick: () => {
        flushNote()
        filterStatus = def.key
        limit = 100
        renderList()
        renderDetail()
      }
    })
    statusButtons.push({ key: def.key, node })
    statusTabs.append(node)
  }

  const paperDefs: Array<{ key: number; label: string }> = [
    { key: 0, label: '全部' },
    { key: 1, label: '数学一' },
    { key: 2, label: '数学二' },
    { key: 3, label: '数学三' }
  ]
  const paperButtons: Array<{ key: number; node: HTMLButtonElement }> = []
  const paperChips = el('div', { class: 'math-chips' })
  for (const def of paperDefs) {
    const node = button(def.label, {
      size: 's',
      className: 'math-chip',
      onclick: () => {
        flushNote()
        filterPaper = def.key
        limit = 100
        renderList()
        renderDetail()
      }
    })
    paperButtons.push({ key: def.key, node })
    paperChips.append(node)
  }

  const chapterSelect = el('select', { class: 'math-select', 'aria-label': '章节筛选' })
  chapterSelect.addEventListener('change', () => {
    flushNote()
    filterChapter = chapterSelect.value
    limit = 100
    renderList()
    renderDetail()
  })

  const sourceSelect = el('select', { class: 'math-select math-source-select', 'aria-label': '来源/套卷筛选' })
  const sourceField = el(
    'label',
    { class: 'math-filter-field', hidden: true },
    el('span', { class: 'math-filter-label', text: '来源' }),
    sourceSelect
  )
  sourceSelect.addEventListener('change', () => {
    flushNote()
    filterSource = sourceSelect.value
    showReviewCard = false
    limit = 100
    if (!filterSource) clearBatchQuery()
    renderSources()
    renderList()
    renderDetail()
  })

  const searchInput = el('input', {
    class: 'math-search',
    type: 'search',
    placeholder: '搜索题干…',
    'aria-label': '搜索题干'
  })
  let searchTimer = 0
  searchInput.addEventListener('input', () => {
    flushNote()
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      search = searchInput.value
      limit = 100
      renderList()
      renderDetail()
    }, 150)
  })

  const filterResultEl = el('span', { class: 'math-filter-result', text: '筛选结果 0 道' })
  const resetBtn = button('重置筛选', {
    variant: 'ghost',
    size: 's',
    disabled: true,
    onclick: () => resetFilters()
  })
  const filterDrawer = el(
    'div',
    { class: 'math-filter-drawer', hidden: true },
    el(
      'div',
      { class: 'math-filter-group' },
      el('span', { class: 'math-filter-label', text: '科目' }),
      chips
    ),
    el(
      'div',
      { class: 'math-filter-group' },
      el('span', { class: 'math-filter-label', text: '试卷' }),
      paperChips
    ),
    el(
      'label',
      { class: 'math-filter-field' },
      el('span', { class: 'math-filter-label', text: '章节' }),
      chapterSelect
    ),
    sourceField,
    el('div', { class: 'math-filter-foot' }, filterResultEl, resetBtn)
  )
  const filterToggleBtn = button('筛选', {
    size: 's',
    variant: 'quiet',
    className: 'math-filter-toggle',
    onclick: () => {
      filterDrawer.hidden = !filterDrawer.hidden
      filterToggleBtn.setAttribute('aria-expanded', String(!filterDrawer.hidden))
    }
  })
  filterToggleBtn.setAttribute('aria-expanded', 'false')
  const sidebarControls = el(
    'div',
    { class: 'math-sidebar-controls' },
    el('div', { class: 'math-sidebar-search' }, searchInput, filterToggleBtn),
    statusTabs,
    filterDrawer
  )

  const listScroll = el('div', { class: 'math-list-scroll' })
  const listPane = el('aside', { class: 'math-list-pane' }, sidebarControls, listScroll)
  const detailPane = el('section', { class: 'math-detail-pane' })
  const layout = el('div', { class: 'math-layout' }, listPane, detailPane, scratch.el)

  page.append(header, layout)
  root.append(page)

  let detailActions: {
    selectOption: (index: number) => void
    check: () => void
    hint: () => void
    prev: () => void
    next: () => void
  } | null = null

  function activeAdvancedFilterCount(): number {
    return [filterSubject, filterPaper, filterChapter, filterSource].filter(Boolean).length
  }

  function syncFilterUi(resultCount: number): void {
    for (const item of chipButtons) {
      const on = item.key === filterSubject
      item.node.classList.toggle('on', on)
      item.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
    for (const item of statusButtons) {
      const on = item.key === filterStatus
      item.node.classList.toggle('on', on)
      item.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
    for (const item of paperButtons) {
      const on = item.key === filterPaper
      item.node.classList.toggle('on', on)
      item.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
    const advanced = activeAdvancedFilterCount()
    filterToggleBtn.textContent = advanced ? `筛选 · ${advanced}` : '筛选'
    filterToggleBtn.classList.toggle('on', advanced > 0)
    filterResultEl.textContent = `筛选结果 ${resultCount} 道`
    const anyFilter = advanced > 0 || !!filterStatus || !!search.trim()
    resetBtn.disabled = !anyFilter
    resetBtn.classList.toggle('is-disabled', !anyFilter)
  }

  function resetFilters(): void {
    flushNote()
    filterSubject = ''
    filterChapter = ''
    filterPaper = 0
    filterStatus = ''
    filterSource = ''
    search = ''
    searchInput.value = ''
    limit = 100
    showReviewCard = false
    clearBatchQuery()
    renderAll()
  }

  function syncFocusUi(): void {
    page.dataset.focus = focusMode ? '1' : '0'
    focusIndexPill.hidden = !(focusMode && !filterSource)
    if (focusBtnEl) {
      focusBtnEl.textContent = focusMode ? '退出专注' : '专注模式'
      focusBtnEl.classList.toggle('on', focusMode)
      focusBtnEl.setAttribute('aria-pressed', focusMode ? 'true' : 'false')
    }
  }

  function setFocusMode(next: boolean): void {
    if (next === focusMode) return
    toggleFocusMode()
  }

  function syncScratchUi(): void {
    const open = scratch.isOpen()
    page.dataset.scratch = open ? '1' : '0'
    if (scratchBtnEl) {
      scratchBtnEl.textContent = open ? '收起演草纸' : '演草纸'
      scratchBtnEl.classList.toggle('on', open)
      scratchBtnEl.setAttribute('aria-pressed', open ? 'true' : 'false')
    }
  }

  function clearBatchQuery(): void {
    if (!window.location.hash.includes('?')) return
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/math`)
    } catch {
      /* 某些 WebView 环境不允许 replaceState，保留 hash 也不影响本地筛选 */
    }
  }

  function renderStats(): void {
    const records = bank
      .map((question) => state.answers[question.id])
      .filter((record): record is AnswerRecord => !!record && record.n > 0)
    const correct = records.filter((record) => record.ok).length
    const accuracy = records.length ? `${Math.round((correct / records.length) * 100)}%` : '—'
    progressPill.textContent = `共 ${bank.length} 题 · 已答 ${records.length} · 正确率 ${accuracy}`
  }

  function renderBatchPill(): void {
    clear(batchPill)
    batchPill.hidden = !filterSource
    focusIndexPill.hidden = !(focusMode && !filterSource)
    if (!filterSource) return
    const questions = bank.filter((question) => question.source === filterSource)
    const done = questions.filter((question) => (state.answers[question.id]?.n ?? 0) > 0).length
    batchPill.append(
      el('span', {
        class: 'math-current-batch-text',
        text: `套卷：${filterSource}（${done}/${questions.length}）`
      }),
      button('×', {
        variant: 'ghost',
        size: 's',
        className: 'math-current-batch-close',
        title: '关闭当前套卷筛选',
        onclick: () => {
          filterSource = ''
          showReviewCard = false
          clearBatchQuery()
          renderSources()
          renderList()
          renderDetail()
        }
      })
    )
  }

  function renderSources(): void {
    renderBatchPill()
    const counts = new Map<string, number>()
    for (const question of bank) {
      const source = question.source.trim()
      if (!source) continue
      counts.set(source, (counts.get(source) || 0) + 1)
    }
    if (filterSource && !counts.has(filterSource)) counts.set(filterSource, 0)
    clear(sourceSelect)
    sourceSelect.append(el('option', { value: '', text: '全部来源' }))
    for (const [source, count] of counts) {
      sourceSelect.append(el('option', { value: source, text: `${source}（${count}）` }))
    }
    sourceSelect.value = filterSource
    sourceField.hidden = counts.size === 0
  }

  function renderChapters(): void {
    const chapters: string[] = []
    const seen = new Set<string>()
    for (const question of bank) {
      if (filterSubject && question.subject !== filterSubject) continue
      if (!question.chapter || seen.has(question.chapter)) continue
      seen.add(question.chapter)
      chapters.push(question.chapter)
    }
    if (filterChapter && !seen.has(filterChapter)) filterChapter = ''
    clear(chapterSelect)
    chapterSelect.append(el('option', { value: '', text: '全部章节' }))
    for (const chapter of chapters) {
      chapterSelect.append(el('option', { value: chapter, text: chapter }))
    }
    chapterSelect.value = filterChapter
  }

  function filteredQuestions(): MathQuestion[] {
    const keyword = search.trim().toLowerCase()
    return bank.filter((question) => {
      if (filterSubject && question.subject !== filterSubject) return false
      if (filterPaper && !question.papers.includes(filterPaper)) return false
      if (filterChapter && question.chapter !== filterChapter) return false
      if (filterSource && question.source !== filterSource) return false
      if (filterStatus) {
        const record = state.answers[question.id]
        if (filterStatus === 'unanswered' && record && record.n > 0) return false
        if (filterStatus === 'wrong' && !(record && record.n > 0 && !record.ok)) return false
        if (filterStatus === 'noted' && !notes[question.id]) return false
      }
      if (keyword && !question.stem.toLowerCase().includes(keyword)) return false
      return true
    })
  }

  function renderList(): void {
    const list = filteredQuestions()
    if (!list.some((question) => question.id === selectedId)) {
      selectedId = list[0]?.id ?? ''
    }
    syncFilterUi(list.length)

    clear(listScroll)
    if (!bank.length) {
      listScroll.append(buildEmptyBank())
      return
    }

    if (!list.length) {
      listScroll.append(
        el(
          'div',
          { class: 'math-empty compact' },
          el('strong', { text: '没有符合条件的题目' }),
          el('p', { text: '试试清空科目、状态、试卷、来源、章节，或换一个题干关键词。' })
        )
      )
      return
    }

    const box = el('div', { class: 'math-q-list' })
    for (const question of list.slice(0, limit)) box.append(renderCard(question))
    listScroll.append(box)

    if (list.length > limit) {
      box.append(
        button(`加载更多（还有 ${list.length - limit} 道）`, {
          variant: 'ghost',
          className: 'math-more',
          onclick: () => {
            limit += 100
            renderList()
          }
        })
      )
    }
  }

  function renderCard(question: MathQuestion): HTMLElement {
    const record = state.answers[question.id]
    const note = notes[question.id]
    const answered = !!record && record.n > 0
    const dotClass = !answered ? 'todo' : record.ok ? 'ok' : 'bad'
    const dotLabel = !answered ? '未作答' : record.ok ? '答对' : '答错'
    const card = el(
      'button',
      {
        class: `math-q-card${question.id === selectedId ? ' on' : ''}`,
        type: 'button'
      },
      el('span', { class: `math-q-dot ${dotClass}`, title: dotLabel, 'aria-label': dotLabel }),
      el(
        'span',
        { class: 'math-q-main' },
        mathNode(question.stem, 'math-q-stem'),
        el(
          'span',
          { class: 'math-q-foot' },
          el('span', {
            text: `${subjectShort(question.subject)} · ${typeLabel(question.type)} · 难度 ${question.difficulty}`
          }),
          note ? el('span', { class: 'math-q-note-tag', text: '笔记' }) : null
        )
      )
    )
    card.addEventListener('click', () => select(question.id))
    return card
  }

  function buildSetReviewCard(): HTMLElement | null {
    if (!filterSource) return null
    const questions = bank.filter((question) => question.source === filterSource)
    if (!questions.length) return null
    const answered = questions.filter((question) => (state.answers[question.id]?.n ?? 0) > 0)
    const wrong = answered.filter((question) => state.answers[question.id]?.ok === false)
    const correct = answered.length - wrong.length
    const allDone = answered.length === questions.length
    if (!allDone && !showReviewCard) {
      return el(
        'div',
        { class: 'math-review-teaser' },
        button(`本套复盘发给 VC（已答 ${answered.length}/${questions.length}）`, {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            showReviewCard = true
            renderDetail()
          }
        })
      )
    }
    const accuracy = answered.length ? Math.round((correct / answered.length) * 100) : 0
    const addAllWrong = (): void => {
      let added = 0
      let existing = 0
      let failed = 0
      for (const question of wrong) {
        const result = addWrongQuestion(question, {
          my: pickedDisplay(question, state.answers[question.id]?.picked ?? null)
        })
        if (!result.ok) failed += 1
        else if (result.added) added += 1
        else existing += 1
      }
      if (failed) showToast(`有 ${failed} 道错题保存失败：本机存储可能已满`)
      else showToast(`已加入错题本 ${added} 道${existing ? `（${existing} 道已存在并更新）` : ''}`)
    }
    const sendReview = (): void => {
      if (!wrong.length) {
        showToast('本套没有错题，无需发给 VC')
        return
      }
      const lines: string[] = [
        '这是我刚做完的数学套卷错题，请逐题帮我讲清错因，并围绕相同考点再出 3 道变式题（带答案和分步解析）：',
        `套卷：${filterSource}（共 ${questions.length} 题，对 ${correct} 题 / 错 ${wrong.length} 题，正确率 ${accuracy}%）`
      ]
      wrong.forEach((question, index) => {
        const record = state.answers[question.id]
        const options = question.options.length
          ? `\n选项：${question.options
              .map((option, optionIndex) => `${ANSWER_LETTERS[optionIndex] || optionIndex + 1}. ${option}`)
              .join('；')}`
          : ''
        lines.push(
          `\n【错题 ${index + 1}】${question.stem}${options}`,
          `我的作答：${pickedDisplay(question, record?.picked ?? null) || '（未记录）'}`,
          `标准答案：${answerAsText(question)}`
        )
        const steps = stepText(question)
        if (steps.trim()) lines.push(`解析要点：${steps}`)
        const note = notes[question.id]?.t?.trim()
        if (note) lines.push(`我的笔记：${note}`)
      })
      void quoteToVc(lines.join('\n'), {
        title: `数学套卷复盘 · ${filterSource}`,
        successMessage: '已把本套错题发到 VC 输入框（未自动发送）'
      })
    }
    return el(
      'div',
      { class: 'math-review-card' },
      el(
        'div',
        { class: 'math-review-head' },
        el('strong', { text: '本套练习复盘卡' }),
        el('span', { text: `对 ${correct} / 错 ${wrong.length} / 正确率 ${accuracy}%` })
      ),
      el(
        'div',
        { class: 'math-review-actions' },
        button('一键把错题全入错题本', {
          size: 's',
          variant: 'quiet',
          disabled: !wrong.length,
          onclick: addAllWrong
        }),
        button('把本套错题发给 VC 讲错因并再出 3 道变式题', {
          size: 's',
          variant: 'primary',
          disabled: !wrong.length,
          onclick: sendReview
        })
      )
    )
  }

  function renderDetail(): void {
    clear(detailPane)
    detailActions = null
    const found = bank.find((item) => item.id === selectedId)
    if (!found) {
      scratch.setQuestion('')
      focusIndexPill.textContent = ''
      focusIndexPill.hidden = true
      const filtered =
        !!filterSubject ||
        !!filterChapter ||
        !!filterPaper ||
        !!filterStatus ||
        !!filterSource ||
        !!search.trim()
      detailPane.append(
        el(
          'div',
          { class: 'math-empty' },
          el('strong', { text: bank.length ? (filtered ? '没有符合条件的题目' : '选择一道题') : '题库还是空的' }),
          el('p', {
            text: bank.length
              ? filtered
                ? '调整科目、状态、试卷、来源、章节或搜索关键词后再试。'
                : '点左侧任意一道题，查看题干、选项、答案与逐步解析。'
              : '先导入旧版题库，或载入示例题，再开始做题。'
          })
        )
      )
      return
    }
    const question: MathQuestion = found
    scratch.setQuestion(question.id)

    const list = filteredQuestions()
    const index = list.findIndex((item) => item.id === question.id)
    const prevQ = index > 0 ? list[index - 1] : null
    const nextQ = index >= 0 && index < list.length - 1 ? list[index + 1] : null
    focusIndexPill.textContent = index >= 0 ? `第 ${index + 1} / ${list.length} 题` : ''
    focusIndexPill.hidden = !(focusMode && !filterSource)

    let selectedOption = -1
    let graded = false
    let answerShown = false
    let revealedSteps = 0
    let noteOpen = false
    const optionNodes: HTMLButtonElement[] = []
    const solveButtons: HTMLButtonElement[] = []
    let blankInput: HTMLInputElement | null = null
    let noteInput: HTMLTextAreaElement | null = null
    let checkBtn: HTMLButtonElement | null = null
    let hintBtn: HTMLButtonElement | null = null
    let fullBtn: HTMLButtonElement | null = null

    const metaParts = [
      question.chapter || '未分类',
      question.topic,
      typeLabel(question.type),
      `难度 ${question.difficulty}`
    ].filter(Boolean)
    const meta = el(
      'div',
      { class: 'math-meta' },
      el('span', { class: 'math-badge', text: subjectName(question.subject) }),
      el('span', { class: 'math-meta-text', text: metaParts.join(' · ') }),
      question.source ? el('span', { class: 'math-source-tag', text: question.source }) : null
    )

    const body = el(
      'div',
      { class: 'math-detail-body' },
      meta,
      mathNode(question.stem, 'math-stem')
    )

    if (question.type === 'choice' && question.options.length) {
      const optionBox = el('div', { class: 'math-options' })
      if (question.options.length === 4 && question.options.every(isShortOption)) {
        optionBox.classList.add('grid-2')
      }
      question.options.forEach((text, optionIndex) => {
        const letter = ANSWER_LETTERS.charAt(optionIndex) || String(optionIndex + 1)
        const option = el(
          'button',
          { class: 'math-option', type: 'button' },
          el('b', { class: 'math-option-letter', text: letter }),
          mathNode(text, 'math-option-text', { assumeMath: true })
        )
        option.addEventListener('click', () => {
          if (graded) return
          selectedOption = optionIndex
          optionNodes.forEach((node) => node.classList.remove('sel'))
          option.classList.add('sel')
        })
        optionNodes.push(option)
        optionBox.append(option)
      })
      body.append(optionBox)
    }

    if (question.type === 'blank') {
      blankInput = el('input', {
        type: 'text',
        class: 'math-blank-input',
        placeholder: '输入答案，回车核对',
        'aria-label': '填空答案'
      })
      blankInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          checkAnswer()
        }
      })
      body.append(el('div', { class: 'math-blank-row' }, blankInput))
    }

    const steps = question.explainSteps.length
      ? question.explainSteps
      : question.explanation
        ? [{ h: '解析', md: question.explanation }]
        : []
    const solutionSheet = el('div', { class: 'math-solution-sheet', hidden: true })
    const answerBlock = el('div', { class: 'math-answer-block', hidden: true })
    const stepsBlock = el('div', { class: 'math-steps-block', hidden: true })
    solutionSheet.append(answerBlock, stepsBlock)

    const answer = answerAsText(question)
    const answerText = el('p', { class: 'math-answer-text' })
    setMathText(answerText, answer || '（本题未设标准答案，请对照解析）', { assumeMath: true })
    answerBlock.append(el('h4', { class: 'math-answer-title', text: '参考答案' }), answerText)

    const progressEl = el('div', {
      class: 'math-progress',
      text: progressText(state.answers[question.id])
    })
    const needsManualRecord =
      question.type === 'solve' ||
      (question.type === 'choice' && !expectedChoiceLetter(question))
    const recordRow = el('div', { class: 'math-record' }, progressEl)
    if (needsManualRecord) {
      recordRow.append(
        button('答对', { variant: 'primary', size: 's', onclick: () => recordAnswer(true) }),
        button('答错', { variant: 'ghost', size: 's', onclick: () => recordAnswer(false) })
      )
    }
    answerBlock.append(recordRow)

    const reviewHost = el('div', { class: 'math-review-host' })
    const noteSection = el('section', { class: 'math-note' })

    function refreshReview(): void {
      clear(reviewHost)
      const card = buildSetReviewCard()
      if (card) reviewHost.append(card)
    }

    function recordAnswer(ok: boolean, picked?: AnswerRecord['picked'] | null): boolean {
      const current = state.answers[question.id]
      const fallbackPicked =
        picked !== undefined
          ? picked
          : selectedOption >= 0
            ? ANSWER_LETTERS.charAt(selectedOption)
            : blankInput?.value.trim() || current?.picked || null
      const nextRecord: AnswerRecord = {
        n: (current?.n ?? 0) + 1,
        ok,
        picked: fallbackPicked,
        ts: Date.now()
      }
      if (!saveState({ answers: { ...state.answers, [question.id]: nextRecord } })) {
        showToast('保存进度失败：本机存储已满')
        return false
      }
      state.answers[question.id] = nextRecord
      progressEl.textContent = progressText(nextRecord)
      renderStats()
      renderList()
      renderBatchPill()
      refreshReview()
      if (ok) {
        showToast('已记录：答对')
      } else {
        const added = addWrongQuestion(question, {
          my: pickedDisplay(question, fallbackPicked)
        })
        if (!added.ok) showToast('已记录：答错 · 加入错题本失败：本机存储可能已满')
        else showToast(added.added ? '已记录：答错 · 已加入错题本' : '已记录：答错 · 错题本已更新')
      }
      return true
    }

    function syncFullBtn(): void {
      if (!fullBtn) return
      const done = answerShown && revealedSteps >= steps.length
      fullBtn.disabled = done
      fullBtn.classList.toggle('is-disabled', done)
    }

    function revealAnswer(): void {
      answerBlock.hidden = false
      answerShown = true
      solutionSheet.hidden = false
      syncFullBtn()
    }

    function renderSteps(): void {
      clear(stepsBlock)
      stepsBlock.hidden = revealedSteps === 0
      for (let i = 0; i < revealedSteps; i += 1) {
        const step = steps[i]
        if (!step) continue
        stepsBlock.append(
          el(
            'div',
            { class: 'math-step' },
            step.h ? el('h4', { text: step.h }) : null,
            el('p', { class: 'math-step-md' }, mathNode(step.md))
          )
        )
      }
      solutionSheet.hidden = !answerShown && revealedSteps === 0
      if (hintBtn) {
        const done = revealedSteps >= steps.length
        hintBtn.disabled = done || !steps.length
        hintBtn.classList.toggle('is-disabled', done || !steps.length)
        hintBtn.textContent =
          done && steps.length
            ? '已揭示全部步骤'
            : `提示下一步 (${Math.min(revealedSteps + 1, Math.max(1, steps.length))}/${steps.length})`
      }
      syncFullBtn()
    }

    function revealNextStep(): void {
      if (revealedSteps >= steps.length) return
      revealedSteps += 1
      renderSteps()
    }

    function revealAll(): void {
      revealedSteps = steps.length
      renderSteps()
      revealAnswer()
    }

    function lockCheckUi(label = '已核对'): void {
      if (checkBtn) {
        checkBtn.disabled = true
        checkBtn.classList.add('is-disabled')
        checkBtn.textContent = label
      }
    }

    function lockSolveUi(): void {
      for (const node of solveButtons) {
        node.disabled = true
        node.classList.add('is-disabled')
      }
    }

    function checkAnswer(): void {
      if (graded) return
      if (question.type === 'choice' && question.options.length) {
        if (selectedOption < 0) {
          showToast('先选择一个选项')
          return
        }
        const expected = expectedChoiceLetter(question)
        if (!expected) {
          showToast('本题标准答案不是 A–H，请展开解析后手动判定')
          graded = true
          lockCheckUi('请手动判定')
          revealAll()
          return
        }
        const selectedLetter = ANSWER_LETTERS.charAt(selectedOption)
        const ok = selectedLetter === expected
        graded = true
        optionNodes.forEach((node, optionIndex) => {
          const letter = ANSWER_LETTERS.charAt(optionIndex)
          node.classList.add('locked')
          node.classList.remove('correct', 'wrong')
          if (letter === expected) node.classList.add('correct')
          if (optionIndex === selectedOption && !ok) node.classList.add('wrong')
        })
        lockCheckUi()
        recordAnswer(ok, selectedLetter)
        revealAnswer()
        return
      }
      if (question.type === 'blank') {
        const input = blankInput?.value.trim() || ''
        if (!input) {
          showToast('先填写答案')
          return
        }
        const ok = blankAccepted(question).includes(normalizeBlank(input))
        graded = true
        if (blankInput) {
          blankInput.disabled = true
          blankInput.classList.add(ok ? 'correct' : 'wrong')
        }
        lockCheckUi()
        recordAnswer(ok, input)
        revealAnswer()
        return
      }
      showToast('解答题请使用「会做 / 需复盘」自评')
    }

    function solveEval(ok: boolean): void {
      if (graded) return
      graded = true
      lockSolveUi()
      recordAnswer(ok)
      revealAll()
    }

    if (question.type === 'choice' || question.type === 'blank') {
      checkBtn = button('核对答案', { variant: 'primary', size: 's', onclick: checkAnswer })
    }

    const primaryActions = el('div', { class: 'math-actions-primary' })
    if (question.type === 'solve') {
      const passBtn = button('会做', { variant: 'primary', size: 's', onclick: () => solveEval(true) })
      const reviewBtn = button('需复盘', { variant: 'quiet', size: 's', onclick: () => solveEval(false) })
      solveButtons.push(passBtn, reviewBtn)
      primaryActions.append(passBtn, reviewBtn)
    } else if (checkBtn) {
      primaryActions.append(checkBtn)
    }
    if (steps.length) {
      hintBtn = button(`提示下一步 (1/${steps.length})`, {
        variant: 'quiet',
        size: 's',
        onclick: revealNextStep
      })
      primaryActions.append(hintBtn)
    }

    fullBtn = button('全部解析', { variant: 'ghost', size: 's', onclick: revealAll })
    const wrongBtn = button('入错题本', {
      variant: 'ghost',
      size: 's',
      onclick: () => {
        const my =
          selectedOption >= 0
            ? `${ANSWER_LETTERS.charAt(selectedOption)}. ${question.options[selectedOption] || ''}`
            : blankInput?.value.trim() || pickedDisplay(question, state.answers[question.id]?.picked ?? null)
        const result = addWrongQuestion(question, { my })
        if (!result.ok) showToast('加入错题本失败：本机存储可能已满')
        else showToast(result.added ? '已加入错题本' : '错题本中已有本题，已更新')
      }
    })
    const askBtn = button('问 VC', {
      variant: 'ghost',
      size: 's',
      onclick: () => {
        const options = question.options.length
          ? question.options
              .map((option, optionIndex) => `${ANSWER_LETTERS[optionIndex] || optionIndex + 1}. ${option}`)
              .join('\n')
          : ''
        const record = state.answers[question.id]
        const my =
          selectedOption >= 0
            ? `${ANSWER_LETTERS.charAt(selectedOption)}. ${question.options[selectedOption] || ''}`
            : blankInput?.value.trim() || pickedDisplay(question, record?.picked ?? null)
        const noteText = noteInput?.value.trim() || notes[question.id]?.t?.trim() || ''
        const lines = [
          '请帮我深度讲解这道数学题。',
          `来源：${question.source || '数学题库'} · ${subjectName(question.subject)} · ${question.chapter || '未分类'}${question.topic ? ` · ${question.topic}` : ''}`,
          `题干：${question.stem}`,
          options ? `选项：\n${options}` : '',
          my ? `我的选择/作答：${my}` : '',
          answerShown
            ? `标准答案：${answerAsText(question)}`
            : '标准答案：我还没有核对，请先不要直接剧透答案，按提示引导我。',
          noteText ? `我的笔记：${noteText}` : '',
          '请按「考点 → 思路 → 关键步骤 → 易错点」讲清楚，并帮我总结同类题方法。'
        ].filter(Boolean)
        void quoteToVc(lines.join('\n'), {
          title: `数学讲题 · ${question.source || question.chapter || 'KY 数学'}`,
          successMessage: '已把本题发到 VC 输入框（未自动发送）'
        })
      }
    })
    const secondaryActions = el(
      'div',
      { class: 'math-actions-secondary' },
      fullBtn,
      wrongBtn,
      askBtn
    )
    const actionRow = el(
      'div',
      { class: 'math-answer-actions' },
      primaryActions,
      secondaryActions
    )

    function renderNoteSection(focusInput = false): void {
      clear(noteSection)
      const note = notes[question.id]
      if (!noteOpen) {
        noteInput = null
        const hasNote = Boolean(note?.t.trim())
        noteSection.append(
          el(
            'div',
            { class: 'math-note-bar' },
            el('span', {
              class: hasNote ? 'math-note-preview' : 'math-note-placeholder',
              text: hasNote && note ? `笔记：${note.t.replace(/\s+/g, ' ').slice(0, 48)}` : '做题笔记'
            }),
            hasNote && note ? el('span', { class: 'math-note-meta', text: `更新于 ${stamp(note.u)}` }) : null,
            button(hasNote ? '编辑' : '+ 添加笔记', {
              variant: 'ghost',
              size: 's',
              className: 'math-note-toggle',
              onclick: () => {
                noteOpen = true
                renderNoteSection(true)
              }
            })
          )
        )
        return
      }
      const noteMeta = el('div', {
        class: 'math-note-meta',
        text: note ? `更新于 ${stamp(note.u)}` : '还没有笔记'
      })
      noteInput = el('textarea', {
        class: 'math-note-input',
        rows: '3',
        placeholder: '写下这道题的思路、易错点或自己的推导…'
      })
      noteInput.value = note ? note.t : ''
      noteInput.addEventListener('input', () => scheduleNote(question.id, noteInput?.value || ''))
      noteInput.addEventListener('blur', () => flushNote())
      noteSection.append(
        el('div', { class: 'math-note-head' }, el('h4', { text: '做题笔记' }), noteMeta),
        noteInput,
        el(
          'div',
          { class: 'math-note-actions' },
          button('收起', {
            variant: 'ghost',
            size: 's',
            onclick: () => {
              flushNote()
              noteOpen = false
              renderNoteSection(false)
            }
          }),
          button('保存笔记', { variant: 'quiet', size: 's', onclick: () => flushNote() })
        )
      )
      if (focusInput) {
        window.requestAnimationFrame(() => noteInput?.focus())
      }
    }

    renderNoteSection(false)
    body.append(
      actionRow,
      solutionSheet,
      reviewHost,
      noteSection,
      el(
        'nav',
        { class: 'math-nav' },
        prevQ
          ? button('‹ 上一题', { size: 's', onclick: () => select(prevQ.id) })
          : el('span', { class: 'math-nav-sp' }),
        el('span', {
          class: 'math-nav-index',
          text: index >= 0 ? `第 ${index + 1} / ${list.length} 题` : ''
        }),
        nextQ
          ? button('下一题 ›', { size: 's', onclick: () => select(nextQ.id) })
          : el('span', { class: 'math-nav-sp' })
      )
    )

    detailPane.append(body)
    renderSteps()
    refreshReview()

    detailActions = {
      selectOption: (optionIndex: number) => {
        if (optionIndex < 0 || optionIndex >= optionNodes.length) return
        optionNodes[optionIndex]?.click()
      },
      check: checkAnswer,
      hint: revealNextStep,
      prev: () => {
        if (prevQ) select(prevQ.id)
      },
      next: () => {
        if (nextQ) select(nextQ.id)
      }
    }
  }

  function buildEmptyBank(): HTMLElement {
    return el(
      'div',
      { class: 'math-empty' },
      el('strong', { text: '数学题库还是空的' }),
      el('p', {
        text: '点右上角「工具与资料 → 导入旧版题库」选择旧版导出的 JSON；也可以先载入示例题，看看筛选、解析和笔记的效果。'
      }),
      el(
        'div',
        { class: 'math-empty-actions' },
        button('导入旧版题库', { variant: 'primary', onclick: () => fileInput.click() }),
        button('载入示例题', { onclick: loadSamples })
      )
    )
  }

  function select(id: string): void {
    flushNote()
    selectedId = id
    renderList()
    renderDetail()
    if (window.matchMedia('(max-width: 980px)').matches) {
      detailPane.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function scheduleNote(id: string, text: string): void {
    pendingNote = { id, text }
    window.clearTimeout(noteTimer)
    noteTimer = window.setTimeout(() => flushNote(), 700)
  }

  function flushNote(): void {
    window.clearTimeout(noteTimer)
    noteTimer = 0
    const pending = pendingNote
    pendingNote = null
    if (!pending) return

    if (!saveNote(pending.id, pending.text)) {
      showToast('保存笔记失败：本机存储已满')
      return
    }
    notes = loadNotes()

    if (pending.id === selectedId) {
      const meta = detailPane.querySelector('.math-note-meta')
      const saved = notes[pending.id]
      if (meta) meta.textContent = saved ? `已保存 · 更新于 ${stamp(saved.u)}` : '还没有笔记'
    }
    renderList()
  }

  function exportJson(): void {
    if (!bank.length) {
      showToast('题库是空的')
      return
    }
    downloadJson(`kynext-math-${new Date().toISOString().slice(0, 10)}.json`, exportBank(bank))
    showToast('已导出题库 JSON')
  }

  async function importFile(file: File): Promise<void> {
    let text = ''
    try {
      text = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }

    const result = importFromText(bank, text)
    if (result.error) {
      showToast(result.error)
      return
    }
    if (!saveBank(result.list)) {
      showToast('保存失败：本机存储已满')
      return
    }

    bank = result.list
    limit = 100
    renderAll()
    showToast(
      result.added
        ? `新增 ${result.added} 道题，题库共 ${bank.length} 道`
        : result.updated
          ? `已更新 ${result.updated} 道题的解析`
          : '没有新增题目（题目可能已在题库中）'
    )
  }

  function loadSamples(): void {
    const result = mergeQuestions(bank, sampleQuestions())
    if (!result.added) {
      showToast('示例题已在题库中')
      return
    }
    if (!saveBank(result.list)) {
      showToast('保存失败：本机存储已满')
      return
    }
    bank = result.list
    limit = 100
    renderAll()
    showToast(`已载入 ${result.added} 道示例题`)
  }

  function deleteQuestions(ids: string[]): void {
    if (!ids.length) return
    flushNote()
    const remove = new Set(ids)
    const nextBank = bank.filter((question) => !remove.has(question.id))
    if (!saveBank(nextBank)) {
      showToast('保存失败：本机存储已满')
      return
    }
    bank = nextBank
    const nextAnswers = { ...state.answers }
    const nextNotes = { ...notes }
    for (const id of ids) {
      delete nextAnswers[id]
      delete nextNotes[id]
    }
    state = { answers: nextAnswers }
    notes = nextNotes
    saveState(state)
    saveNotes(notes)
    if (remove.has(selectedId)) selectedId = bank[0]?.id ?? ''
    renderAll()
    showToast(`已删除 ${ids.length} 道题`)
  }

  function clearBank(): void {
    confirmAction({
      title: '清空题库',
      message: '清空题库？作答记录与笔记会一起清掉。',
      onConfirm: () => {
        bank = []
        state = { answers: {} }
        notes = {}
        saveBank(bank)
        saveState(state)
        saveNotes(notes)
        selectedId = ''
        renderAll()
        showToast('题库已清空')
      }
    })
  }

  function openBankManager(): void {
    flushNote()
    let close: () => void = () => undefined
    const selected = new Set<string>()
    const boxes: HTMLInputElement[] = []
    const body = el('div', { class: 'math-manager' })

    const countEl = el('b', { text: '0' })
    const deleteBtn = button('删除所选', {
      variant: 'solid',
      size: 's',
      disabled: true,
      onclick: () => {
        if (!selected.size) return
        const ids = Array.from(selected)
        confirmAction({
          title: '删除所选题目',
          message: `删除所选的 ${ids.length} 道题？作答记录与笔记会一起清掉。`,
          onConfirm: () => {
            deleteQuestions(ids)
            openBankManager()
          }
        })
      }
    })

    function syncBar(): void {
      countEl.textContent = String(selected.size)
      deleteBtn.disabled = !selected.size
      deleteBtn.classList.toggle('is-disabled', !selected.size)
      for (const box of boxes) box.checked = selected.has(box.value)
    }

    if (!bank.length) {
      body.append(el('p', { class: 'math-manager-empty', text: '题库是空的。先导入旧版题库或载入示例题。' }))
    } else {
      const bar = el(
        'div',
        { class: 'manage-bar math-manage-bar' },
        el('span', { class: 'manage-count' }, '已选 ', countEl, ' 道'),
        button('全选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            for (const question of bank) selected.add(question.id)
            syncBar()
          }
        }),
        button('取消全选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            selected.clear()
            syncBar()
          }
        }),
        deleteBtn
      )

      const list = el('div', { class: 'math-manager-list' })
      for (const question of bank) {
        const box = el('input', {
          type: 'checkbox',
          class: 'manage-check',
          value: question.id,
          'aria-label': '选择题目'
        })
        box.addEventListener('change', () => {
          if (box.checked) selected.add(question.id)
          else selected.delete(question.id)
          syncBar()
        })
        boxes.push(box)
        list.append(
          el(
            'div',
            { class: 'math-manager-item' },
            box,
            el(
              'div',
              { class: 'math-manager-main' },
              mathNode(question.stem, 'math-manager-stem'),
              el('span', {
                class: 'math-manager-meta',
                text: `${subjectName(question.subject)} · ${question.chapter || '未分类'}`
              })
            ),
            button('删除', {
              size: 's',
              variant: 'solid',
              onclick: () => {
                confirmAction({
                  title: '删除这道题',
                  message: '删除后作答记录与笔记会一起清掉。',
                  onConfirm: () => {
                    deleteQuestions([question.id])
                    openBankManager()
                  }
                })
              }
            })
          )
        )
      }
      body.append(bar, list)
    }

    close = openPanel({
      title: '题库管理',
      subtitle: `共 ${bank.length} 道 · 勾选后批量删除，会同时清掉作答记录与笔记`,
      body,
      footer: [
        button('清空题库', {
          variant: 'solid',
          onclick: () => {
            if (!bank.length) return
            clearBank()
          }
        }),
        button('关闭', { variant: 'ghost', onclick: () => close() })
      ]
    })
  }

  type ToolRowDef = {
    name: string
    desc: string
    actionLabel?: string
    run: () => void
  }

  function toolRow(def: ToolRowDef): HTMLElement {
    return el(
      'div',
      { class: 'math-tool-row' },
      el(
        'div',
        { class: 'math-tool-row-main' },
        el(
          'div',
          { class: 'math-tool-row-title' },
          el('b', { text: def.name }),
          el('span', { class: 'math-tool-state ready', text: '可用' })
        ),
        el('p', { class: 'math-tool-row-desc', text: def.desc })
      ),
      button(def.actionLabel || '打开', { size: 's', variant: 'quiet', onclick: def.run })
    )
  }

  function toolGroup(title: string, rows: ToolRowDef[]): HTMLElement {
    return el(
      'section',
      { class: 'math-tool-group' },
      el('h4', { text: title }),
      el('div', { class: 'math-tool-rows' }, ...rows.map(toolRow))
    )
  }

  function openAiPanel(): void {
    let close: () => void = () => undefined
    let tab: 'gen' | 'ask' = 'gen'

    const status = el('p', { class: 'math-ai-status', text: '正在检查 voice-chat 连接器…' })
    void probeConnector().then((health) => {
      if (!status.isConnected) return
      if (!health.reachable) {
        status.textContent = `连接器未连接：${health.error}。请先打开 voice-chat 并保持后台运行。`
        return
      }
      status.textContent = health.configured
        ? `连接器已连接${health.model ? ` · ${health.model}` : ''}`
        : '连接器已运行，但 voice-chat 还没有配置文本模型'
      status.classList.toggle('on', health.configured)
    })

    const subject = el('select', { class: 'math-select', 'aria-label': '生成科目' })
    for (const def of [
      { value: 'calc', label: '高数' },
      { value: 'linear', label: '线代' },
      { value: 'prob', label: '概率' }
    ]) {
      subject.append(el('option', { value: def.value, text: def.label }))
    }

    const count = el('select', { class: 'math-select', 'aria-label': '生成数量' })
    for (const value of [1, 3, 5]) count.append(el('option', { value: String(value), text: `${value} 道` }))
    count.value = '3'

    const genBtn = button('生成题目', { variant: 'primary', size: 's' })
    const genPane = el(
      'div',
      { class: 'math-ai-pane' },
      el(
        'div',
        { class: 'math-ai-row' },
        el('label', { class: 'math-field' }, el('span', { class: 'math-filter-label', text: '科目' }), subject),
        el('label', { class: 'math-field' }, el('span', { class: 'math-filter-label', text: '数量' }), count),
        genBtn
      ),
      el('p', {
        class: 'math-ai-hint',
        text: '生成结果会直接加入题库，可在左侧按科目、试卷、来源与章节查看。'
      })
    )

    const askInput = el('textarea', {
      class: 'math-ai-input',
      rows: '4',
      placeholder: '输入题目或问题；留空则讲解当前选中的题目'
    })
    const askBtn = button('开始讲解', { variant: 'primary', size: 's' })
    const askPane = el(
      'div',
      { class: 'math-ai-pane', hidden: true },
      askInput,
      el('div', { class: 'math-ai-row' }, askBtn),
      el('p', { class: 'math-ai-hint', text: '公式用 $...$ 书写；回答会按当前主题排版。' })
    )

    const outputTitle = el('h4', { class: 'math-ai-output-title' })
    const output = el('div', { class: 'math-ai-output' })

    const tabGen = button('AI 出题', { size: 's', className: 'math-chip on' })
    const tabAsk = button('AI 助手', { size: 's', className: 'math-chip' })

    function switchTab(next: 'gen' | 'ask'): void {
      tab = next
      tabGen.classList.toggle('on', tab === 'gen')
      tabAsk.classList.toggle('on', tab === 'ask')
      genPane.hidden = tab !== 'gen'
      askPane.hidden = tab !== 'ask'
    }
    tabGen.addEventListener('click', () => switchTab('gen'))
    tabAsk.addEventListener('click', () => switchTab('ask'))

    function showOutput(title: string, text: string): void {
      outputTitle.textContent = title
      output.replaceChildren(mathNode(text, 'math-ai-answer'))
    }

    async function generate(): Promise<void> {
      genBtn.disabled = true
      showOutput('生成中', '正在让连接器出题…')
      try {
        const subjectLabel = subjectName(subject.value as MathSubject)
        const amount = Number(count.value) || 3
        const answer = await connectorChat(
          [
            {
              role: 'system',
              content:
                '你是考研数学出题老师。只返回 JSON，不要输出 JSON 之外的任何文字。公式使用 $...$ 包裹。'
            },
            {
              role: 'user',
              content:
                `请出 ${amount} 道${subjectLabel}题，难度接近考研真题。返回 JSON 对象：` +
                '{"questions":[{"subject":"calc|linear|prob","chapter":"章节","topic":"知识点",' +
                '"type":"choice|blank|solve","stem":"题干","options":["选项1","选项2"],' +
                '"answer":"选择题写字母，填空/解答写答案","difficulty":1-5,' +
                '"explainSteps":[{"h":"考点","md":"说明"}]}]}。' +
                '选择题至少 4 个选项；填空题 options 为空数组。'
            }
          ],
          { temperature: 0.5, timeout: 120_000 }
        )
        const parsed = jsonFromText(answer)
        const incoming = extractQuestions(parsed)
          .map((item) => normalizeQuestion(item))
          .filter((item): item is MathQuestion => !!item)
        if (!incoming.length) throw new Error('模型没有返回可识别的题目，请重试')
        const merged = mergeQuestions(bank, incoming)
        if (!merged.added) {
          showOutput('生成结果', '生成的题目与题库中已有题目重复，没有新增。')
          return
        }
        bank = merged.list
        saveBank(bank)
        renderAll()
        showOutput('已加入题库', `新增 ${merged.added} 道题，题库现有 ${bank.length} 道。`)
        showToast(`已加入 ${merged.added} 道题`)
      } catch (error) {
        showOutput('出题失败', error instanceof Error ? error.message : String(error))
      } finally {
        genBtn.disabled = false
      }
    }

    async function ask(): Promise<void> {
      askBtn.disabled = true
      const custom = askInput.value.trim()
      const selected = bank.find((question) => question.id === selectedId)
      let content = custom
      if (!content && selected) {
        const options = selected.options.length
          ? `\n选项：${selected.options
              .map((option, index) => `${'ABCDEFGH'[index] || index + 1}. ${option}`)
              .join('；')}`
          : ''
        content = `请讲解这道题：\n题干：${selected.stem}${options}`
      }
      if (!content) {
        showOutput('AI 助手', '请输入问题，或先在左侧选中一道题。')
        askBtn.disabled = false
        return
      }
      showOutput('讲解中', '正在让连接器讲解…')
      try {
        const answer = await connectorChat(
          [
            {
              role: 'system',
              content:
                '你是考研数学老师。用中文讲解题目：先给考点，再讲思路，再写关键步骤，最后点出易错点。' +
                '所有公式必须用 $...$ 包裹，例如 $P(X=k)=\\frac{\\lambda^k}{k!}e^{-\\lambda}$。' +
                '不要使用 Markdown 加粗、标题或分隔线，也不要输出 Unicode 数学斜体字符。'
            },
            { role: 'user', content }
          ],
          { temperature: 0.3, timeout: 120_000 }
        )
        showOutput('讲解结果', stripMarkdown(answer))
      } catch (error) {
        showOutput('讲解失败', error instanceof Error ? error.message : String(error))
      } finally {
        askBtn.disabled = false
      }
    }

    genBtn.addEventListener('click', () => void generate())
    askBtn.addEventListener('click', () => void ask())

    const selected = bank.find((question) => question.id === selectedId)
    if (selected) {
      askInput.placeholder = `留空则讲解当前题目：${selected.stem.replace(/\$/g, '').slice(0, 60)}…`
    }

    const body = el(
      'div',
      { class: 'math-ai-panel' },
      status,
      el('div', { class: 'math-chips' }, tabGen, tabAsk),
      genPane,
      askPane,
      outputTitle,
      output
    )

    close = openPanel({
      title: 'AI 出题与助手',
      subtitle: 'voice-chat 连接器',
      body,
      size: 'l',
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function openToolsPanel(): void {
    let close: () => void = () => undefined
    const body = el(
      'div',
      { class: 'math-tool-panel' },
      toolGroup('题库', [
        {
          name: '导入旧版题库',
          desc: '支持数组、{math:[…]} 与旧版 kyMathBank_v1 备份',
          actionLabel: '导入',
          run: () => {
            close()
            fileInput.click()
          }
        },
        {
          name: '导出 JSON',
          desc: '导出当前题库为 {math:[…]}',
          actionLabel: '导出',
          run: () => {
            close()
            exportJson()
          }
        },
        {
          name: '题库管理',
          desc: '逐题删除 / 清空题库，同时清理作答记录与笔记',
          actionLabel: '打开',
          run: () => {
            close()
            openBankManager()
          }
        }
      ]),
      toolGroup('学习资料', [
        {
          name: '知识手册',
          desc: '494 张公式卡与章节手册',
          actionLabel: '打开',
          run: () => {
            close()
            openMathDoc('知识手册', './math/handbook/index.html')
          }
        },
        {
          name: '框架速记',
          desc: '章节框架与速记页',
          actionLabel: '打开',
          run: () => {
            close()
            openMathDoc('框架速记', './math/framework/index.html')
          }
        }
      ]),
      toolGroup('复习', [
        {
          name: '错题本',
          desc: '数学与英语错题汇总、错因与复习阶段',
          actionLabel: '打开',
          run: () => {
            close()
            ctx.navigate('wrongbook')
          }
        }
      ]),
      toolGroup('AI', [
        {
          name: 'AI 出题 / 助手',
          desc: '用 voice-chat 连接器出题、讲题',
          actionLabel: '打开',
          run: () => {
            close()
            openAiPanel()
          }
        }
      ])
    )

    close = openPanel({
      title: '工具与资料',
      subtitle: '题库、学习资料、复习与 AI 入口统一收在这里',
      body,
      size: 'l',
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function renderAll(): void {
    renderStats()
    renderSources()
    renderChapters()
    renderList()
    renderDetail()
  }

  function applyRouteQuery(): boolean {
    const { batch, focus } = parseMathHashQuery()
    if (!batch && !focus) return false
    flushNote()
    filterSubject = ''
    filterChapter = ''
    filterPaper = 0
    filterStatus = ''
    filterSource = batch
    search = ''
    searchInput.value = ''
    limit = 100
    showReviewCard = false
    const exact = focus ? bank.find((question) => question.id === focus) : null
    const inBatch = batch ? bank.find((question) => question.source === batch) : null
    const target = exact ?? inBatch ?? bank[0] ?? null
    selectedId = target?.id ?? ''
    setFocusMode(true)
    renderAll()
    return true
  }

  const ac = new AbortController()
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target instanceof Element ? event.target : null
      if (
        target &&
        target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], .overlay')
      ) {
        return
      }
      if (document.querySelector('.overlay')) return
      const key = event.key
      if (key === 'f' || key === 'F') {
        event.preventDefault()
        setFocusMode(!focusMode)
        return
      }
      if (key === 's' || key === 'S') {
        event.preventDefault()
        scratch.toggle()
        return
      }
      const actions = detailActions
      if (!actions) return
      if (/^[1-4]$/.test(key)) {
        actions.selectOption(Number(key) - 1)
        return
      }
      const upper = key.toUpperCase()
      if (/^[A-D]$/.test(upper)) {
        actions.selectOption(upper.charCodeAt(0) - 65)
        return
      }
      if (key === 'Enter') {
        event.preventDefault()
        actions.check()
        return
      }
      if (key === ' ') {
        event.preventDefault()
        actions.hint()
        return
      }
      if (key === 'ArrowLeft') {
        event.preventDefault()
        actions.prev()
        return
      }
      if (key === 'ArrowRight') {
        event.preventDefault()
        actions.next()
      }
    },
    { signal: ac.signal }
  )
  window.addEventListener('hashchange', () => {
    if (page.isConnected) applyRouteQuery()
  }, { signal: ac.signal })

  const offFocus = onFocusChange((on) => {
    focusMode = on
    syncFocusUi()
  })
  syncScratchUi()
  if (!applyRouteQuery()) renderAll()

  return () => {
    /* 卸载前落盘未满防抖窗口的笔记，否则最后一段编辑随页面切换丢失 */
    flushNote()
    ac.abort()
    scratch.dispose()
    detailActions = null
    leaveFocusMode()
    offFocus()
  }
}
