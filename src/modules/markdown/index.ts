import './style.css'
import type { ModuleMount } from '../../core/module'
import { clear, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import { deleteDoc, importDoc, loadDocBody, loadDocIndex, renameDoc, snippet } from './store'
import type { MdDoc, MdKind } from './store'
import { renderMarkdown } from './render'
import { setQuoteDoc } from '../../core/quoteDoc'
import { leaveFocusMode, onFocusChange, toggleFocusMode } from '../../core/focus'
import { createHandwrite, deleteNotes, type Handwrite } from './handwrite'
import { createZoom } from './zoom'
import { typesetMath } from './math'
import { openMarkdownSearchPanel } from './search'

/** 平板壳层注入的交互 HTML 独立源桥（18345）。浏览器预览时不存在。 */
type HtmlBridge = {
  publishHtml?: (id: string, content: string) => string
  docUrl?: (id: string) => string
  docOrigin?: () => string
}

const OPEN_KEY = 'kynext_md_open_v1'
const POS_KEY = 'kynext_md_pos_v1'

type MdFilter = 'all' | 'markdown' | 'html' | 'vc'
const MD_FILTERS: Array<{ key: MdFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'markdown', label: 'Markdown' },
  { key: 'html', label: '交互 HTML' },
  { key: 'vc', label: 'VC 会话' }
]

function loadPositions(): Record<string, number> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(POS_KEY) || '{}')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const out: Record<string, number> = {}
    for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) out[id] = Math.min(1, value)
    }
    return out
  } catch {
    return {}
  }
}

function savePosition(id: string, ratio: number): void {
  try {
    const map = loadPositions()
    map[id] = Math.round(Math.min(1, Math.max(0, ratio)) * 10_000) / 10_000
    localStorage.setItem(POS_KEY, JSON.stringify(map))
  } catch {
    /* 存储不可用时只影响阅读位置记忆 */
  }
}

function forgetPosition(id: string): void {
  try {
    const map = loadPositions()
    if (!(id in map)) return
    delete map[id]
    localStorage.setItem(POS_KEY, JSON.stringify(map))
  } catch {
    /* 忽略 */
  }
}

const SAMPLE = `# Markdown 阅读示例

这是一篇由 AI 生成、用 KY 学习台查看的示例文档。支持标题、列表、表格、代码块、引用与链接。

## 为什么用 Markdown

- 纯文本，容易生成与备份
- 结构清晰，适合笔记、题解、复盘
- 跨工具通用，GitHub / Obsidian / 飞书都能读

## 常用写法

### 列表与任务

1. 先读一遍原文
2. 标出不认识的词
3. 写一句自己的总结

- [x] 建立索引
- [ ] 整理旧备份
- [ ] 接入 AI 引用

### 表格

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| 阅读 | 可用 | 逐句精读 |
| 词库 | 可用 | SRS 复习 |
| Markdown | 新增 | 本页 |

### 代码

\`\`\`ts
function greet(name: string) {
  return \`Hello, \${name}\`
}
\`\`\`

> 引用：把一段文本发给 AI，比整篇丢过去更容易得到准确回答。

更多内容见 [Markdown 规范](https://commonmark.org/)。
`

function copyWithToast(text: string, success: string, onCopied?: () => void): void {
  void navigator.clipboard?.writeText(text).then(
    () => {
      onCopied?.()
      showToast(success)
    },
    () => showToast('复制失败')
  )
}

function stamp(ts: number): string {
  const date = new Date(ts)
  const pad = (value: number): string => (value < 10 ? `0${value}` : String(value))
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`
}

function docOrigin(doc: MdDoc): string {
  if (doc.vcConversationId) return doc.vcSessionTitle ? `VC 会话 · ${doc.vcSessionTitle}` : 'VC 会话文档'
  return doc.source === 'share' ? '来自其它应用' : '本机导入'
}

/** 按文件名判断类型：.html / .htm 走隔离 iframe，其余按 Markdown 渲染。 */
function kindOfName(name: string): MdKind {
  return /\.(html?|htm)$/i.test(name) ? 'html' : 'markdown'
}

/** 浏览器预览没有 18345 独立源时，用内存版 Storage 垫住页面脚本，避免 SecurityError 直接白屏。 */
function withStorageShim(html: string): string {
  const shim =
    '<script>(function(){function make(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},' +
    'setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},' +
    'key:function(i){return Object.keys(d)[i]===undefined?null:Object.keys(d)[i]},' +
    'get length(){return Object.keys(d).length}}}try{Object.defineProperty(window,"localStorage",{configurable:true,value:make()})}catch(e){}' +
    'try{Object.defineProperty(window,"sessionStorage",{configurable:true,value:make()})}catch(e){}' +
    'try{Object.defineProperty(window,"indexedDB",{configurable:true,value:undefined})}catch(e){}})()</script>'
  const head = html.toLowerCase().indexOf('<head')
  if (head >= 0) {
    const end = html.indexOf('>', head)
    if (end > 0) return html.slice(0, end + 1) + shim + html.slice(end + 1)
  }
  const body = html.toLowerCase().indexOf('<body')
  if (body >= 0) {
    const end = html.indexOf('>', body)
    if (end > 0) return html.slice(0, end + 1) + shim + html.slice(end + 1)
  }
  return shim + html
}

function htmlBridge(): HtmlBridge | null {
  return (window as unknown as { KYNative?: HtmlBridge }).KYNative ?? null
}

/** doc.id → 18345 上的页面地址；跨页面切换复用，避免重复过桥写盘 */
const publishedUrls = new Map<string, string>()

/** 导入时就发布到 18345，打开时直接用地址，省掉一次大字符串过桥。 */
function warmHtml(id: string, text: string): void {
  if (publishedUrls.has(id)) return
  const bridge = htmlBridge()
  if (!bridge) return
  try {
    let url = bridge.docUrl ? bridge.docUrl(id) || '' : ''
    if (!url && bridge.publishHtml) url = bridge.publishHtml(id, text) || ''
    if (url) publishedUrls.set(id, url)
  } catch {
    /* 发布失败时打开阶段会再试 */
  }
}

export const mount: ModuleMount = (root, ctx) => {
  let docs: MdDoc[] = []
  let activeFullDoc: MdDoc | null = null
  let currentId = ''
  let listQuery = ''
  let listFilter: MdFilter = 'all'
  let unmounted = false
  let disposeInk: (() => void) | null = null
  let inkGeneration = 0
  let disposeZoom: (() => void) | null = null
  let disposeToc: (() => void) | null = null
  let disposeFocus: (() => void) | null = null
  let disposeHtml: (() => void) | null = null
  let disposePosition: (() => void) | null = null

  const pending = (() => {
    try {
      return sessionStorage.getItem(OPEN_KEY) || ''
    } catch {
      return ''
    }
  })()

  const view = el('div', { class: 'md-root' })
  root.append(view)
  view.append(
    el(
      'section',
      { class: 'md-page' },
      el('div', { class: 'md-empty glass-surface' }, el('strong', { text: '正在读取文档…' }))
    )
  )

  const fileInput = el('input', {
    type: 'file',
    accept: '.md,.markdown,.txt,.html,.htm,text/markdown,text/plain,text/html',
    class: 'hidden-input'
  })
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    fileInput.value = ''
    if (file) void importFile(file)
  })

  async function importFile(file: File): Promise<void> {
    let text = ''
    try {
      text = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }
    if (unmounted) return
    const result = await importDoc(text, file.name, 'file', { kind: kindOfName(file.name) })
    if (unmounted) return
    if (result.error) {
      showToast(result.error)
      return
    }
    if (result.doc?.kind === 'html') warmHtml(result.doc.id, result.doc.text)
    docs = await loadDocIndex()
    if (unmounted) return
    activeFullDoc = result.doc
    currentId = result.doc?.id ?? ''
    showToast(result.added ? '已导入文档' : '这篇文档已经在库里了')
    render()
  }

  async function importText(text: string, name: string, kind: MdKind = kindOfName(name)): Promise<void> {
    const result = await importDoc(text, name, 'share', { kind })
    if (unmounted) return
    if (result.error) {
      showToast(result.error)
      return
    }
    if (result.doc?.kind === 'html') warmHtml(result.doc.id, result.doc.text)
    docs = await loadDocIndex()
    if (unmounted) return
    activeFullDoc = result.doc
    currentId = result.doc?.id ?? ''
    showToast(result.added ? '已导入文档' : '这篇文档已经在库里了')
    render()
  }

  function render(): void {
    inkGeneration += 1
    /* 先记录旧文档的滚动比例：后续缩放/手写销毁可能改变布局高度 */
    disposePosition?.()
    disposePosition = null
    disposeInk?.()
    disposeInk = null
    disposeZoom?.()
    disposeZoom = null
    disposeToc?.()
    disposeToc = null
    disposeFocus?.()
    disposeFocus = null
    disposeHtml?.()
    disposeHtml = null
    leaveFocusMode()
    clear(view)
    /* 列表只读轻量索引；正文仅点开时按需加载并放在 activeFullDoc */
    const doc = currentId && activeFullDoc?.id === currentId ? activeFullDoc : null
    if (currentId && !doc) currentId = ''
    if (!doc) activeFullDoc = null
    if (doc && doc.kind === 'markdown') {
      setQuoteDoc({
        title: doc.title,
        text: doc.text,
        vcConversationId: doc.vcConversationId,
        vcSessionTitle: doc.vcSessionTitle
      })
    } else {
      /* 交互 HTML 在 iframe 里，选区在父页面拿不到，不参与引用 */
      setQuoteDoc(null)
    }
    view.append(doc ? renderReader(doc) : renderHome())
  }

  function header(subtitle: string): HTMLElement {
    return el(
      'header',
      { class: 'md-head' },
      button('‹ 首页', { variant: 'ghost', onclick: () => ctx.home() }),
      el(
        'div',
        { class: 'md-head-main' },
        el('h1', { class: 'md-title', text: 'KY 查看器' }),
        el('p', { class: 'md-sub', text: subtitle })
      ),
      el(
        'div',
        { class: 'md-actions' },
        button('导入文档', { variant: 'solid', onclick: () => fileInput.click() }),
        fileInput
      )
    )
  }

  function removeDocFromList(doc: MdDoc): void {
    deleteNotes(doc.id)
    forgetPosition(doc.id)
    void deleteDoc(doc.id).then(() => {
      if (unmounted) return
      docs = docs.filter((item) => item.id !== doc.id)
      if (activeFullDoc?.id === doc.id) activeFullDoc = null
      if (currentId === doc.id) currentId = ''
      showToast('已删除文档')
      render()
    })
  }

  function openRenamePanel(doc: MdDoc): void {
    let close: () => void = () => undefined
    const input = el('input', {
      class: 'md-rename-input',
      type: 'text',
      maxlength: 80,
      'aria-label': '文档新标题'
    })
    input.value = doc.title
    close = openPanel({
      title: '重命名文档',
      subtitle: doc.title,
      body: input,
      footer: [
        button('保存', {
          variant: 'primary',
          onclick: () => {
            const name = input.value.trim()
            if (!name) {
              showToast('标题不能为空')
              return
            }
            void renameDoc(doc.id, name).then(() => {
              if (unmounted) return
              doc.title = name
              if (activeFullDoc?.id === doc.id) activeFullDoc.title = name
              close()
              showToast('已重命名')
              render()
            })
          }
        }),
        button('取消', { variant: 'ghost', onclick: () => close() })
      ]
    })
    window.setTimeout(() => {
      input.focus()
      input.select()
    }, 30)
  }

  function openCardActions(doc: MdDoc): void {
    let close: () => void = () => undefined
    close = openPanel({
      title: doc.title,
      subtitle: doc.kind === 'html' ? 'HTML 交互页' : docOrigin(doc),
      body: el(
        'div',
        { class: 'md-card-actions' },
        button('重命名', {
          onclick: () => {
            close()
            openRenamePanel(doc)
          }
        }),
        button('删除', {
          variant: 'ghost',
          onclick: () => {
            close()
            confirmAction({
              title: '删除文档',
              subtitle: doc.title,
              message: '删除后不可恢复，确定继续？',
              onConfirm: () => removeDocFromList(doc)
            })
          }
        })
      ),
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function renderHome(): HTMLElement {
    const section = el('section', { class: 'md-page' }, header(`${docs.length} 篇 · 本机保存 · 支持从其它应用发送`))

    if (!docs.length) {
      section.append(
        el(
          'div',
          { class: 'md-empty glass-surface' },
          el('strong', { text: '还没有文档' }),
          el('p', {
            text: '支持 Markdown 与交互 HTML：可以导入 .md / .markdown / .txt / .html；其它应用里生成了文档，也可以直接「发送 / 打开方式」选 KY 学习台。'
          }),
          el(
            'div',
            { class: 'md-empty-actions' },
            button('导入文档', { variant: 'primary', onclick: () => fileInput.click() }),
            button('载入示例文档', { onclick: () => { void importText(SAMPLE, 'Markdown 阅读示例', 'markdown') } })
          )
        )
      )
      return section
    }

    const grid = el('div', { class: 'md-grid' })
    const empty = el('div', { class: 'md-list-empty' })
    const countEl = el('span', { class: 'md-list-count' })
    const search = el('input', {
      class: 'md-search',
      type: 'search',
      placeholder: '搜索标题或正文…',
      'aria-label': '搜索文档'
    })
    search.value = listQuery
    const filterBtns: Array<{ key: MdFilter; node: HTMLButtonElement }> = []

    const syncFilterButtons = (): void => {
      for (const { key, node } of filterBtns) {
        node.classList.toggle('on', key === listFilter)
        node.setAttribute('aria-pressed', String(key === listFilter))
      }
    }

    const clearFilters = (): void => {
      listQuery = ''
      listFilter = 'all'
      search.value = ''
      syncFilterButtons()
      renderGrid()
    }

    const renderGrid = (): void => {
      const q = listQuery.trim().toLowerCase()
      const filtered = docs.filter((doc) => {
        if (listFilter === 'markdown' && doc.kind !== 'markdown') return false
        if (listFilter === 'html' && doc.kind !== 'html') return false
        if (listFilter === 'vc' && !doc.vcConversationId) return false
        if (!q) return true
        const haystack = `${doc.title} ${doc.vcSessionTitle || ''} ${doc.snippet || snippet(doc.text, doc.kind)}`.toLowerCase()
        return haystack.includes(q)
      })
      grid.replaceChildren()
      countEl.textContent = filtered.length === docs.length ? `${docs.length} 篇` : `显示 ${filtered.length} / ${docs.length} 篇`
      if (!filtered.length) {
        empty.replaceChildren(
          el('span', { text: '没有匹配的文档。' }),
          button('清空筛选', { variant: 'quiet', size: 's', onclick: clearFilters })
        )
        empty.hidden = false
        return
      }
      empty.hidden = true
      empty.replaceChildren()
      for (const doc of filtered) {
        const ratio = loadPositions()[doc.id]
        const progress = ratio && ratio > 0 ? ` · 已读 ${Math.round(ratio * 100)}%` : ''
        const openDoc = (): void => {
          void (async () => {
            const text = await loadDocBody(doc.id)
            if (unmounted) return
            if (text === null) {
              showToast('正文读取失败，请重试')
              return
            }
            activeFullDoc = { ...doc, text }
            currentId = doc.id
            render()
          })()
        }
        const card = el('div', {
          class: 'md-card glass-surface',
          role: 'button',
          tabindex: 0,
          'aria-label': `打开 ${doc.title}`,
          onclick: openDoc,
          onkeydown: (event) => {
            const key = (event as KeyboardEvent).key
            if (event.target !== card) return
            if (key !== 'Enter' && key !== ' ') return
            event.preventDefault()
            openDoc()
          }
        })
        card.append(
          el(
            'div',
            { class: 'md-card-top' },
            el('span', { text: doc.kind === 'html' ? 'HTML 交互页' : docOrigin(doc) }),
            el('span', { text: `${doc.length ?? doc.text.length} 字${progress}` })
          ),
          el('div', { class: 'md-card-title', text: doc.title }),
          el('p', { class: 'md-card-snippet', text: doc.snippet || snippet(doc.text, doc.kind) || '（空文档）' }),
          el('div', { class: 'md-card-foot' }, el('span', { text: stamp(doc.updatedAt) }), el('span', { class: 'md-cta', text: '查看 ›' })),
          button('⋯', {
            variant: 'quiet',
            size: 's',
            className: 'md-card-menu',
            title: '更多操作',
            onclick: (event) => {
              event.stopPropagation()
              openCardActions(doc)
            }
          })
        )
        grid.append(card)
      }
    }

    search.addEventListener('input', () => {
      listQuery = search.value
      renderGrid()
    })
    for (const def of MD_FILTERS) {
      const node = button(def.label, {
        variant: 'quiet',
        size: 's',
        className: 'md-filter',
        onclick: () => {
          listFilter = def.key
          syncFilterButtons()
          renderGrid()
        }
      })
      filterBtns.push({ key: def.key, node })
    }
    syncFilterButtons()
    renderGrid()

    section.append(
      el(
        'div',
        { class: 'md-list-tools' },
        search,
        el('div', { class: 'md-filters' }, ...filterBtns.map((item) => item.node)),
        countEl
      ),
      grid,
      empty
    )
    section.append(
      el(
        'div',
        { class: 'md-note' },
        '提示：Markdown 里选中文本即可引用到 AI；交互 HTML 在独立源中运行，可正常使用自己的存储，但读不到 KY 的数据。'
      )
    )
    return section
  }

  function renderReader(doc: MdDoc): HTMLElement {
    const section = el('section', { class: 'md-page' })
    const isHtml = doc.kind === 'html'
    const isNarrow = (): boolean => window.matchMedia('(max-width: 980px)').matches
    let reloadHtml: (() => void) | null = null
    let toggleFull: (() => void) | null = null
    const headerActions = el('span', { class: 'md-reader-actions' })
    let focusBtn: HTMLButtonElement | null = null
    if (!isHtml) {
      focusBtn = button('专注', {
        variant: 'quiet',
        size: 's',
        className: 'focus-toggle',
        onclick: () => toggleFocusMode()
      })
      disposeFocus = onFocusChange((on) => {
        if (!focusBtn) return
        focusBtn.textContent = on ? '退出专注' : '专注'
        focusBtn.setAttribute('aria-pressed', String(on))
      })
    }

    section.append(
      el(
        'header',
        { class: 'md-reader-head' },
        button('‹ 文档列表', {
          variant: 'ghost',
          onclick: () => {
            currentId = ''
            render()
          }
        }),
        el(
          'div',
          { class: 'md-reader-titlewrap' },
          el('span', { class: 'md-reader-title', text: doc.title, title: doc.title }),
          el('span', {
            class: 'md-reader-meta',
            text: `${isHtml ? 'HTML · ' : ''}${doc.text.length} 字 · ${stamp(doc.updatedAt)}`
          })
        ),
        el('span', { class: 'md-reader-sp' }),
        headerActions,
        focusBtn,
        button('复制全文', {
          size: 's',
          onclick: () => copyWithToast(doc.text, '已复制全文')
        }),
        button('删除', {
          size: 's',
          variant: 'ghost',
          onclick: () => {
            confirmAction({
              title: '删除文档',
              subtitle: doc.title,
              message: '删除后不可恢复，确定继续？',
              onConfirm: () => {
                deleteNotes(doc.id)
                /* 先落盘再删除位置记录，避免 render() 的清理把刚删掉的文档位置写回来 */
                disposePosition?.()
                disposePosition = null
                forgetPosition(doc.id)
                void deleteDoc(doc.id).then(() => {
                  if (unmounted) return
                  docs = docs.filter((item) => item.id !== doc.id)
                  if (activeFullDoc?.id === doc.id) activeFullDoc = null
                  currentId = ''
                  showToast('已删除文档')
                  render()
                })
              }
            })
          }
        })
      )
    )

    if (isHtml) {
      const bridge = htmlBridge()
      let src = publishedUrls.get(doc.id) || ''
      if (!src && bridge?.docUrl) {
        try {
          src = bridge.docUrl(doc.id) || ''
        } catch {
          src = ''
        }
      }
      if (!src && bridge?.publishHtml) {
        try {
          src = bridge.publishHtml(doc.id, doc.text) || ''
        } catch {
          src = ''
        }
        if (src) publishedUrls.set(doc.id, src)
      }

      const frame = el('iframe', {
        class: 'md-html-frame',
        title: doc.title,
        /*
         * 有独立源（18345）时才给 allow-same-origin：页面能正常用 localStorage / indexedDB，
         * 但 18345 与 KY 的 18344 跨源，仍读不到父页面数据。
         * 浏览器预览退回无 same-origin 的沙盒，并注入内存版 Storage。
         */
        sandbox: src
          ? 'allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-presentation'
          : 'allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-presentation',
        referrerpolicy: 'no-referrer'
      })
      if (!src) frame.srcdoc = withStorageShim(doc.text)

      const skeleton = el('div', { class: 'md-html-loading', text: '正在加载页面…' })
      const wrap = el('div', { class: 'md-html-wrap', 'data-width': 'full' }, skeleton)
      let loadTimer = 0
      const hideLoading = (): void => {
        window.clearTimeout(loadTimer)
        skeleton.hidden = true
      }
      const showLoading = (text: string): void => {
        skeleton.textContent = text
        skeleton.hidden = false
        window.clearTimeout(loadTimer)
        loadTimer = window.setTimeout(() => {
          hideLoading()
          showToast('页面加载较慢，可点刷新重试')
        }, 15_000)
      }
      frame.addEventListener('load', hideLoading)
      showLoading('正在加载页面…')
      /* 先让外壳画出来，再把页面交给 iframe，避免大文档把首屏一起拖住 */
      const mountTimer = window.setTimeout(() => {
        wrap.append(frame)
        if (src) frame.src = src
      }, 0)
      reloadHtml = () => {
        showLoading('正在刷新页面…')
        if (src) {
          frame.src = `${src}?t=${Date.now()}`
        } else {
          frame.srcdoc = withStorageShim(doc.text)
        }
      }

      const widths = ['full', 'comfort', 'phone'] as const
      const widthLabels = { full: '铺满', comfort: '舒适', phone: '手机' } as const
      let widthIndex = 0
      const widthBtn = button('宽度：铺满', {
        variant: 'quiet',
        size: 's',
        className: 'md-html-width-btn',
        title: '切换页面宽度：铺满 / 舒适 / 手机',
        onclick: () => {
          widthIndex = (widthIndex + 1) % widths.length
          const next = widths[widthIndex]
          wrap.dataset.width = next
          widthBtn.textContent = `宽度：${widthLabels[next]}`
        }
      })

      const openInfo = (): void => {
        let close: () => void = () => undefined
        close = openPanel({
          title: '页面信息',
          subtitle: doc.title,
          body: el(
            'div',
            { class: 'md-info-panel' },
            el('p', { class: 'md-info-row', text: `来源：${docOrigin(doc)}` }),
            el('p', { class: 'md-info-row', text: `导入：${stamp(doc.addedAt)}` }),
            el('p', {
              class: 'md-info-row',
              text: src
                ? '运行环境：独立源 127.0.0.1:18345，可使用自己的存储与脚本，仍读不到 KY 的本地数据。'
                : '运行环境：浏览器预览或服务未就绪，页面在沙盒中运行，存储用内存模拟，刷新即重置。'
            })
          ),
          footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
        })
      }

      const immersiveBtn = button('沉浸全屏', {
        variant: 'quiet',
        size: 's',
        className: 'md-full-btn',
        onclick: () => toggleFull?.()
      })
      headerActions.append(
        button('ⓘ', {
          variant: 'quiet',
          size: 's',
          className: 'md-info-btn',
          title: '页面信息',
          onclick: openInfo
        }),
        widthBtn,
        button('刷新', {
          size: 's',
          variant: 'quiet',
          onclick: () => reloadHtml?.()
        }),
        immersiveBtn
      )

      let full = false
      toggleFull = () => {
        full = !full
        section.classList.toggle('md-html-full', full)
        immersiveBtn.textContent = full ? '退出全屏' : '沉浸全屏'
        immersiveBtn.setAttribute('aria-pressed', String(full))
      }

      const floatBar = el(
        'div',
        { class: 'md-html-float' },
        button('退出全屏', { size: 's', variant: 'solid', onclick: () => toggleFull?.() }),
        button('刷新', { size: 's', variant: 'quiet', onclick: () => reloadHtml?.() })
      )

      const htmlKeys = new AbortController()
      document.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'Escape' || !full) return
          if (document.querySelector('.overlay')) return
          event.preventDefault()
          toggleFull?.()
        },
        { signal: htmlKeys.signal }
      )
      disposeHtml = () => {
        htmlKeys.abort()
        window.clearTimeout(loadTimer)
        window.clearTimeout(mountTimer)
      }

      section.append(el('div', { class: 'md-layout md-layout-html' }, wrap), floatBar)
      return section
    }

    const paper = el('article', { class: 'md-paper' })
    paper.innerHTML = renderMarkdown(doc.text)
    /* 代码块复制：按钮统一走 ui.ts 的 button()，代码文本取自渲染后的 code 节点 */
    paper.querySelectorAll<HTMLElement>('.md-code').forEach((block) => {
      const code = block.querySelector('code')?.textContent ?? ''
      const copyBtn = button('复制', {
        variant: 'quiet',
        size: 's',
        className: 'md-code-copy',
        title: '复制代码',
        onclick: () =>
          copyWithToast(code, '已复制代码', () => {
            copyBtn.textContent = '已复制'
            window.setTimeout(() => {
              if (copyBtn.isConnected) copyBtn.textContent = '复制'
            }, 1400)
          })
      })
      copyBtn.setAttribute('aria-label', '复制代码')
      block.append(copyBtn)
    })
    headerActions.append(
      button('搜索', {
        variant: 'quiet',
        size: 's',
        className: 'md-search-btn',
        title: '搜索全文',
        onclick: () => openMarkdownSearchPanel(paper, doc.title)
      })
    )
    /* 目录与渲染结果用同一份标题节点，避免两套解析规则在引用块标题/空标题等边界上错位 */
    const headings = Array.from(paper.querySelectorAll<HTMLElement>('h2, h3')).filter(
      (node) => !node.closest('blockquote')
    )
    headings.forEach((node, index) => {
      node.id = `md-h-${index}`
    })

    let layout: HTMLElement | null = null
    let tocBtn: HTMLButtonElement | null = null
    const setSideCollapsed = (next: boolean): void => {
      layout?.classList.toggle('md-side-collapsed', next)
      tocBtn?.setAttribute('aria-pressed', String(next))
    }
    const openTocPanel = (): void => {
      let close: () => void = () => undefined
      const list = el('div', { class: 'md-toc-panel' })
      headings.forEach((heading, index) => {
        list.append(
          button((heading.textContent || '').replace(/\s+/g, ' ').trim() || '未命名标题', {
            variant: 'quiet',
            size: 's',
            className: `md-toc lv${heading.tagName === 'H3' ? 3 : 2}${index === activeToc ? ' on' : ''}`,
            onclick: () => {
              close()
              setTocActive(index)
              tocLockUntil = Date.now() + 800
              heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          })
        )
      })
      close = openPanel({
        title: '目录',
        subtitle: doc.title,
        body: list,
        footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
      })
    }

    /* 手写笔记：只挂 Markdown 文档；交互 HTML 在跨源 iframe 里不适用。
       入口只有右下角悬浮按钮（长文档滚到底也能直接开，不必回页顶），手写时隐藏、工具条自带「完成」。
       存储走 IndexedDB（异步），挂载完成后才装配按钮与工具条；generation 防止页面切换后过期实例回挂。 */
    let fabBtn: HTMLButtonElement | null = null
    let ink: Handwrite | null = null
    let zoomControls: HTMLElement | null = null
    const inkGen = ++inkGeneration
    const inkLabel = (): string => (ink?.count() ? `手写笔记·${ink.count()}` : '手写笔记')
    void createHandwrite(
      paper,
      doc.id,
      (count) => {
        if (fabBtn && ink && !ink.isActive()) fabBtn.textContent = count ? `手写笔记·${count}` : '手写笔记'
      },
      (on) => {
        if (fabBtn) {
          fabBtn.hidden = on
          if (!on) fabBtn.textContent = inkLabel()
        }
        if (zoomControls) zoomControls.hidden = on
      }
    )
      .then((h) => {
        if (inkGeneration !== inkGen) {
          h.dispose()
          return
        }
        ink = h
        disposeInk = h.dispose
        if (fabBtn) fabBtn.textContent = inkLabel()
        section.append(h.bar)
      })
      .catch(() => {
        /* 加载失败时悬浮按钮点击会提示，不留死按钮状态 */
      })
    fabBtn = button('手写笔记', {
      variant: 'solid',
      className: 'md-ink-fab',
      onclick: () => {
        if (!ink) {
          showToast('手写模块加载中…')
          return
        }
        ink.setActive(true)
        showToast('直接在正文上书写，落笔即保存在本机')
      }
    })
    section.append(fabBtn)

    const side = el('aside', { class: 'md-side glass-floating' })
    const tocButtons: HTMLButtonElement[] = []
    let activeToc = -1
    let tocLockUntil = 0

    function setTocActive(index: number): void {
      if (activeToc === index) return
      activeToc = index
      tocButtons.forEach((btn, i) => btn.classList.toggle('on', i === index))
      if (index >= 0) {
        tocButtons[index].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
      }
    }

    if (headings.length) {
      side.append(el('div', { class: 'md-side-label', text: '目录' }))
      headings.forEach((heading, index) => {
        const title = (heading.textContent || '').replace(/\s+/g, ' ').trim() || '未命名标题'
        const btn = button(title, {
          variant: 'quiet',
          size: 's',
          className: `md-toc lv${heading.tagName === 'H3' ? 3 : 2}`,
          onclick: () => {
            setTocActive(index)
            /* 平滑滚动期间先保持点击项高亮，避免经过中间标题时高亮来回跳 */
            tocLockUntil = Date.now() + 800
            heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        })
        tocButtons.push(btn)
        side.append(btn)
      })
    } else {
      side.append(el('div', { class: 'md-side-label', text: '文档信息' }))
      side.append(el('p', { class: 'md-side-meta', text: `来源：${docOrigin(doc)}` }))
      side.append(el('p', { class: 'md-side-meta', text: `导入：${stamp(doc.addedAt)}` }))
    }

    if (headings.length) {
      tocBtn = button('目录', {
        variant: 'quiet',
        size: 's',
        className: 'md-toc-btn',
        title: '目录',
        onclick: () => {
          if (isNarrow()) openTocPanel()
          else setSideCollapsed(!layout?.classList.contains('md-side-collapsed'))
        }
      })
      tocBtn.setAttribute('aria-pressed', 'false')
      headerActions.append(tocBtn)
    }

    /* 目录在正常文档流中（不 sticky）；滚动时高亮当前标题，并让目录自身跟随滚动。 */
    if (tocButtons.length && headings.length) {
      const ac = new AbortController()
      let raf = 0
      const syncActive = (): void => {
        raf = 0
        if (Date.now() < tocLockUntil) return
        /* 页面顶部不高亮；滚到底部时最后一节可能始终到不了阈值线，直接高亮最后一项 */
        if (window.scrollY < 1) {
          setTocActive(-1)
          return
        }
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
          setTocActive(tocButtons.length - 1)
          return
        }
        let active = -1
        for (let i = 0; i < headings.length; i += 1) {
          if (headings[i].getBoundingClientRect().top <= 132) active = i
          else break
        }
        setTocActive(active)
      }
      window.addEventListener(
        'scroll',
        () => {
          if (!raf) raf = window.requestAnimationFrame(syncActive)
        },
        { passive: true, signal: ac.signal }
      )
      /* 等模块挂载进文档后再计算标题位置（同步调用时 DOM 尚未接入，会误判为全部在视口顶部） */
      raf = window.requestAnimationFrame(syncActive)
      disposeToc = () => {
        ac.abort()
        if (raf) window.cancelAnimationFrame(raf)
      }
    } else {
      disposeToc = () => undefined
    }

    /* 页面缩放（zoom.ts）：纸面包进补偿盒，按档位 −/％/+、双指捏合、Ctrl+滚轮缩放，
       正文与手写笔迹同比例放大、不重排；手写进行时仍可按钮/滚轮缩放（坐标已按比例换算），
       仅笔写模式下手指负责滚动/双指缩放，不与笔抢指针。缩放比全局记忆，见 kynext_md_zoom_v1。
       横滚作用在纸面列 .md-zoom-scroll 上，目录列固定在网格右侧、不随缩放/横滚漂移。 */
    const zoomBox = el('div', { class: 'md-zoom-box' }, paper)
    const zoomScroll = el('div', { class: 'md-zoom-scroll' }, zoomBox)
    const layoutEl = el('div', { class: 'md-layout' }, zoomScroll, side)
    layout = layoutEl
    section.append(layoutEl)
    const zoomCtl = createZoom(paper, zoomBox, layoutEl, {
      scroller: zoomScroll,
      pinchEnabled: () => !ink?.isActive() || ink.isPenOnly()
    })
    disposeZoom = zoomCtl.dispose
    zoomControls = zoomCtl.controls
    section.append(zoomCtl.controls)

    /* 阅读位置记忆：按文档 id 记录滚动比例；有公式时等 MathJax 排版完再恢复，避免高度变化导致落点偏移 */
    const savedRatio = loadPositions()[doc.id]
    let posDisposed = false
    let posRestored = false
    let posSaveRaf = 0
    let posRestoreRaf = 0
    const posAc = new AbortController()
    const flushPosition = (): void => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      savePosition(doc.id, max > 0 ? window.scrollY / max : 0)
    }
    const applyRestore = (): void => {
      if (posDisposed || !paper.isConnected) return
      posRestored = true
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      window.scrollTo(0, savedRatio !== undefined && max > 0 ? Math.round(savedRatio * max) : 0)
    }
    const scheduleRestore = (): void => {
      if (posDisposed || !paper.isConnected) return
      posRestoreRaf = window.requestAnimationFrame(() => {
        /* 第二帧等 zoom.ts 的 ResizeObserver 同步完补偿盒高度后再落点，否则缩放态下位置会偏移 */
        posRestoreRaf = window.requestAnimationFrame(() => {
          posRestoreRaf = 0
          applyRestore()
        })
      })
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!posRestored || posDisposed || posSaveRaf) return
        posSaveRaf = window.requestAnimationFrame(() => {
          posSaveRaf = 0
          if (!posDisposed) flushPosition()
        })
      },
      { passive: true, signal: posAc.signal }
    )
    void typesetMath(paper).then(scheduleRestore, scheduleRestore)
    disposePosition = () => {
      if (posRestored && !posDisposed && paper.isConnected) flushPosition()
      posDisposed = true
      posAc.abort()
      if (posSaveRaf) window.cancelAnimationFrame(posSaveRaf)
      if (posRestoreRaf) window.cancelAnimationFrame(posRestoreRaf)
    }
    return section
  }

  const activatePending = async (): Promise<void> => {
    const item = pending ? docs.find((doc) => doc.id === pending) : null
    if (!item) return
    const text = await loadDocBody(item.id)
    if (unmounted || text === null) return
    activeFullDoc = { ...item, text }
    currentId = item.id
    try {
      sessionStorage.removeItem(OPEN_KEY)
    } catch {
      /* 忽略 */
    }
  }

  void loadDocIndex().then(
    async (list) => {
      if (unmounted) return
      docs = list
      await activatePending()
      if (unmounted) return
      render()
    },
    () => {
      if (unmounted) return
      docs = []
      activeFullDoc = null
      render()
    }
  )

  return () => {
    unmounted = true
    inkGeneration += 1
    disposePosition?.()
    disposePosition = null
    disposeInk?.()
    disposeInk = null
    disposeZoom?.()
    disposeZoom = null
    disposeToc?.()
    disposeToc = null
    disposeFocus?.()
    disposeFocus = null
    disposeHtml?.()
    disposeHtml = null
    leaveFocusMode()
    setQuoteDoc(null)
    clear(root)
  }
}
