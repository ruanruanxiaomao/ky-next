import type { ModuleMount } from '../../core/module'
import { el, showToast } from '../../core/dom'
import { button, closePanel, openPanel } from '../../core/ui'
import { registerDocFileOpener } from '../../core/openers'
import { setQuoteDoc } from '../../core/quoteDoc'
import { connectorChat } from '../../core/connector'
import { leaveFocusMode, onFocusChange, toggleFocusMode } from '../../core/focus'
import { createTTS, loadTTSSettings, openTtsSettingsPanel, type TTSQueueItem, type TTSSettings } from '../reader/tts'
import type { DocBook, DocKind, DocSentence, ParseContext } from './model'
import { ParseCancelled, createParseContext } from './model'
import { parsePdfFile } from './pdf'
import { parseEpubFile } from './epub'
import {
  deleteReading,
  docDataKeyOf,
  docKeyOf,
  loadDocAiCache,
  loadDocFile,
  loadDocMarks,
  loadLastReading,
  loadReadingList,
  saveDocAiCache,
  saveDocFile,
  saveDocMarks,
  saveReading,
  type DocAiCache,
  type DocMarks,
  type SavedReading
} from './store'
import { openDocShelfPanel } from './shelf'
import { openDocTocPanel } from './toc'
import { openDocSearchPanel } from './search'
import { openDocNotesPanel } from './notes'
import { importDoc } from '../markdown/store'
import { createPdfCanvasView, type PdfCanvasView } from './pdfCanvas'
import { createHandwrite, migrateNotes, type Handwrite } from '../markdown/handwrite'
import 'pdfjs-dist/web/pdf_viewer.css'
import './style.css'

const META_KEY = 'kynext_doc_meta_v1'
const FONT_SCALE_KEY = 'kynext_doc_fontscale_v1'
const FONT_SCALES = [0.85, 1, 1.15, 1.3, 1.5]

function applyFullBook(target: DocBook, source: DocBook): void {
  target.pages = source.pages
  target.parsedPages = source.parsedPages
  target.chapters = source.chapters
  target.sentenceCount = source.sentenceCount
  target.truncatedPages = source.truncatedPages
  target.truncatedSentences = source.truncatedSentences
  target.views = source.views
  target.toc = source.toc
}

function loadFontScale(): number {
  try {
    const value = Number(localStorage.getItem(FONT_SCALE_KEY))
    return FONT_SCALES.includes(value) ? value : 1
  } catch {
    return 1
  }
}

function saveFontScale(value: number): void {
  try {
    localStorage.setItem(FONT_SCALE_KEY, String(value))
  } catch {
    /* 存储不可用时只影响本次会话 */
  }
}

type DocMetaRecord = {
  name: string
  kind: DocKind
  pages: number
  chapters: number
  sentences: number
  at: number
}

function saveMeta(book: DocBook): void {
  const record: DocMetaRecord = {
    name: book.name,
    kind: book.kind,
    pages: book.parsedPages || book.pages,
    chapters: book.chapters,
    sentences: book.sentenceCount,
    at: Date.now()
  }
  try {
    localStorage.setItem(META_KEY, JSON.stringify(record))
  } catch {
    /* 存储已满时忽略，不影响阅读 */
  }
}

function detectKind(file: File): DocKind | null {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf'
  if (name.endsWith('.epub') || file.type === 'application/epub+zip') return 'epub'
  return null
}

function readableError(error: unknown, kind: DocKind): string {
  const raw = error instanceof Error ? error.message : String(error || '')
  const message = raw.replace(/\s+/g, ' ').trim().slice(0, 160)
  if (kind === 'pdf') {
    if (/password/i.test(message)) return '这份 PDF 有打开密码，暂不支持解析。'
    if (/invalid pdf|InvalidPDFException/i.test(message)) return 'PDF 文件已损坏或不是有效的 PDF。'
    if (/worker/i.test(message)) return 'PDF 解析组件加载失败，请稍后再试。'
    return `PDF 解析失败：${message || '未知错误'}`
  }
  if (/end of central directory|corrupt|zip/i.test(message)) return 'EPUB 文件已损坏或不是标准 EPUB。'
  if (/container\.xml|OPF|XML/i.test(message)) return message
  return `EPUB 解析失败：${message || '未知错误'}`
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    showToast('已复制当前句')
    return
  } catch {
    /* 无剪贴板权限时退回 execCommand */
  }
  const area = el('textarea', { class: 'doc-copy-area' })
  area.value = text
  document.body.append(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  showToast(ok ? '已复制当前句' : '复制失败，请手动选择文本')
}

function statBox(label: string, value: HTMLElement): HTMLElement {
  return el('div', { class: 'stat' }, value, el('span', { text: label }))
}

export const mount: ModuleMount = (root, ctx) => {
  let book: DocBook | null = null
  let viewIndex = 0
  let current: { sentence: DocSentence; node: HTMLElement } | null = null
  let parseContext: ParseContext | null = null
  let disposed = false
  let progressEl: HTMLElement | null = null
  let progressFill: HTMLElement | null = null
  let fontScale = loadFontScale()
  let disposeReading: (() => void) | null = null
  let disposeCanvasView: (() => void) | null = null
  let refreshReadingShell: (() => void) | null = null
  let openCanvas: (() => void) | null = null
  let marks: DocMarks = {}
  let aiCache: DocAiCache = { translate: {}, analysis: {} }
  let viewMode: 'reading' | 'canvas' = 'reading'
  let pdfSource: Uint8Array | null = null
  let pdfView: PdfCanvasView | null = null
  let pdfInk: Handwrite | null = null
  let canvasGen = 0
  let canvasPage = 1
  let progressiveDoc = false

  /* ── 朗读（复用阅读精读的 TTS 引擎与全局朗读设置）── */
  let ttsSettings: TTSSettings = loadTTSSettings()
  let speakNodes: HTMLElement[] = []
  let speakingNode: HTMLElement | null = null
  let readBtnRef: HTMLButtonElement | null = null

  function clearSpeaking(): void {
    speakingNode?.classList.remove('speaking')
    speakingNode = null
  }

  function markSpeaking(index: number): void {
    clearSpeaking()
    if (index < 0) return
    const node = speakNodes[index]
    if (!node) return
    node.classList.add('speaking')
    speakingNode = node
    node.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  const tts = createTTS({
    getSettings: () => ttsSettings,
    onSentence: (index) => {
      markSpeaking(index)
      syncReadButton()
    },
    onStop: () => {
      clearSpeaking()
      syncReadButton()
    }
  })

  function syncReadButton(): void {
    if (readBtnRef) readBtnRef.textContent = tts.isSpeaking() ? '停止朗读' : '朗读本页'
  }

  function openDocTtsSettings(): void {
    openTtsSettingsPanel({
      tts,
      getSettings: () => ttsSettings,
      setSettings: (next) => {
        ttsSettings = next
      }
    })
  }

  function stopDocVoice(): void {
    readBtnRef = null
    clearSpeaking()
    if (tts.isSpeaking()) tts.stop()
  }

  const pageStat = el('strong', { text: '—' })
  const chapterStat = el('strong', { text: '—' })
  const sentenceStat = el('strong', { text: '—' })
  const stats = el(
    'div',
    { class: 'doc-stats' },
    statBox('页数', pageStat),
    statBox('章节', chapterStat),
    statBox('句子数', sentenceStat)
  )

  const fileInput = el('input', {
    type: 'file',
    accept: '.pdf,.epub,application/pdf,application/epub+zip',
    class: 'hidden-input'
  })
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    fileInput.value = ''
    if (file) void openFile(file)
  })

  const pickBtn = button('选择文件', { variant: 'primary', onclick: () => fileInput.click() })
  const shelfBtn = button('文档库', { variant: 'quiet', size: 's', onclick: () => openShelfPanel() })

  const head = el(
    'header',
    { class: 'doc-head' },
    el(
      'div',
      { class: 'doc-head-main' },
      button('‹ 首页', { variant: 'ghost', onclick: () => ctx.home() }),
      el(
        'div',
        {},
        el('h1', { class: 'doc-title', text: '文档精读' }),
        el('p', { class: 'doc-sub', text: '本地解析 PDF / EPUB · 文件不会上传' })
      )
    ),
    stats,
    el('div', { class: 'doc-head-actions' }, pickBtn, shelfBtn, fileInput)
  )

  const content = el('div', { class: 'doc-body' })
  const page = el('div', { class: 'doc-page' }, head, content)
  page.style.setProperty('--doc-font-scale', String(fontScale))
  root.append(page)

  /* ── 状态切换 ───────────────────────────────────── */

  function isNarrow(): boolean {
    return window.matchMedia('(max-width: 980px)').matches
  }

  function updateStats(): void {
    if (!book) {
      pageStat.textContent = '—'
      chapterStat.textContent = '—'
      sentenceStat.textContent = '—'
      pickBtn.textContent = '选择文件'
      return
    }
    pickBtn.textContent = '重新选择'
    if (book.kind === 'pdf') {
      pageStat.textContent = book.truncatedPages
        ? `${book.parsedPages}/${book.pages}`
        : String(book.pages || book.parsedPages)
    } else {
      pageStat.textContent = '—'
    }
    chapterStat.textContent = book.kind === 'epub' ? String(book.chapters) : '—'
    sentenceStat.textContent = String(book.sentenceCount)
  }

  function closePdfCanvas(): void {
    canvasGen += 1
    pdfInk = null
    pdfView = null
    disposeCanvasView?.()
    disposeCanvasView = null
  }

  function resetReading(): void {
    disposeReading?.()
    disposeReading = null
    closePdfCanvas()
    stopDocVoice()
    marks = {}
    aiCache = { translate: {}, analysis: {} }
    book = null
    viewMode = 'reading'
    progressiveDoc = false
    pdfSource = null
    page.classList.remove('doc-reading', 'canvas-mode')
    refreshReadingShell = null
    openCanvas = null
    viewIndex = 0
    current = null
    progressFill = null
    setQuoteDoc(null)
    updateStats()
  }

  let emptyGen = 0

  function showEmpty(): void {
    resetReading()
    const gen = ++emptyGen

    const importBox = el(
      'section',
      { class: 'doc-import-card' },
      el('strong', { text: '导入 PDF / EPUB' }),
      el('p', { text: '支持 PDF 与 EPUB。文件只在本机解析，不会上传。' }),
      el(
        'div',
        { class: 'doc-empty-actions' },
        button('选择文件', { variant: 'primary', onclick: () => fileInput.click() })
      )
    )
    const shelfHost = el('div', { class: 'doc-recent-grid' })
    const box = el(
      'section',
      { class: 'doc-home' },
      importBox,
      el(
        'div',
        { class: 'doc-recent-head' },
        el('strong', { text: '最近文档' }),
        el('span', { text: '保存在本机，点击即可继续' })
      ),
      shelfHost
    )
    content.replaceChildren(box)

    void loadReadingList().then(async (list) => {
      if (gen !== emptyGen || !box.isConnected) return
      if (!list.length) {
        shelfHost.replaceChildren(
          el('p', {
            class: 'doc-shelf-empty',
            text: '还没有保存的文档。导入 PDF / EPUB 后会自动保存在本机，最多保存 5 篇。'
          })
        )
        return
      }
      const entries = await Promise.all(
        list.map(async (saved) => ({ saved, marks: await loadDocMarks(saved.book) }))
      )
      if (gen !== emptyGen || !box.isConnected) return
      shelfHost.replaceChildren()
      for (const { saved, marks: bookMarks } of entries) {
        const info = saved.book
        const view = info.views[Math.min(Math.max(0, saved.viewIndex), info.views.length - 1)]
        const unit = info.kind === 'pdf' ? '页' : '章'
        const progress = Math.min(100, Math.max(0, Math.round(((saved.viewIndex + 1) / info.views.length) * 100)))
        let highlights = 0
        let notes = 0
        for (const mark of Object.values(bookMarks)) {
          if (mark.hl) highlights += 1
          if (mark.note) notes += 1
        }
        const fill = el('span', { class: 'doc-recent-fill' })
        fill.style.width = `${progress}%`
        const card = el(
          'article',
          {
            class: 'doc-recent-card',
            role: 'button',
            tabindex: 0,
            'aria-label': `继续阅读 ${info.name}`,
            onclick: () => {
              void activateSaved(saved)
            },
            onkeydown: (event) => {
              const key = (event as KeyboardEvent).key
              if (event.target !== card) return
              if (key !== 'Enter' && key !== ' ') return
              event.preventDefault()
              void activateSaved(saved)
            }
          },
          el(
            'div',
            { class: 'doc-recent-top' },
            el('span', { class: 'doc-recent-kind', text: info.kind.toUpperCase() }),
            el('span', { class: 'doc-recent-meta', text: `上次第 ${view?.page ?? 1} ${unit}` })
          ),
          el('strong', { class: 'doc-recent-name', text: info.name, title: info.name }),
          el(
            'div',
            { class: 'doc-recent-progress' },
            el('span', { text: `已读 ${progress}%` }),
            el('span', { text: `${info.sentenceCount} 句` })
          ),
          el('div', { class: 'doc-recent-bar' }, fill),
          el(
            'div',
            { class: 'doc-recent-foot' },
            el('span', {
              class: 'doc-recent-marks',
              text: highlights || notes ? `划线 ${highlights} · 笔记 ${notes}` : '还没有划线或笔记'
            }),
            button('删除', {
              size: 's',
              variant: 'ghost',
              onclick: (event) => {
                event.stopPropagation()
                void deleteReading(saved).then(() => {
                  if (box.isConnected) showEmpty()
                })
              }
            })
          )
        )
        shelfHost.append(card)
      }
    })
  }

  function showError(fileName: string, message: string): void {
    resetReading()
    content.replaceChildren(
      el(
        'section',
        { class: 'doc-empty doc-error' },
        el('strong', { text: '无法解析这份文档' }),
        el('p', { class: 'doc-error-name', text: fileName }),
        el('p', { class: 'doc-error-msg', text: message }),
        el(
          'div',
          { class: 'doc-empty-actions' },
          button('重新选择', { variant: 'primary', onclick: () => fileInput.click() })
        )
      )
    )
  }

  function showLoading(name: string, kind: DocKind): void {
    resetReading()
    progressEl = el('p', { class: 'doc-loading-progress', text: '准备解析…' })
    progressFill = el('span', { class: 'doc-progress-fill' })
    const progressBar = el('div', { class: 'doc-progress' }, progressFill)
    content.replaceChildren(
      el(
        'section',
        { class: 'doc-empty doc-loading' },
        el('strong', { text: `正在解析「${name}」` }),
        el('p', {
          text:
            kind === 'pdf'
              ? '正在提取 PDF 文本，大文档需要一点时间。'
              : '正在读取 EPUB 章节，大文档需要一点时间。'
        }),
        progressEl,
        progressBar,
        el(
          'div',
          { class: 'doc-empty-actions' },
          button('取消', {
            variant: 'quiet',
            onclick: () => {
              cancelParse()
              showEmpty()
              showToast('已取消解析')
            }
          })
        )
      )
    )
  }

  function reportProgress(done: number, total: number, kind: DocKind): void {
    if (!progressEl?.isConnected) return
    const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0
    progressEl.textContent = `${kind === 'pdf' ? `正在读取第 ${done} / ${total} 页` : `正在读取第 ${done} / ${total} 章`} · ${percent}%`
    if (progressFill) progressFill.style.width = `${percent}%`
  }

  /* ── 阅读视图 ───────────────────────────────────── */

  function showReading(data: DocBook): void {
    const unit = data.kind === 'pdf' ? '页' : '章'
    stopDocVoice()
    disposeReading?.()
    disposeReading = null
    closePdfCanvas()
    viewMode = 'reading'
    canvasPage = 1
    page.classList.add('doc-reading')
    page.classList.remove('canvas-mode')
    const syncQuoteDoc = (): void =>
      setQuoteDoc({
        title: data.name,
        text: data.views
          .flatMap((view) => view.paragraphs.flatMap((paragraph) => paragraph.sentences.map((sentence) => sentence.text)))
          .join(' ')
      })
    syncQuoteDoc()

    const openToc = (): void =>
      openDocTocPanel({
        items: data.toc,
        kind: data.kind,
        parsedPages: data.parsedPages,
        chapters: data.chapters,
        currentView: viewIndex,
        onSelect: goTo,
        onJump: (unit) => {
          const index = data.views.findIndex((item) => (data.kind === 'pdf' ? item.page : item.chapter) === unit)
          if (index < 0) return false
          goTo(index)
          return true
        }
      })

    const position = button('', {
      variant: 'quiet',
      size: 's',
      className: 'doc-position',
      title: data.kind === 'pdf' ? '打开目录 / 输入页码跳转' : '打开目录 / 输入章节跳转',
      onclick: openToc
    })
    const prevBtn = button(unit === '页' ? '上一页' : '上一章', {
      variant: 'quiet',
      size: 's',
      onclick: () => go(-1)
    })
    const nextBtn = button(unit === '页' ? '下一页' : '下一章', {
      variant: 'quiet',
      size: 's',
      onclick: () => go(1)
    })

    const fontMinus = button('A−', {
      variant: 'quiet',
      size: 's',
      className: 'doc-font-btn',
      title: '缩小正文字号',
      onclick: () => setFontScale(-1)
    })
    const fontPlus = button('A＋', {
      variant: 'quiet',
      size: 's',
      className: 'doc-font-btn',
      title: '放大正文字号',
      onclick: () => setFontScale(1)
    })
    fontMinus.setAttribute('aria-label', '缩小正文字号')
    fontPlus.setAttribute('aria-label', '放大正文字号')
    function syncFontButtons(): void {
      const index = FONT_SCALES.indexOf(fontScale)
      fontMinus.disabled = index <= 0
      fontPlus.disabled = index >= FONT_SCALES.length - 1
    }
    function setFontScale(dir: -1 | 1): void {
      const index = FONT_SCALES.indexOf(fontScale)
      const next = FONT_SCALES[Math.max(0, Math.min(FONT_SCALES.length - 1, index + dir))]
      if (next === fontScale) return
      fontScale = next
      page.style.setProperty('--doc-font-scale', String(fontScale))
      saveFontScale(fontScale)
      syncFontButtons()
    }
    syncFontButtons()

    const tocBtn = button('目录', {
      variant: 'quiet',
      size: 's',
      className: 'doc-toc-btn',
      title: '打开目录',
      onclick: openToc
    })

    const searchBtn = button('搜索', {
      variant: 'quiet',
      size: 's',
      className: 'doc-search-btn',
      title: '搜索正文',
      onclick: () => openDocSearchPanel({ book: data, onPick: jumpToSentence })
    })

    const viewBtn = data.kind === 'pdf'
      ? button('原版面', {
          variant: 'quiet',
          size: 's',
          className: 'doc-view-btn',
          title: '切换 PDF 原版面 / 逐句精读',
          onclick: () => setViewMode(viewMode === 'reading' ? 'canvas' : 'reading')
        })
      : null
    const inkBtn = data.kind === 'pdf'
      ? button('手写', {
          variant: 'quiet',
          size: 's',
          className: 'doc-ink-btn',
          title: '在原版面上手写',
          onclick: togglePdfInk
        })
      : null

    readBtnRef = tts.supported
      ? button('朗读本页', { variant: 'quiet', size: 's', className: 'doc-read-btn', onclick: () => toggleReadPage() })
      : null
    const ttsBtn = tts.supported
      ? button('朗读设置', { variant: 'quiet', size: 's', onclick: () => openDocTtsSettings() })
      : null
    const moreBtn = button('⋯', {
      variant: 'quiet',
      size: 's',
      className: 'doc-more-btn',
      title: '更多',
      onclick: () => {
        let close: () => void = () => undefined
        close = openPanel({
          title: '更多',
          subtitle: data.name,
          body: el(
            'div',
            { class: 'doc-more-panel' },
            el('div', { class: 'doc-more-row' }, el('span', { text: '正文字号' }), fontMinus, fontPlus),
            ttsBtn
              ? button('朗读设置', {
                  variant: 'quiet',
                  size: 's',
                  onclick: () => {
                    close()
                    openDocTtsSettings()
                  }
                })
              : null,
            button('本书批注', {
              variant: 'quiet',
              size: 's',
              onclick: () => {
                close()
                openDocNotesPanel({ book: data, marks, onPick: jumpToSentence, onExport: exportNotes })
              }
            })
          ),
          footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
        })
      }
    })
    const focusBtn = button('专注', {
      variant: 'quiet',
      size: 's',
      className: 'focus-toggle',
      onclick: () => toggleFocusMode()
    })
    const offFocus = onFocusChange((on) => {
      focusBtn.textContent = on ? '退出专注' : '专注'
      focusBtn.setAttribute('aria-pressed', String(on))
    })
    syncReadButton()

    const toolbar = el(
      'div',
      { class: 'doc-toolbar' },
      button('‹ 文档库', { variant: 'ghost', size: 's', className: 'doc-shelf-back', onclick: () => openShelfPanel() }),
      position,
      tocBtn,
      searchBtn,
      viewBtn,
      inkBtn,
      readBtnRef,
      moreBtn,
      focusBtn,
      el('span', { class: 'doc-name', text: data.name, title: data.name })
    )

    const kicker = el('div', { class: 'doc-kicker' })
    const title = el('h2', { class: 'doc-section-title' })
    const paperBody = el('div', { class: 'doc-paper-body' })
    const bottomPos = el('span', { class: 'doc-pager-pos' })
    const bottomPrev = button(unit === '页' ? '上一页' : '上一章', {
      variant: 'quiet',
      size: 's',
      onclick: () => go(-1)
    })
    const bottomNext = button(unit === '页' ? '下一页' : '下一章', {
      variant: 'quiet',
      size: 's',
      onclick: () => go(1)
    })
    const pager = el('nav', { class: 'doc-pager', 'aria-label': '翻页' }, bottomPrev, bottomPos, bottomNext)
    const paper = el('article', { class: 'doc-paper' }, kicker, title, paperBody, pager)
    const canvasHost = el('div', { class: 'pdf-canvas-host' })
    let canvasSaveTimer = 0

    const detailIndex = el('p', { class: 'doc-detail-label' })
    const detailBody = el('div', { class: 'doc-detail-body' })
    const railClose = el('button', {
      class: 'panel-close doc-rail-close',
      type: 'button',
      text: '×',
      'aria-label': '收起',
      onclick: () => {
        side.classList.remove('side-open')
      }
    })
    const panel = el(
      'div',
      { class: 'panel flush doc-panel' },
      el(
        'div',
        { class: 'panel-head doc-rail-head' },
        el(
          'div',
          {},
          el('h3', { class: 'panel-title', text: '句子详情' }),
          el('p', { class: 'panel-sub', text: '点正文里的句子查看原文' })
        ),
        railClose
      ),
      el('div', { class: 'panel-body' }, detailIndex, detailBody)
    )
    const side = el('aside', { class: 'doc-side' }, panel)

    const notices: string[] = []
    if (data.truncatedPages) {
      notices.push(`文档共 ${data.pages} 页，仅解析前 ${data.parsedPages} 页。`)
    }
    if (data.truncatedSentences) {
      notices.push(`句子较多，仅保留前 ${data.sentenceCount} 句。`)
    }
    const notice = notices.length ? el('div', { class: 'doc-notice', text: notices.join(' ') }) : null

    const readProgressFill = el('span', { class: 'doc-read-progress-fill' })
    const readProgress = el('div', { class: 'doc-read-progress' }, readProgressFill)
    content.replaceChildren(
      el(
        'div',
        { class: 'doc-reading' },
        toolbar,
        readProgress,
        notice,
        el('div', { class: 'doc-layout' }, paper, side),
        canvasHost
      )
    )

    function setViewMode(next: 'reading' | 'canvas'): void {
      if (data.kind !== 'pdf') return
      if (next === 'canvas' && !pdfSource) {
        showToast('这份 PDF 没有可用的本地文件，请重新导入后使用原版面')
        return
      }
      viewMode = next
      page.classList.toggle('canvas-mode', next === 'canvas')
      if (viewBtn) viewBtn.textContent = next === 'canvas' ? '精读' : '原版面'
      if (next === 'canvas') {
        void mountPdfCanvas(data)
      } else {
        disposeCanvasView?.()
        disposeCanvasView = null
        renderView()
      }
    }

    async function mountPdfCanvas(book: DocBook): Promise<void> {
      if (!pdfSource) return
      const gen = ++canvasGen
      const view = await createPdfCanvasView(
        pdfSource,
        (pageNo) => {
          if (viewMode !== 'canvas') return
          canvasPage = pageNo
          const index = data.views.findIndex((item) => item.page === pageNo)
          if (index >= 0) viewIndex = index
          const total = book.parsedPages || book.pages || view.pageCount
          const text = `第 ${pageNo} / ${total} 页`
          position.textContent = text
          bottomPos.textContent = text
          readProgressFill.style.width = `${Math.round((pageNo / view.pageCount) * 100)}%`
          if (viewMode === 'canvas') {
            prevBtn.disabled = pageNo <= 1
            nextBtn.disabled = pageNo >= view.pageCount
          }
          if (!progressiveDoc) {
            if (canvasSaveTimer) window.clearTimeout(canvasSaveTimer)
            canvasSaveTimer = window.setTimeout(() => {
              canvasSaveTimer = 0
              if (!disposed) void saveReading(data, viewIndex)
            }, 500)
          }
        },
        { pinchEnabled: () => !pdfInk?.isActive() || pdfInk.isPenOnly() }
      )
      if (disposed || gen !== canvasGen || viewMode !== 'canvas') {
        view.dispose()
        return
      }
      pdfView = view
      disposeCanvasView = () => {
        canvasGen += 1
        if (canvasSaveTimer) window.clearTimeout(canvasSaveTimer)
        canvasSaveTimer = 0
        pdfInk?.dispose()
        pdfInk = null
        pdfView?.dispose()
        pdfView = null
        canvasHost.replaceChildren()
        if (inkBtn) inkBtn.textContent = '手写'
      }
      canvasHost.append(view.scroll, view.controls)
      /* 从精读切过来时继承当前页，而不是每次都回到第 1 页 */
      view.goToPage(book.views[viewIndex]?.page ?? 1)
      const legacyInkId = `pdfcanvas|${docKeyOf(book)}`
      const inkId = `pdfcanvas|${docDataKeyOf(book)}`
      if (legacyInkId !== inkId) await migrateNotes(legacyInkId, inkId)
      const hand = await createHandwrite(
        view.pages,
        inkId,
        undefined,
        (on) => {
          if (inkBtn) inkBtn.textContent = on ? '完成书写' : '手写'
        },
        view.scroll
      )
      if (disposed || gen !== canvasGen || viewMode !== 'canvas') {
        hand.dispose()
        return
      }
      pdfInk = hand
      hand.bar.classList.add('pdf-ink-bar')
      canvasHost.append(hand.bar)
    }

    function togglePdfInk(): void {
      if (!pdfInk) {
        showToast('手写层加载中…')
        return
      }
      const on = !pdfInk.isActive()
      pdfInk.setActive(on)
      if (inkBtn) inkBtn.textContent = on ? '完成书写' : '手写'
    }

    function renderDetail(sentence: DocSentence | null): void {
      detailIndex.textContent = sentence
        ? `${data.kind === 'pdf' ? `第 ${sentence.page} 页` : `第 ${sentence.chapter} 章`} · 第 ${sentence.n} 句`
        : '句子详情'
      detailBody.replaceChildren()
      if (!sentence) {
        detailBody.append(
          el('p', {
            class: 'doc-detail-empty',
            text: '点正文里的任意一句，这里会显示原文、译文和词汇解析。'
          })
        )
        return
      }
      const activeSentence: DocSentence = sentence
      const translateText = el('p', {
        class: 'doc-translate',
        'data-slot': 'doc-translate',
        text: aiCache.translate[sentence.n] || '点「翻译本句」查看中文翻译'
      })
      const analysisText = el('div', {
        class: 'doc-analysis',
        text: aiCache.analysis[sentence.n] || ''
      })
      let translateBusy = false
      let analyzeBusy = false

      /* 翻译/精析共用同一条连接器调用模板；两种请求各有独立 busy 态，可同时进行 */
      const runSentenceAi = (
        kind: 'translate' | 'analysis',
        system: string,
        target: HTMLElement,
        buttonNode: HTMLButtonElement,
        pendingText: string,
        failPrefix: string,
        temperature: number
      ): void => {
        if (kind === 'translate' ? translateBusy : analyzeBusy) return
        const cached = aiCache[kind][activeSentence.n]
        if (cached) {
          target.textContent = cached
          return
        }
        if (kind === 'translate') translateBusy = true
        else analyzeBusy = true
        const originalLabel = buttonNode.textContent || ''
        buttonNode.disabled = true
        buttonNode.textContent = kind === 'translate' ? '翻译中…' : '分析中…'
        target.textContent = pendingText
        void connectorChat(
          [
            { role: 'system', content: system },
            { role: 'user', content: activeSentence.text }
          ],
          { temperature, timeout: 60_000 }
        )
          .then((out) => {
            aiCache[kind][activeSentence.n] = out
            void saveDocAiCache(data, aiCache)
            if (target.isConnected) target.textContent = out
          })
          .catch((error: unknown) => {
            if (target.isConnected) {
              target.textContent = `${failPrefix}：${error instanceof Error ? error.message : String(error)}`
            }
          })
          .finally(() => {
            if (kind === 'translate') translateBusy = false
            else analyzeBusy = false
            if (buttonNode.isConnected) {
              buttonNode.disabled = false
              buttonNode.textContent = originalLabel
            }
          })
      }

      const translateBtn = button('翻译本句', {
        variant: 'primary',
        size: 's',
        onclick: () =>
          runSentenceAi(
            'translate',
            '你是考研英语翻译助手。把用户给的英文句子翻译成自然、准确的中文。只输出译文，不要解释，不要加引号。',
            translateText,
            translateBtn,
            '翻译中…',
            '翻译失败',
            0.2
          )
      })

      const analyzeBtn = button('精析本句', {
        variant: 'ghost',
        size: 's',
        onclick: () =>
          runSentenceAi(
            'analysis',
            '你是考研英语阅读老师。用中文精析用户给的英文句子：先给句子主干，再讲语法结构与从句，最后列出 1-2 个难词或搭配及释义。控制在 220 字以内，不要使用 Markdown 标题。',
            analysisText,
            analyzeBtn,
            '分析中…',
            '分析失败',
            0.3
          )
      })

      const mark = marks[activeSentence.n] || {}
      const highlightBtn = button(mark.hl ? '取消划线' : '划线', {
        variant: 'quiet',
        size: 's',
        className: 'doc-mark-btn',
        onclick: () => {
          const next = { ...(marks[activeSentence.n] || {}) }
          if (next.hl) delete next.hl
          else next.hl = true
          if (next.hl || next.note) marks[activeSentence.n] = next
          else delete marks[activeSentence.n]
          void saveDocMarks(data, marks)
          if (current && current.sentence.n === activeSentence.n) current.node.classList.toggle('hl', !!next.hl)
          highlightBtn.textContent = next.hl ? '取消划线' : '划线'
        }
      })
      const noteBtn = button(mark.note ? '编辑笔记' : '写笔记', {
        variant: 'quiet',
        size: 's',
        className: 'doc-mark-btn',
        onclick: () => openNoteEditor()
      })

      function openNoteEditor(): void {
        let close: () => void = () => undefined
        const area = el('textarea', {
          class: 'doc-note-input',
          rows: 6,
          placeholder: '写这条句子的笔记…'
        })
        area.value = marks[activeSentence.n]?.note || ''
        const save = (): void => {
          const text = area.value.trim()
          const next = { ...(marks[activeSentence.n] || {}) }
          if (text) next.note = text
          else delete next.note
          if (next.hl || next.note) marks[activeSentence.n] = next
          else delete marks[activeSentence.n]
          void saveDocMarks(data, marks)
          close()
          if (current && current.sentence.n === activeSentence.n) {
            current.node.classList.toggle('has-note', !!text)
            renderDetail(current.sentence)
          }
          showToast(text ? '笔记已保存' : '笔记已删除')
        }
        close = openPanel({
          title: '句子笔记',
          subtitle: `第 ${activeSentence.n} 句`,
          body: el('div', { class: 'doc-note-panel' }, area),
          footer: [
            button('保存', { variant: 'primary', onclick: save }),
            button('取消', { variant: 'ghost', onclick: () => close() })
          ]
        })
        window.setTimeout(() => area.focus(), 30)
      }

      const speakBtn = tts.supported
        ? button('朗读这句', {
            variant: 'quiet',
            size: 's',
            onclick: () => {
              if (tts.isSpeaking()) {
                tts.stop()
                return
              }
              tts.speak([{ text: activeSentence.text, index: -1 }], 0, true)
            }
          })
        : null

      detailBody.append(
        el('p', { class: 'doc-detail-en', text: sentence.text }),
        el(
          'div',
          { class: 'doc-translate-box' },
          el('h4', { text: '译文' }),
          translateText,
          el('div', { class: 'doc-detail-actions' }, translateBtn, analyzeBtn)
        ),
        analysisText,
        mark.note
          ? el(
              'div',
              { class: 'doc-note-box' },
              el('h4', { text: '我的笔记' }),
              el('p', { text: mark.note })
            )
          : '',
        el(
          'div',
          { class: 'doc-detail-actions' },
          highlightBtn,
          noteBtn,
          speakBtn,
          button('复制当前句', {
            variant: 'quiet',
            size: 's',
            onclick: () => {
              if (current) void copyText(current.sentence.text)
            }
          })
        )
      )
    }

    function selectSentence(sentence: DocSentence, node: HTMLElement, open: boolean): void {
      current?.node.classList.remove('on')
      node.classList.add('on')
      current = { sentence, node }
      renderDetail(sentence)
      if (open) {
        side.classList.add('side-open')
      }
    }

    function jumpToSentence(targetView: number, sentence: DocSentence): void {
      if (viewMode === 'canvas') setViewMode('reading')
      const next = Math.max(0, Math.min(data.views.length - 1, targetView))
      if (next !== viewIndex) {
        viewIndex = next
        renderView()
      }
      const view = data.views[viewIndex]
      if (!view) return
      let index = -1
      let cursor = 0
      for (const paragraph of view.paragraphs) {
        let found = false
        for (const item of paragraph.sentences) {
          if (item.n === sentence.n) {
            index = cursor
            found = true
            break
          }
          cursor += 1
        }
        if (found) break
      }
      const node = index >= 0 ? speakNodes[index] : undefined
      if (!node) {
        renderDetail(sentence)
        return
      }
      selectSentence(sentence, node, false)
      window.requestAnimationFrame(() => node.scrollIntoView({ block: 'center', behavior: 'smooth' }))
    }

    async function exportNotes(markdown: string, title: string): Promise<boolean> {
      const result = await importDoc(markdown, `${title}.md`, 'doc', { kind: 'markdown' })
      if (result.error) {
        showToast(result.error)
        return false
      }
      if (!result.doc) {
        showToast('导出失败，请重试')
        return false
      }
      try {
        sessionStorage.setItem('kynext_md_open_v1', result.doc.id)
      } catch {
        /* 忽略 */
      }
      showToast('批注本已导出到 KY 查看器')
      return true
    }

    function syncToolbar(): void {
      const view = data.views[viewIndex]
      if (!view) return
      const totalUnits = data.kind === 'pdf' ? data.parsedPages : data.chapters
      let text = `第 ${view.page} / ${totalUnits || 1} ${unit}`
      if (view.chunkCount > 1) text += ` · ${view.chunk + 1}/${view.chunkCount}`
      position.textContent = text
      const atStart = viewIndex <= 0
      const atEnd = viewIndex >= data.views.length - 1
      prevBtn.disabled = atStart
      nextBtn.disabled = atEnd
      bottomPrev.disabled = atStart
      bottomNext.disabled = atEnd
      bottomPos.textContent = `第 ${view.page} / ${totalUnits || 1} ${unit}`
      readProgressFill.style.width = `${Math.round(((viewIndex + 1) / data.views.length) * 100)}%`
    }

    function currentViewTtsItems(): TTSQueueItem[] {
      const view = data.views[viewIndex]
      if (!view) return []
      const items: TTSQueueItem[] = []
      let index = 0
      for (const paragraph of view.paragraphs) {
        for (const sentence of paragraph.sentences) {
          items.push({ text: sentence.text, index: index++ })
        }
      }
      return items
    }

    function toggleReadPage(): void {
      if (!tts.supported) return
      if (tts.isSpeaking()) {
        tts.stop()
        return
      }
      const items = currentViewTtsItems()
      if (!items.length) return
      tts.speak(items, 0, !ttsSettings.continuous)
    }

    function renderView(): void {
      const view = data.views[viewIndex]
      if (!view) return
      if (tts.isSpeaking()) tts.stop()
      clearSpeaking()
      kicker.textContent = view.kicker
      title.textContent = view.title
      paperBody.replaceChildren()
      if (current) current.node.classList.remove('on')
      current = null
      speakNodes = []

      let first: { sentence: DocSentence; node: HTMLElement } | null = null
      for (const paragraph of view.paragraphs) {
        const node = el('p', { class: 'doc-para' })
        for (const sentence of paragraph.sentences) {
          const sentNode = el('button', { class: 'doc-sent', type: 'button', text: sentence.text })
          const savedMark = marks[sentence.n]
          if (savedMark?.hl) sentNode.classList.add('hl')
          if (savedMark?.note) sentNode.classList.add('has-note')
          sentNode.addEventListener('click', () => selectSentence(sentence, sentNode, true))
          speakNodes.push(sentNode)
          if (!first) first = { sentence, node: sentNode }
          node.append(sentNode, ' ')
        }
        paperBody.append(node)
      }

      if (first) selectSentence(first.sentence, first.node, false)
      else renderDetail(null)
      if (isNarrow()) {
        side.classList.remove('side-open')
      }
      syncToolbar()
      /* 翻页后回到页首，避免从上一页底部继续停在下一页末尾 */
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      /* 每次翻页/打开都记住当前文档与页码（最多保留 5 篇，超过移除最久未读的）；
         渐进解析的首屏是临时文档，不写书架，避免和完整解析结果重复。 */
      if (!progressiveDoc) void saveReading(data, viewIndex)
    }

    function go(delta: number): void {
      if (viewMode === 'canvas' && pdfView) {
        pdfView.goToPage(canvasPage + delta)
        return
      }
      const next = viewIndex + delta
      if (next < 0 || next >= data.views.length) return
      viewIndex = next
      renderView()
    }

    function goTo(index: number): void {
      if (viewMode === 'canvas' && pdfView) {
        const target = data.views[Math.max(0, Math.min(data.views.length - 1, index))]
        if (target) pdfView.goToPage(target.page)
        return
      }
      const next = Math.max(0, Math.min(data.views.length - 1, index))
      if (next === viewIndex) return
      viewIndex = next
      renderView()
    }

    renderView()

    /* 键盘翻页：左右方向键上一页/下一章（同 epub.js / pdf.js 阅读器习惯），输入控件内不抢键 */
    const keys = new AbortController()
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
        const target = event.target as HTMLElement | null
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          go(-1)
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          go(1)
        }
      },
      { signal: keys.signal }
    )
    refreshReadingShell = () => {
      syncQuoteDoc()
      updateStats()
      syncToolbar()
    }
    openCanvas = () => setViewMode('canvas')
    disposeReading = () => {
      keys.abort()
      offFocus()
      leaveFocusMode()
    }
  }

  async function activateSaved(saved: SavedReading, guard?: () => boolean): Promise<boolean> {
    if (disposed || (guard && !guard())) return false
    const [savedMarks, savedAi, savedFile] = await Promise.all([
      loadDocMarks(saved.book),
      loadDocAiCache(saved.book),
      saved.book.kind === 'pdf' ? loadDocFile(saved.book) : Promise.resolve(null)
    ])
    if (disposed || (guard && !guard())) return false
    marks = savedMarks
    aiCache = savedAi
    pdfSource = savedFile
    book = saved.book
    viewIndex = Math.max(0, Math.min(saved.book.views.length - 1, saved.viewIndex))
    saveMeta(saved.book)
    updateStats()
    showReading(saved.book)
    if (saved.book.scanOnly) openCanvas?.()
    return true
  }

  function openShelfPanel(): void {
    openDocShelfPanel({
      currentId: () => (book ? docKeyOf(book) : ''),
      onOpen: (saved) => {
        void activateSaved(saved)
      },
      onCurrentDeleted: () => {
        showEmpty()
        showToast('已删除当前文档')
      },
      onPickFile: () => fileInput.click()
    })
  }

  /* ── 打开与解析 ─────────────────────────────────── */

  let openingFile = false
  const fileQueue: Array<{ file: File; resolve: (ok: boolean) => void }> = []

  function enqueueOpen(file: File): Promise<boolean> {
    return new Promise((resolve) => {
      fileQueue.push({ file, resolve })
      if (openingFile) return
      openingFile = true
      void (async () => {
        try {
          while (fileQueue.length) {
            const entry = fileQueue.shift()!
            let ok = false
            try {
              ok = await openFile(entry.file)
            } finally {
              entry.resolve(ok)
            }
          }
        } finally {
          openingFile = false
        }
      })()
    })
  }

  function cancelParse(): void {
    if (!parseContext) return
    parseContext.cancelled = true
    parseContext.cleanup()
    parseContext = null
    progressEl = null
    progressFill = null
  }

  async function openFile(file: File): Promise<boolean> {
    const kind = detectKind(file)
    if (!kind) {
      showToast('只支持 PDF 或 EPUB 文件')
      return false
    }
    let token: ParseContext | null = null
    try {
      cancelParse()
      token = createParseContext()
      parseContext = token
      showLoading(file.name, kind)
      const bytes = kind === 'pdf' ? new Uint8Array(await file.arrayBuffer()) : null
      if (disposed || token.cancelled) return false
      pdfSource = bytes
      const guardToken = token

      const result =
        kind === 'pdf'
          ? await parsePdfFile(file, token, (done, total) => reportProgress(done, total, kind), (firstBook) => {
              if (disposed || guardToken.cancelled) return
              book = firstBook
              viewIndex = 0
              progressiveDoc = true
              saveMeta(firstBook)
              updateStats()
              showReading(firstBook)
              showToast('已显示前几页，正在后台继续解析…')
            })
          : await parseEpubFile(file, token, (done, total) => reportProgress(done, total, kind))

      if (disposed || token.cancelled) return false
      if (!result.sentenceCount && kind === 'pdf' && bytes) {
        const scanBook: DocBook = {
          kind: 'pdf',
          name: file.name,
          pages: result.pages || result.parsedPages,
          parsedPages: result.parsedPages,
          chapters: 0,
          sentenceCount: 0,
          truncatedPages: false,
          truncatedSentences: false,
          views: [],
          toc: [],
          scanOnly: true
        }
        marks = {}
        aiCache = { translate: {}, analysis: {} }
        pdfSource = bytes
        void saveDocFile(scanBook, bytes)
        book = scanBook
        viewIndex = 0
        saveMeta(scanBook)
        updateStats()
        showReading(scanBook)
        openCanvas?.()
        void saveReading(scanBook, 0)
        showToast('未检测到文本层，已打开原版面模式（支持手写）')
        return true
      }
      if (!result.sentenceCount) {
        showError(file.name, '没有从这份文档里提取到文字，可能是扫描版或加密文件。')
        return false
      }
      const [savedMarks, savedAi] = await Promise.all([loadDocMarks(result), loadDocAiCache(result)])
      if (disposed || token.cancelled) return false
      marks = savedMarks
      aiCache = savedAi
      pdfSource = bytes
      if (bytes) void saveDocFile(result, bytes)

      if (progressiveDoc && book && book.name === result.name && book.kind === result.kind) {
        /* 渐进解析完成：只替换底层数据，保留当前视图、页码与选中状态 */
        const currentPage = viewMode === 'canvas' && pdfView ? pdfView.currentPage() : book.views[viewIndex]?.page ?? 1
        applyFullBook(book, result)
        progressiveDoc = false
        const index = book.views.findIndex((item) => item.page === currentPage)
        if (index >= 0) viewIndex = index
        refreshReadingShell?.()
        void saveReading(book, viewIndex)
        showToast('后台解析完成，全文已就绪')
        return true
      }

      progressiveDoc = false
      book = result
      viewIndex = 0
      saveMeta(result)
      updateStats()
      showReading(result)
      return true
    } catch (error) {
      if (disposed || token?.cancelled || error instanceof ParseCancelled) return false
      showError(file.name, readableError(error, kind))
      return false
    } finally {
      if (token && parseContext === token) parseContext = null
      progressEl = null
      progressFill = null
    }
  }

  showEmpty()

  /* 恢复最近一次打开的文档与页码：等 mount 结束再异步读 IndexedDB，不阻塞首屏。
     若用户已经在读/解析新文件则放弃恢复，避免覆盖。 */
  void loadLastReading().then(async (saved) => {
    if (!saved) return
    const applied = await activateSaved(saved, () => !book && !parseContext && !openingFile)
    if (applied) showToast(`已恢复上次阅读：${saved.book.name}`)
  })

  // 供 VC-assistant 收件箱把 PDF/EPUB 直接送进文档精读（注册表暂存未挂载时先到的文件）
  registerDocFileOpener((file: File) => {
    if (disposed) return Promise.resolve(false)
    return enqueueOpen(file)
  })

  return () => {
    disposed = true
    disposeReading?.()
    disposeReading = null
    closePdfCanvas()
    readBtnRef = null
    clearSpeaking()
    tts.destroy()
    registerDocFileOpener(null)
    setQuoteDoc(null)
    for (const entry of fileQueue.splice(0)) entry.resolve(false)
    cancelParse()
    closePanel()
    current = null
    progressEl = null
  }
}
