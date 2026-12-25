import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import { connectorChat, probeConnector } from '../../core/connector'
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
import 'katex/dist/katex.min.css'
import './style.css'

const ANSWER_LETTERS = 'ABCDEFGH'

function statBox(label: string, value: HTMLElement): HTMLElement {
  return el('div', { class: 'stat' }, value, el('span', { text: label }))
}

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
  let search = ''
  let limit = 100
  let selectedId = bank[0]?.id ?? ''

  let noteTimer = 0
  let pendingNote: { id: string; text: string } | null = null

  const page = el('div', { class: 'math-page' })

  const totalEl = el('strong', { text: '0' })
  const answeredEl = el('strong', { text: '0' })
  const accuracyEl = el('strong', { text: '—' })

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

  const header = el(
    'header',
    { class: 'math-head' },
    el(
      'div',
      { class: 'math-head-main' },
      button('‹ 首页', {
        variant: 'ghost',
        onclick: () => {
          flushNote()
          ctx.home()
        }
      }),
      el(
        'div',
        {},
        el('h1', { class: 'math-title', text: '数学' }),
        el('p', { class: 'math-sub', text: '题库 · 章节筛选 · 逐步解析 · 做题笔记' })
      )
    ),
    el(
      'div',
      { class: 'math-stats' },
      statBox('题库总数', totalEl),
      statBox('已答', answeredEl),
      statBox('正确率', accuracyEl)
    ),
    el(
      'div',
      { class: 'math-actions' },
      button('工具与资料', { variant: 'ghost', onclick: () => openToolsPanel() }),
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
  const chips = el('div', { class: 'math-chips' }, el('span', { class: 'math-filter-label', text: '科目' }))
  for (const def of subjectDefs) {
    const node = button(def.label, {
      size: 's',
      className: 'math-chip',
      onclick: () => {
        flushNote()
        filterSubject = def.key
        filterChapter = ''
        limit = 100
        syncFilterButtons()
        renderChapters()
        renderList()
        renderDetail()
      }
    })
    chipButtons.push({ key: def.key, node })
    chips.append(node)
  }

  const paperDefs: Array<{ key: number; label: string }> = [
    { key: 0, label: '全部' },
    { key: 1, label: '数学一' },
    { key: 2, label: '数学二' },
    { key: 3, label: '数学三' }
  ]
  const paperButtons: Array<{ key: number; node: HTMLButtonElement }> = []
  const paperChips = el('div', { class: 'math-chips' }, el('span', { class: 'math-filter-label', text: '试卷' }))
  for (const def of paperDefs) {
    const node = button(def.label, {
      size: 's',
      className: 'math-chip',
      onclick: () => {
        flushNote()
        filterPaper = def.key
        limit = 100
        syncPaperButtons()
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

  const filters = el(
    'div',
    { class: 'math-filters' },
    chips,
    paperChips,
    el(
      'div',
      { class: 'math-tools' },
      el('label', { class: 'math-field' }, el('span', { class: 'math-filter-label', text: '章节' }), chapterSelect),
      el(
        'label',
        { class: 'math-field math-field-search' },
        el('span', { class: 'math-filter-label', text: '搜索' }),
        searchInput
      )
    )
  )

  const listPane = el('section', { class: 'math-list-pane' })
  const detailPane = el('section', { class: 'math-detail-pane' })
  const layout = el('div', { class: 'math-layout' }, listPane, detailPane)

  page.append(header, filters, layout)
  root.append(page)

  function filteredQuestions(): MathQuestion[] {
    const keyword = search.trim().toLowerCase()
    return bank.filter((question) => {
      if (filterSubject && question.subject !== filterSubject) return false
      if (filterPaper && !question.papers.includes(filterPaper)) return false
      if (filterChapter && question.chapter !== filterChapter) return false
      if (keyword && !question.stem.toLowerCase().includes(keyword)) return false
      return true
    })
  }

  function syncFilterButtons(): void {
    for (const item of chipButtons) {
      const on = item.key === filterSubject
      item.node.classList.toggle('on', on)
      item.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
  }

  function syncPaperButtons(): void {
    for (const item of paperButtons) {
      const on = item.key === filterPaper
      item.node.classList.toggle('on', on)
      item.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
  }

  function renderStats(): void {
    const records = bank
      .map((question) => state.answers[question.id])
      .filter((record): record is AnswerRecord => !!record && record.n > 0)
    const correct = records.filter((record) => record.ok).length
    totalEl.textContent = String(bank.length)
    answeredEl.textContent = String(records.length)
    accuracyEl.textContent = records.length ? `${Math.round((correct / records.length) * 100)}%` : '—'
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

  function renderList(): void {
    const list = filteredQuestions()
    if (!list.some((question) => question.id === selectedId)) {
      selectedId = list[0]?.id ?? ''
    }

    clear(listPane)
    if (!bank.length) {
      listPane.append(buildEmptyBank())
      return
    }

    listPane.append(
      el(
        'div',
        { class: 'math-list-head' },
        el('span', { text: `筛选结果 ${list.length} 道` }),
        el('span', { text: `题库共 ${bank.length} 道 · 已加载 ${Math.min(limit, list.length)}` })
      )
    )

    if (!list.length) {
      listPane.append(
        el(
          'div',
          { class: 'math-empty compact' },
          el('strong', { text: '没有符合条件的题目' }),
          el('p', { text: '试试清空科目、试卷、章节，或换一个题干关键词。' })
        )
      )
      return
    }

    const box = el('div', { class: 'math-q-list' })
    for (const question of list.slice(0, limit)) box.append(renderCard(question))
    listPane.append(box)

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
    const card = el(
      'button',
      {
        class: `math-q-card${question.id === selectedId ? ' on' : ''}`,
        type: 'button'
      },
      el(
        'div',
        { class: 'math-q-top' },
        el('span', { class: 'math-badge', text: subjectShort(question.subject) }),
        el('span', { class: 'math-q-chapter', text: question.chapter || '未分类' }),
        record
          ? el('span', { class: `math-q-mark ${record.ok ? 'ok' : 'bad'}`, text: record.ok ? '答对' : '答错' })
          : null,
        note ? el('span', { class: 'math-q-note', text: '笔记' }) : null
      ),
      mathNode(question.stem, 'math-q-stem'),
      el(
        'div',
        { class: 'math-q-foot' },
        el('span', { text: typeLabel(question.type) + (question.topic ? ` · ${question.topic}` : '') }),
        el('span', { text: record ? `作答 ${record.n} 次` : '未作答' })
      )
    )
    card.addEventListener('click', () => select(question.id))
    return card
  }

  function renderDetail(): void {
    clear(detailPane)
    const found = bank.find((item) => item.id === selectedId)
    if (!found) {
      const filtered = !!filterSubject || !!filterChapter || !!filterPaper || !!search.trim()
      detailPane.append(
        el(
          'div',
          { class: 'math-empty' },
          el('strong', { text: bank.length ? (filtered ? '没有符合条件的题目' : '选择一道题') : '题库还是空的' }),
          el('p', {
            text: bank.length
              ? filtered
                ? '调整科目、试卷、章节或搜索关键词后再试。'
                : '点左侧任意一道题，查看题干、选项、答案与逐步解析。'
              : '先导入旧版题库，或载入示例题，再开始做题。'
          })
        )
      )
      return
    }
    const question: MathQuestion = found

    const list = filteredQuestions()
    const index = list.findIndex((item) => item.id === question.id)
    const prev = index > 0 ? list[index - 1] : null
    const next = index >= 0 && index < list.length - 1 ? list[index + 1] : null
    let selectedOption = -1

    const body = el(
      'div',
      { class: 'math-detail-body' },
      el(
        'div',
        { class: 'math-meta' },
        el('span', { class: 'math-badge', text: subjectName(question.subject) }),
        el('span', { text: question.chapter || '未分类' }),
        question.topic ? el('span', { text: question.topic }) : null,
        el('span', { text: typeLabel(question.type) }),
        el('span', { text: `难度 ${question.difficulty}` }),
        question.source ? el('span', { text: question.source }) : null
      ),
      mathNode(question.stem, 'math-stem')
    )

    if (question.type === 'choice' && question.options.length) {
      const optionBox = el('div', { class: 'math-options' })
      question.options.forEach((text, optionIndex) => {
        const option = el(
          'button',
          { class: 'math-option', type: 'button' },
          el('b', { text: ANSWER_LETTERS.charAt(optionIndex) || String(optionIndex + 1) }),
          mathNode(text, 'math-option-text', { assumeMath: true })
        )
        option.addEventListener('click', () => {
          selectedOption = optionIndex
          Array.from(optionBox.children).forEach((child) => child.classList.remove('sel'))
          option.classList.add('sel')
        })
        optionBox.append(option)
      })
      body.append(optionBox)
    }

    const answerBox = el('div', { class: 'math-answer' })
    answerBox.hidden = true
    const answer = answerAsText(question)
    const answerText = el('p', { class: 'math-answer-text' })
    setMathText(answerText, answer || '（本题未设标准答案，请对照解析）', { assumeMath: true })
    answerBox.append(el('h4', { class: 'math-answer-title', text: '参考答案' }), answerText)
    for (const step of question.explainSteps) {
      answerBox.append(
        el(
          'div',
          { class: 'math-step' },
          step.h ? el('h4', { text: step.h }) : null,
          el('p', { class: 'math-step-md' }, mathNode(step.md))
        )
      )
    }
    if (!question.explainSteps.length && question.explanation) {
      answerBox.append(
        el(
          'div',
          { class: 'math-step' },
          el('h4', { text: '解析' }),
          el('p', { class: 'math-step-md' }, mathNode(question.explanation))
        )
      )
    }

    const progressEl = el('div', {
      class: 'math-progress',
      text: progressText(state.answers[question.id])
    })
    const recordRow = el(
      'div',
      { class: 'math-record' },
      progressEl,
      button('答对', { variant: 'primary', size: 's', onclick: () => markAnswer(true) }),
      button('答错', { variant: 'ghost', size: 's', onclick: () => markAnswer(false) })
    )
    answerBox.append(recordRow)

    const revealBtn = button('显示答案', {
      variant: 'primary',
      size: 's',
      onclick: () => {
        answerBox.hidden = false
        revealBtn.remove()
      }
    })
    body.append(el('div', { class: 'math-answer-actions' }, revealBtn), answerBox)

    const note = notes[question.id]
    const noteMeta = el('div', {
      class: 'math-note-meta',
      text: note ? `更新于 ${stamp(note.u)}` : '还没有笔记'
    })
    const noteInput = el('textarea', {
      class: 'math-note-input',
      rows: '4',
      placeholder: '写下这道题的思路、易错点或自己的推导…'
    })
    noteInput.value = note ? note.t : ''
    noteInput.addEventListener('input', () => scheduleNote(question.id, noteInput.value))
    noteInput.addEventListener('blur', () => flushNote())
    body.append(
      el(
        'section',
        { class: 'math-note' },
        el('div', { class: 'math-note-head' }, el('h4', { text: '做题笔记' }), noteMeta),
        noteInput,
        el(
          'div',
          { class: 'math-note-actions' },
          button('保存笔记', { variant: 'quiet', size: 's', onclick: () => flushNote() })
        )
      )
    )

    body.append(
      el(
        'nav',
        { class: 'math-nav' },
        prev
          ? button('‹ 上一题', { size: 's', onclick: () => select(prev.id) })
          : el('span', { class: 'math-nav-sp' }),
        el('span', {
          class: 'math-nav-index',
          text: index >= 0 ? `第 ${index + 1} / ${list.length} 题` : ''
        }),
        next
          ? button('下一题 ›', { size: 's', onclick: () => select(next.id) })
          : el('span', { class: 'math-nav-sp' })
      )
    )

    detailPane.append(body)

    function markAnswer(ok: boolean): void {
      const current = state.answers[question.id]
      const nextRecord: AnswerRecord = {
        n: (current?.n ?? 0) + 1,
        ok,
        picked: selectedOption >= 0 ? ANSWER_LETTERS.charAt(selectedOption) : (current?.picked ?? null),
        ts: Date.now()
      }
      if (!saveState({ answers: { ...state.answers, [question.id]: nextRecord } })) {
        showToast('保存进度失败：本机存储已满')
        return
      }
      state.answers[question.id] = nextRecord
      progressEl.textContent = progressText(nextRecord)
      renderStats()
      renderList()
      showToast(ok ? '已记录：答对' : '已记录：答错')
    }
  }

  function buildEmptyBank(): HTMLElement {
    return el(
      'div',
      { class: 'math-empty' },
      el('strong', { text: '数学题库还是空的' }),
      el('p', {
        text: '点右上角「导入旧版题库」选择旧版导出的 JSON；也可以先载入示例题，看看筛选、解析和笔记的效果。'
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
      result.added ? `新增 ${result.added} 道题，题库共 ${bank.length} 道` : '没有新增题目（题目可能已在题库中）'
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
        text: '生成结果会直接加入题库，可在左侧按科目、试卷与章节查看。'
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
    syncFilterButtons()
    syncPaperButtons()
    renderChapters()
    renderList()
    renderDetail()
  }

  renderAll()

  return () => {
    /* 卸载前落盘未满防抖窗口的笔记，否则最后一段编辑随页面切换丢失 */
    flushNote()
  }
}
