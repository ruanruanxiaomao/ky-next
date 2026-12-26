import './styles/base.css'
import './styles/ui.css'
import './styles/reader.css'
import { clear, downloadJson, el, initNativeDownload, showToast } from './core/dom'
import { button, openPanel } from './core/ui'
import { initFocusMode } from './core/focus'
import { exportConnectorBundle } from './core/dataConnector'
import { initQuoteLayer } from './core/quote'
import { initVcInboxBridge, syncVcInbox } from './core/shareInbox'
import { mcpImportBundle, startVocabAutoSync } from './core/mcp'
import {
  exportArticles,
  importFromText,
  loadArticles,
  loadPrefs,
  markArticlesRemoved,
  mergeArticles,
  saveArticles,
  savePrefs
} from './core/store'
import type { ModuleContext } from './core/module'
import { navigate, onRouteChange, parseHash, startRouter } from './app/router'
import { renderHome } from './modules/home/home'
import { renderLibrary } from './modules/reader/library'
import { renderReader } from './modules/reader/reader'
import { sampleArticles } from './modules/reader/sample'
import { Article } from './modules/reader/model'
import { mount as mountVocab } from './modules/vocab'
import { mount as mountMath } from './modules/math'
import { mount as mountEssay } from './modules/essay'
import { mount as mountWrongbook } from './modules/wrongbook'
import { mount as mountDoc } from './modules/doc'
import { mount as mountMarkdown } from './modules/markdown'
import { mount as mountSchedule } from './modules/schedule'
import { openSearch } from './modules/search'

let articles: Article[] = loadArticles()
let disposeView: (() => void) | null = null
let currentRouteKey = ''
let restoreScrollRaf = 0
let viewAnim: Animation | null = null
const scrollByRoute = new Map<string, number>()
const MAX_REMEMBERED_ROUTES = 20

function rememberScroll(key: string, y: number): void {
  if (!key) return
  scrollByRoute.delete(key)
  scrollByRoute.set(key, Math.max(0, y))
  while (scrollByRoute.size > MAX_REMEMBERED_ROUTES) {
    const oldest = scrollByRoute.keys().next().value
    if (oldest === undefined) break
    scrollByRoute.delete(oldest)
  }
}

const view = el('main', { id: 'view', class: 'view' })
const app = document.getElementById('app')

if (!app) throw new Error('缺少 #app 容器')

const VC_IMPORT_PENDING_KEY = 'kynext_vc_import_pending_v1'
const VC_IMPORT_PENDING_MS = 120_000
type VcImportPending = { at: number; bytes: number }

function readVcImportPending(): VcImportPending | null {
  try {
    const raw = localStorage.getItem(VC_IMPORT_PENDING_KEY)
    if (!raw) return null
    const value = JSON.parse(raw) as { at?: unknown; bytes?: unknown }
    if (typeof value?.at !== 'number' || !Number.isFinite(value.at)) return null
    return { at: value.at, bytes: typeof value.bytes === 'number' ? value.bytes : 0 }
  } catch {
    return null
  }
}

let vcImportPending: VcImportPending | null = readVcImportPending()
let vcImportTimer = 0

function persistVcImportPending(): void {
  try {
    if (vcImportPending) localStorage.setItem(VC_IMPORT_PENDING_KEY, JSON.stringify(vcImportPending))
    else localStorage.removeItem(VC_IMPORT_PENDING_KEY)
  } catch {
    /* 存储不可用时仅保留本次会话状态 */
  }
}

const moduleCtx: ModuleContext = {
  navigate,
  home: () => navigate('')
}

/* ── 配色预设：1 暖纸铜红 / 3 雾蓝石灰 / 5 燕麦焦糖 ── */
const THEME_KEY = 'kynext_theme_v1'
const THEMES = [
  { id: 'copper', label: '暖纸铜红', dot: '#a8503f' },
  { id: 'mist', label: '雾蓝石灰', dot: '#3f6b8a' },
  { id: 'oat', label: '燕麦焦糖', dot: '#8a5c2e' },
  { id: 'eye', label: '护眼绿', dot: '#4f7a5a' }
]

function loadTheme(): string {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return THEMES.some((item) => item.id === saved) ? String(saved) : THEMES[0].id
  } catch {
    return THEMES[0].id
  }
}

function applyTheme(id: string): void {
  document.documentElement.dataset.theme = id
}

applyTheme(loadTheme())

const appearanceBtn = button('外观', {
  variant: 'ghost',
  size: 's',
  className: 'topbar-appearance',
  title: '切换纸感配色',
  onclick: () => openAppearancePanel()
})

function syncAppearanceButton(): void {
  const current = THEMES.find((theme) => theme.id === document.documentElement.dataset.theme) || THEMES[0]
  appearanceBtn.style.setProperty('--appearance-dot', current.dot)
  appearanceBtn.title = `外观：${current.label}`
  appearanceBtn.setAttribute('aria-label', `外观：${current.label}`)
}

function selectTheme(id: string): void {
  const theme = THEMES.find((item) => item.id === id)
  if (!theme) return
  applyTheme(theme.id)
  try {
    localStorage.setItem(THEME_KEY, theme.id)
  } catch {
    /* 无痕模式忽略 */
  }
  syncAppearanceButton()
}

function openAppearancePanel(): void {
  let close: () => void = () => undefined
  const grid = el('div', { class: 'appearance-grid' })
  for (const theme of THEMES) {
    const option = button(theme.label, {
      variant: 'quiet',
      size: 's',
      className: 'appearance-option',
      onclick: () => {
        selectTheme(theme.id)
        grid.querySelectorAll<HTMLButtonElement>('.appearance-option').forEach((item) => {
          const on = item.dataset.theme === theme.id
          item.classList.toggle('on', on)
          item.setAttribute('aria-pressed', String(on))
        })
      }
    })
    option.dataset.theme = theme.id
    option.style.setProperty('--swatch', theme.dot)
    const active = document.documentElement.dataset.theme === theme.id
    option.classList.toggle('on', active)
    option.setAttribute('aria-pressed', String(active))
    grid.append(option)
  }
  close = openPanel({
    title: '外观',
    subtitle: '选择纸感配色',
    body: grid,
    footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
  })
}
syncAppearanceButton()

const brand = el(
  'button',
  { class: 'brand', type: 'button', onclick: () => navigate('') },
  el('span', { class: 'brand-mark', text: 'KY' }),
  el('span', { class: 'brand-name', text: '学习台' })
)

const exportBtn = button('导出给 VC', {
  variant: 'ghost',
  size: 's',
  className: 'topbar-export',
  title: '导出给 VC',
  onclick: () => {
    if (vcImportPending && Date.now() - vcImportPending.at < VC_IMPORT_PENDING_MS) {
      openVcPendingPanel()
      return
    }
    if (!exportBtn.disabled) void sendConnectorBundle()
  }
})

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function openVcPendingPanel(): void {
  const pending = vcImportPending
  if (!pending) return
  let close: () => void = () => undefined
  const sentAt = new Date(pending.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  const body = el(
    'div',
    { class: 'vc-pending' },
    el('p', { text: `已于 ${sentAt} 发送给 VC-assistant，等待 VC 导入。` }),
    el('p', {
      text: `数据大小：${formatBytes(pending.bytes)}。切回 VC 前台后会自动导入；若长时间未导入，可重新发送。`
    })
  )
  close = openPanel({
    title: '待 VC 导入',
    subtitle: '跨 App 导入状态',
    body,
    footer: [
      button('重新发送', {
        variant: 'primary',
        onclick: () => {
          close()
          vcImportPending = null
          persistVcImportPending()
          syncExportPending()
          void sendConnectorBundle()
        }
      }),
      button('关闭', { variant: 'ghost', onclick: () => close() })
    ]
  })
}

function syncExportPending(): void {
  if (vcImportTimer) {
    window.clearTimeout(vcImportTimer)
    vcImportTimer = 0
  }
  const elapsed = vcImportPending ? Date.now() - vcImportPending.at : 0
  if (vcImportPending && elapsed >= VC_IMPORT_PENDING_MS) {
    vcImportPending = null
    persistVcImportPending()
  }
  exportBtn.classList.remove('pending')
  if (!vcImportPending) {
    exportBtn.textContent = '导出给 VC'
    exportBtn.title = '导出给 VC'
    exportBtn.disabled = false
    return
  }
  const sentAt = new Date(vcImportPending.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  exportBtn.textContent = '待 VC 导入'
  exportBtn.title = `已发送（${sentAt}），点击查看状态或重新发送`
  exportBtn.disabled = false
  exportBtn.classList.add('pending')
  vcImportTimer = window.setTimeout(() => {
    vcImportTimer = 0
    syncExportPending()
  }, VC_IMPORT_PENDING_MS - elapsed)
}

async function sendConnectorBundle(): Promise<void> {
  exportBtn.disabled = true
  exportBtn.textContent = '导出中…'
  exportBtn.title = '正在发送到 VC-assistant'
  try {
    const json = exportConnectorBundle()
    await mcpImportBundle(json)
    vcImportPending = { at: Date.now(), bytes: new Blob([json]).size }
    persistVcImportPending()
    syncExportPending()
    showToast('已发送到 VC-assistant，待 VC 导入（切回 VC 前台完成）')
  } catch (error) {
    syncExportPending()
    const message = error instanceof Error ? error.message : String(error)
    showToast(`发送到 VC 失败：${message}`)
  }
}

syncExportPending()

app.append(
  el(
    'header',
    { class: 'topbar' },
    el(
      'div',
      { class: 'topbar-inner' },
      brand,
      el(
        'div',
        { class: 'topbar-actions' },
        appearanceBtn,
        button('搜索', {
          variant: 'ghost',
          size: 's',
          onclick: () => openSearch({ articles, navigate })
        }),
        exportBtn
      )
    )
  ),
  el('div', { class: 'app-shell' }, view)
)

function persist(next: Article[]): void {
  articles = next
  if (!saveArticles(articles)) showToast('保存失败：本机存储已满')
}

async function handleImport(file: File): Promise<void> {
  const text = await file.text()
  const result = importFromText(articles, text)
  if (result.error) {
    showToast(result.error)
    return
  }
  persist(result.list)
  showToast(result.added ? `已导入 ${result.added} 篇文章` : '这些文章已经在库里了')
  render()
}

function render(): void {
  // 外部 MCP 收件箱落库直接写 localStorage，路由重绘前必须重读，否则 articles 缓存仍是旧数组。
  articles = loadArticles()
  const nextRouteKey = window.location.hash || '#/'
  const routeChanged = nextRouteKey !== currentRouteKey
  if (routeChanged && currentRouteKey) rememberScroll(currentRouteKey, window.scrollY)
  const scrollTarget = routeChanged ? scrollByRoute.get(nextRouteKey) ?? 0 : window.scrollY

  if (disposeView) {
    disposeView()
    disposeView = null
  }
  clear(view)
  const route = parseHash(window.location.hash)
  const prefs = loadPrefs()

  if (route.name === 'read') {
    const article = articles.find((a) => a.id === route.id)
    if (!article) {
      navigate('library')
      showToast('这篇文章不在库里')
      return
    }
    const start = prefs.lastArticleId === article.id ? prefs.lastSentence : 0
    disposeView = renderReader(view, article, articles, start, {
      back: () => navigate('library'),
      open: (id) => navigate(`read/${encodeURIComponent(id)}`)
    })
    document.title = `${article.headline} · KY 阅读`
  } else if (route.name === 'library') {
    renderLibrary(view, articles, prefs, {
      open: (id) => {
        savePrefs({ lastArticleId: id })
        navigate(`read/${encodeURIComponent(id)}`)
      },
      home: () => navigate(''),
      loadSample: () => {
        const sample = sampleArticles()
        const merged = mergeArticles(articles, sample)
        persist(merged.list)
        showToast(`已载入 ${merged.added} 篇示例文章`)
        render()
      },
      exportJson: () => {
        if (!articles.length) {
          showToast('文章库是空的')
          return
        }
        downloadJson(`kynext-articles-${new Date().toISOString().slice(0, 10)}.json`, exportArticles(articles))
        showToast('已导出文章库')
      },
      importFile: (file) => {
        void handleImport(file)
      },
      deleteArticles: (ids) => {
        if (!ids.length) return
        const removed = new Set(ids)
        const recorded = markArticlesRemoved(ids)
        persist(articles.filter((a) => !removed.has(a.id)))
        showToast(
          recorded
            ? `已删除 ${ids.length} 篇文章`
            : '已删除，但删除记录保存失败，重启后可能恢复，请清理存储空间'
        )
        render()
      }
    })
    document.title = '文章库 · KY 阅读'
  } else if (route.name === 'vocab') {
    disposeView = mountVocab(view, moduleCtx)
    document.title = '词库记忆 · KY'
  } else if (route.name === 'math') {
    disposeView = mountMath(view, moduleCtx)
    document.title = '数学 · KY'
  } else if (route.name === 'essay') {
    disposeView = mountEssay(view, moduleCtx)
    document.title = '作文 · KY'
  } else if (route.name === 'wrongbook') {
    disposeView = mountWrongbook(view, moduleCtx)
    document.title = '错题本 · KY'
  } else if (route.name === 'doc') {
    disposeView = mountDoc(view, moduleCtx)
    document.title = '文档精读 · KY'
  } else if (route.name === 'md') {
    disposeView = mountMarkdown(view, moduleCtx)
    document.title = 'KY 查看器 · KY'
  } else if (route.name === 'schedule') {
    disposeView = mountSchedule(view, moduleCtx)
    document.title = '课表 · KY'
  } else {
    renderHome(view, articles, prefs, {
      openLibrary: () => navigate('library'),
      openArticle: (id) => {
        savePrefs({ lastArticleId: id })
        navigate(`read/${encodeURIComponent(id)}`)
      },
      openVocab: () => navigate('vocab'),
      openMath: () => navigate('math'),
      openEssay: () => navigate('essay'),
      openWrongbook: () => navigate('wrongbook'),
      openDoc: () => navigate('doc'),
      openMarkdown: () => navigate('md'),
      openSchedule: () => navigate('schedule')
    })
    document.title = 'KY · 首页'
  }
  currentRouteKey = nextRouteKey
  if (restoreScrollRaf) window.cancelAnimationFrame(restoreScrollRaf)
  restoreScrollRaf = window.requestAnimationFrame(() => {
    restoreScrollRaf = 0
    window.scrollTo({ top: scrollTarget, behavior: 'auto' })
  })
  viewAnim?.cancel()
  viewAnim = null
  if (routeChanged && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    viewAnim = view.animate(
      [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 150, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
    )
  }
}

onRouteChange(render)
startRouter()
initQuoteLayer()
initFocusMode()
initNativeDownload()
void syncVcInbox()
initVcInboxBridge()
startVocabAutoSync()

document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'k') return
  const target = event.target as HTMLElement | null
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return
  }
  event.preventDefault()
  openSearch({ articles, navigate })
})
