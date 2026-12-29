/**
 * 收件箱与分享入口：
 * - MCP 收件箱（inbox_list/inbox_ack）+ GET /mcp SSE 实时唤醒，按条上报 imported/rejected 结构化回执；
 * - 信封 targetModule 优先，支持裸数组、单篇精读、单题及通用 JSON 兜底进 KY 查看器；
 * - openImmediately=false 静默落库并滑出「立即阅读」胶囊，不强行抢用户当前做题/背词页面。
 */
import { el, showToast } from './dom'
import { button } from './ui'
import { djb2 } from './hash'
import { openDocFile } from './openers'
import { connectVcEventStream, mcpInboxAck, mcpInboxList, type KyInboxReceipt } from './mcp'
import { vcAuthHeaders } from './connector'
import { IMPORT_SPECS } from './dataConnector'
import {
  importFromText as importArticles,
  loadArticles,
  readJson,
  saveArticles,
  savePrefs,
  writeJson,
} from './store'
import { articleKey, extractArticles, normalizeArticle } from '../modules/reader/model'
import {
  importFromText as importWrongbook,
  loadStore as loadWrongbook,
  saveStore as saveWrongbook,
} from '../modules/wrongbook/store'
import { importFromText as importMath, loadBank, saveBank } from '../modules/math/store'
import { importFromText as importEssays, loadEssays, saveEssays } from '../modules/essay/store'
import {
  importFromText as importSchedule,
  loadSchedule,
  saveSchedule,
} from '../modules/schedule/store'
import { loadVocabData, mergeImport, parseImport, saveVocabData } from '../modules/vocab/model'
import { importDoc } from '../modules/markdown/store'
import type { MdKind } from '../modules/markdown/store'

type ShareDetail = { json: string; title: string }
type MdShareDetail = {
  name: string
  text: string
  kind?: string
  conversationId?: string
  sessionTitle?: string
}

type EnvelopeMeta = {
  targetModule?: string
  openImmediately: boolean
  conversationId: string
  sessionTitle: string
}

type IngestOutcome = {
  ok: boolean
  summary: string
  targetHash?: string
  targetModule: string
  itemId?: string
  batchSource?: string
  headline?: string
  error?: string
}

const SIX_MODULES = new Set(['reader', 'math', 'wrongbook', 'essay', 'vocab', 'schedule'])
const INBOX_HANDLED_KEY = 'kynext_vc_inbox_handled_v1'
const MAX_HANDLED_INBOX = 200
const VC_FILE_EXPIRED_MSG = '文件链接已过期或不存在，请在 VC 重新发送'
const VC_FILE_INVALID_MSG = 'VC 文件链接无效（仅允许 VC 本机回环文件链接），请在 VC 重新发送'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function inboxFingerprint(raw: Record<string, unknown>): string {
  const ts = typeof raw.ts === 'number' || typeof raw.ts === 'string' ? String(raw.ts) : ''
  const content = typeof raw.content === 'string' ? raw.content : ''
  return `${ts}|${djb2(content)}`
}

function loadHandledInbox(): Set<string> {
  const raw = readJson(INBOX_HANDLED_KEY)
  return new Set(
    Array.isArray(raw)
      ? raw.filter((item): item is string => typeof item === 'string' && item !== '')
      : []
  )
}

function saveHandledInbox(handled: Set<string>): void {
  if (!writeJson(INBOX_HANDLED_KEY, Array.from(handled).slice(-MAX_HANDLED_INBOX))) {
    console.warn('[mcp] inbox dedup state not saved (storage full)')
  }
}

function validateVcFileUrl(raw: string): string {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error(VC_FILE_INVALID_MSG)
  }
  const token = url.pathname.slice('/ky/files/'.length)
  if (
    url.protocol !== 'http:' ||
    (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') ||
    url.port !== '18343' ||
    !url.pathname.startsWith('/ky/files/') ||
    !token ||
    url.username ||
    url.password
  ) {
    throw new Error(VC_FILE_INVALID_MSG)
  }
  return url.toString()
}

async function downloadVcFile(url: string, binary: boolean): Promise<ArrayBuffer | string> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 10_000)
  try {
    const response = await fetch(url, { signal: controller.signal, headers: vcAuthHeaders() })
    if (!response.ok) throw new Error(VC_FILE_EXPIRED_MSG)
    return binary ? await response.arrayBuffer() : await response.text()
  } catch {
    throw new Error(VC_FILE_EXPIRED_MSG)
  } finally {
    window.clearTimeout(timer)
  }
}

/** 单条目特征识别（供裸数组首元素、单篇精读/单题对象、items 消歧共用）。 */
function moduleOfSample(item: unknown): string {
  if (!isRecord(item)) return ''
  if ('snap' in item || 'causes' in item) return 'wrongbook'
  if ('stem' in item) return 'math'
  if ('model' in item) return 'essay'
  if ('paragraphs' in item || 'headline' in item) return 'reader'
  if ('weekday' in item || ('periods' in item && ('name' in item || 'course' in item))) {
    return 'schedule'
  }
  if ('s' in item && 'due' in item) return 'vocab'
  if ('title' in item && ('body' in item || 'text' in item || 'content' in item || 'sentences' in item)) {
    return 'reader'
  }
  return ''
}

/**
 * 模块识别：① 非 auto 的合法信封 targetModule 优先；② 顶层裸数组按首元素特征；
 * ③ 单篇精读/单题/单篇范文对象；④ 识别不出的通用 JSON 返回 'md' 兜底，绝不拒收。
 */
export function detectModule(data: unknown, targetModuleHint?: string): string {
  const hint = (targetModuleHint || '').trim()
  if (SIX_MODULES.has(hint)) return hint
  if (hint === 'md' || hint === 'doc') return 'md'
  if (Array.isArray(data)) return data.length ? moduleOfSample(data[0]) || 'md' : 'md'
  if (!isRecord(data)) return 'md'
  if (data.format === 'ky-next-connector') return 'bundle'
  if (data.spec === 'ky-next/import/v1' && SIX_MODULES.has(String(data.module))) {
    return String(data.module)
  }
  if (data.kynext_vocab_srs_v1 || data.gr_srs_v1 || data.srs || data.revlog || data.fav) return 'vocab'
  if (data.kySched_v1 || data.courses || data.week1Monday || data.semester) return 'schedule'
  if (data.kyWrongBook_v1 || data.wrongbook || data.wrongBook || data.kynext_wrongbook_v1) return 'wrongbook'
  if (data.essays || data.kyEssayBank_v1) return 'essay'
  if (data.kyMathBank_v1 || data.math || data.questions || data['题目']) return 'math'
  if (data.articles || data.gr_reader_articles_v1 || data.kynext_articles_v1) return 'reader'
  for (const spec of IMPORT_SPECS) {
    const keys = spec.topLevelKeys.filter((k) => !['data', 'items', 'list'].includes(k))
    if (keys.some((k) => k in data)) return spec.id
  }
  if ('items' in data) {
    const items = data.items
    const sample = Array.isArray(items) ? items[0] : isRecord(items) ? Object.values(items)[0] : null
    const fromItem = moduleOfSample(sample)
    if (fromItem === 'math' || fromItem === 'wrongbook') return fromItem
  }
  return moduleOfSample(data) || 'md'
}

function payloadForModule(module: string, data: unknown): unknown {
  if (Array.isArray(data) || !isRecord(data) || moduleOfSample(data) !== module) return data
  if (module === 'reader') return { articles: [data] }
  if (module === 'math') return { math: [data] }
  if (module === 'wrongbook') return { items: [data] }
  if (module === 'essay') return { essays: [data] }
  if (module === 'schedule') return { courses: [data] }
  return data
}

function readerFocusId(text: string, list: ReturnType<typeof loadArticles>): string {
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    return ''
  }
  const keys = new Set(
    extractArticles(parsed)
      .map(normalizeArticle)
      .filter((a): a is NonNullable<typeof a> => !!a)
      .map(articleKey)
  )
  return list.find((a) => keys.has(articleKey(a)))?.id || ''
}

function importOne(
  module: string,
  text: string,
  meta: EnvelopeMeta
): { summary: string; targetHash: string; focusId?: string; batchSource?: string; headline?: string } {
  if (module === 'reader') {
    const result = importArticles(loadArticles(), text)
    if (result.error) throw new Error(result.error)
    const focusId = readerFocusId(text, result.list)
    const tagged = meta.conversationId
      ? result.list.map((a) =>
          focusId && a.id === focusId
            ? { ...a, vcConversationId: meta.conversationId, ...(meta.sessionTitle ? { vcSessionTitle: meta.sessionTitle } : {}) }
            : a
        )
      : result.list
    if (!saveArticles(tagged)) throw new Error('保存失败：本机存储已满')
    if (focusId) savePrefs({ lastArticleId: focusId, lastSentence: 0 })
    return {
      summary: `文章 +${result.added}`,
      targetHash: focusId ? `#/read/${encodeURIComponent(focusId)}` : '#/library',
      ...(focusId ? { focusId } : {}),
      ...(tagged[0] && focusId ? { headline: tagged.find((a) => a.id === focusId)?.headline } : {}),
    }
  }
  if (module === 'wrongbook') {
    const result = importWrongbook(loadWrongbook().items, text)
    if (result.error) throw new Error(result.error)
    if (!saveWrongbook({ v: 1, items: result.items })) throw new Error('保存失败：本机存储已满')
    return { summary: `错题 +${result.added}`, targetHash: '#/wrongbook' }
  }
  if (module === 'math') {
    const result = importMath(loadBank(), text)
    if (result.error) throw new Error(result.error)
    if (!saveBank(result.list)) throw new Error('保存失败：本机存储已满')
    const query = result.batchSource
      ? `?batch=${encodeURIComponent(result.batchSource)}&focus=${encodeURIComponent(result.firstId)}`
      : result.firstId
        ? `?focus=${encodeURIComponent(result.firstId)}`
        : ''
    return {
      summary: `数学题 +${result.added}${result.batchSource ? ` · ${result.batchSource}` : ''}`,
      targetHash: `#/math${query}`,
      ...(result.firstId ? { focusId: result.firstId } : {}),
      ...(result.batchSource ? { batchSource: result.batchSource } : {})
    }
  }
  if (module === 'essay') {
    const result = importEssays(loadEssays(), text)
    if (result.error) throw new Error(result.error)
    if (!saveEssays(result.list)) throw new Error('保存失败：本机存储已满')
    return { summary: `作文 +${result.added}`, targetHash: '#/essay' }
  }
  if (module === 'schedule') {
    const result = importSchedule(loadSchedule(), text)
    if (result.error) throw new Error(result.error)
    if (!saveSchedule(result.data)) throw new Error('保存失败：本机存储已满')
    return { summary: `课程 +${result.added}`, targetHash: '#/schedule' }
  }
  if (module === 'vocab') {
    const bundle = parseImport(text)
    const current = loadVocabData()
    const result = mergeImport(current, bundle)
    if (!saveVocabData(current)) throw new Error('保存失败：本机存储已满')
    return { summary: `词库 +${result.added}`, targetHash: '#/vocab' }
  }
  throw new Error(`不支持的模块：${module}`)
}

function openRouteHash(targetHash: string): void {
  if (window.location.hash === targetHash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = targetHash
  }
}

let capsuleEl: HTMLElement | null = null
let capsuleTimer = 0
let capsuleBatch: Array<{ text: string; onOpen: () => void }> = []

function dismissInboxCapsule(): void {
  window.clearTimeout(capsuleTimer)
  capsuleEl?.remove()
  capsuleEl = null
  capsuleBatch = []
}

/** 多条连收合并为一条胶囊；6 秒无操作自动收起（条目已入列表，不打断背词/做题）。 */
function showInboxCapsule(text: string, onOpen: () => void): void {
  window.clearTimeout(capsuleTimer)
  capsuleEl?.remove()
  capsuleBatch.push({ text, onOpen })
  const latest = capsuleBatch[capsuleBatch.length - 1]
  const merged = capsuleBatch.length > 1

  const closeBtn = button('×', {
    variant: 'quiet',
    size: 's',
    onclick: dismissInboxCapsule,
  })
  closeBtn.setAttribute('aria-label', '忽略本次提醒')
  closeBtn.style.minHeight = '32px'
  closeBtn.style.padding = '2px 10px'
  closeBtn.style.fontSize = '18px'

  const actionBtn = button(merged ? '查看最新' : '立即阅读', {
    variant: 'primary',
    size: 's',
    onclick: () => {
      const open = latest.onOpen
      dismissInboxCapsule()
      open()
    },
  })
  actionBtn.style.minHeight = '32px'

  const labelEl = el('span', {
    text: merged ? `收到 VC ${capsuleBatch.length} 份新资料` : text,
  })
  labelEl.style.cssText =
    'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:56vw'

  const capsule = el(
    'div',
    {
      class: 'ky-inbox-capsule',
      role: 'status',
      style:
        'position:fixed;top:calc(84px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:10px;padding:7px 10px 7px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card-solid,var(--paper,#fffdf8));color:var(--ink);box-shadow:0 6px 24px rgba(0,0,0,.16);font-size:13.5px;max-width:92vw;white-space:nowrap',
    },
    labelEl,
    actionBtn,
    closeBtn
  )
  capsuleEl = capsule
  document.body.append(capsule)
  capsuleTimer = window.setTimeout(dismissInboxCapsule, 6_000)
}

function errorOutcome(error: unknown, fallbackModule: string): IngestOutcome {
  const message = error instanceof Error ? error.message : String(error || '导入失败')
  return { ok: false, summary: '', targetModule: fallbackModule, error: message }
}

async function handleJsonShare(input: {
  json: string
  title: string
  meta: EnvelopeMeta
}): Promise<IngestOutcome> {
  const { meta } = input
  let parsed: unknown
  try {
    parsed = JSON.parse(input.json) as unknown
  } catch {
    return { ok: false, summary: '', targetModule: meta.targetModule || 'auto', error: '发来的内容不是合法 JSON' }
  }
  const module = detectModule(parsed, meta.targetModule)
  try {
    if (module === 'md') {
      const mdName = input.title.replace(/\.json$/i, '') + '.md'
      const fence = '````'
      const md = `# ${input.title}\n\n${fence}json\n${JSON.stringify(parsed, null, 2)}\n${fence}\n`
      const result = await importMarkdownText(md, mdName, meta)
      return {
        ok: result.ok,
        summary: result.summary,
        targetModule: 'md',
        ...(result.docId ? { itemId: result.docId } : {}),
        targetHash: '#/md',
        ...(result.error ? { error: result.error } : {}),
      }
    }
    const parts: string[] = []
    let firstHash = ''
    let firstFocusId = ''
    let firstBatchSource = ''
    if (module === 'bundle' && isRecord(parsed)) {
      const data = (isRecord(parsed.data) ? parsed.data : parsed) as Record<string, unknown>
      for (const [name, payload] of Object.entries(data)) {
        if (!SIX_MODULES.has(name) || !payload || (Array.isArray(payload) && payload.length === 0)) continue
        const imported = importOne(name, JSON.stringify(payloadForModule(name, payload)), meta)
        parts.push(imported.summary)
        if (!firstHash) firstHash = imported.targetHash
        if (!firstFocusId && imported.focusId) firstFocusId = imported.focusId
        if (!firstBatchSource && imported.batchSource) firstBatchSource = imported.batchSource
      }
      if (!parts.length) return { ok: false, summary: '', targetModule: 'bundle', error: '数据包内没有可导入的学习模块数据' }
      return { ok: true, summary: parts.join('、'), targetModule: 'bundle', targetHash: firstHash || '#/library', ...(firstFocusId ? { itemId: firstFocusId } : {}), ...(firstBatchSource ? { batchSource: firstBatchSource } : {}) }
    }
    if (isRecord(parsed) && parsed.spec === 'ky-next/import/v1') {
      const name = String(parsed.module ?? '')
      const items = parsed.items
      const payload =
        name === 'vocab'
          ? { srs: parsed.srs ?? {}, revlog: parsed.revlog ?? {}, fav: parsed.fav ?? {}, newlog: parsed.newlog ?? {} }
          : name === 'reader'
            ? { articles: items }
            : name === 'wrongbook'
              ? { items }
              : name === 'math'
                ? { math: items }
                : name === 'essay'
                  ? { essays: items }
                  : name === 'schedule'
                    ? { courses: items }
                    : null
      if (!payload || !SIX_MODULES.has(name)) throw new Error(`不支持的模块：${name}`)
      const imported = importOne(name, JSON.stringify(payload), meta)
      return { ok: true, summary: imported.summary, targetModule: name, targetHash: imported.targetHash, ...(imported.focusId ? { itemId: imported.focusId } : {}), ...(imported.batchSource ? { batchSource: imported.batchSource } : {}), ...(imported.headline ? { headline: imported.headline } : {}) }
    }
    if (SIX_MODULES.has(module)) {
      const imported = importOne(module, JSON.stringify(payloadForModule(module, parsed)), meta)
      return { ok: true, summary: imported.summary, targetModule: module, targetHash: imported.targetHash, ...(imported.focusId ? { itemId: imported.focusId } : {}), ...(imported.batchSource ? { batchSource: imported.batchSource } : {}), ...(imported.headline ? { headline: imported.headline } : {}) }
    }
    return { ok: false, summary: '', targetModule: module, error: `不支持的模块：${module}` }
  } catch (error) {
    return errorOutcome(error, module)
  }
}

async function importMarkdownText(text: string, name: string, meta: EnvelopeMeta, kind?: MdKind): Promise<{ ok: boolean; summary: string; docId?: string; error?: string }> {
  if (!text || !text.trim()) return { ok: false, summary: '', error: '发来的 Markdown 没有内容' }
  const cleanName = name.trim() || 'AI 生成的文档.md'
  const isHtml = kind === 'html' || (!kind && /\.(html?|htm)$/i.test(cleanName))
  const result = await importDoc(
    text,
    cleanName,
    meta.conversationId ? 'vc' : 'share',
    {
      kind: isHtml ? 'html' : 'markdown',
      ...(meta.conversationId ? { vcConversationId: meta.conversationId } : {}),
      ...(meta.sessionTitle ? { vcSessionTitle: meta.sessionTitle } : {}),
    }
  )
  if (isHtml && result.doc) {
    const bridge = (window as unknown as { KYNative?: { publishHtml?: (id: string, text: string) => string } }).KYNative
    try {
      bridge?.publishHtml?.(result.doc.id, text)
    } catch {
      /* 打开阶段会再试 */
    }
  }
  if (result.error) return { ok: false, summary: '', error: result.error }
  const docId = result.doc?.id || ''
  try {
    sessionStorage.setItem('kynext_md_open_v1', docId)
  } catch {
    /* sessionStorage 不可用时仅不预定位文档 */
  }
  return {
    ok: true,
    summary: result.added ? '已导入 Markdown 文档' : '文档已存在',
    ...(docId ? { docId } : {}),
  }
}

async function ingestFileItem(
  title: string,
  rawUrl: string,
  ext: string,
  meta: EnvelopeMeta
): Promise<IngestOutcome> {
  let url: string
  try {
    url = validateVcFileUrl(rawUrl)
  } catch (error) {
    return errorOutcome(error, 'file')
  }
  const extClean = ext.replace(/^\./, '').toLowerCase()
  const name = /\.[a-z0-9]+$/i.test(title) ? title : extClean ? `${title}.${extClean}` : title
  const lower = extClean || (name.split('.').pop() || '').toLowerCase()
  const binary = lower === 'pdf' || lower === 'epub'
  let payload: ArrayBuffer | string
  try {
    payload = await downloadVcFile(url, binary)
  } catch (error) {
    return errorOutcome(error, 'doc')
  }
  try {
    if (binary) {
      const file = new File([payload as ArrayBuffer], name, {
        type: lower === 'pdf' ? 'application/pdf' : 'application/epub+zip',
      })
      openRouteHash('#/doc')
      const opened = await openDocFile(file)
      if (!opened) return { ok: false, summary: '', targetModule: 'doc', error: `无法打开文档：${name}` }
      return { ok: true, summary: `已打开 ${name}`, targetModule: 'doc', targetHash: '#/doc' }
    }
    const text = payload as string
    if (lower === 'json') return handleJsonShare({ json: text, title: name, meta })
    const kind: MdKind = lower === 'html' || lower === 'htm' ? 'html' : 'markdown'
    const result = await importMarkdownText(text, name, meta, kind)
    return {
      ok: result.ok,
      summary: result.summary,
      targetModule: 'md',
      targetHash: '#/md',
      ...(result.docId ? { itemId: result.docId } : {}),
      ...(result.error ? { error: result.error } : {}),
    }
  } catch (error) {
    return errorOutcome(error, 'md')
  }
}

async function processInboxItem(raw: Record<string, unknown>, content: string): Promise<IngestOutcome> {
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'VC 分享的内容'
  const type = typeof raw.type === 'string' ? raw.type : ''
  const meta: EnvelopeMeta = {
    openImmediately: raw.openImmediately !== false,
    targetModule: typeof raw.targetModule === 'string' ? raw.targetModule : '',
    conversationId: typeof raw.conversationId === 'string' ? raw.conversationId : '',
    sessionTitle: typeof raw.sessionTitle === 'string' ? raw.sessionTitle : '',
  }
  if (type === 'json') return handleJsonShare({ json: content, title, meta })
  if (type === 'file') {
    return ingestFileItem(title, content, typeof raw.ext === 'string' ? raw.ext : '', meta)
  }
  const kind: MdKind = type === 'html' ? 'html' : 'markdown'
  const result = await importMarkdownText(content, title, meta, kind)
  return {
    ok: result.ok,
    summary: result.summary,
    targetModule: 'md',
    targetHash: '#/md',
    ...(result.docId ? { itemId: result.docId } : {}),
    ...(result.error ? { error: result.error } : {}),
  }
}

async function fetchInboxItems(): Promise<unknown[]> {
  const data = await mcpInboxList()
  if (!isRecord(data) || !Array.isArray(data.items)) {
    throw new Error('VC 收件箱返回格式不正确')
  }
  return data.items
}

const pendingReceiptByFp = new Map<string, KyInboxReceipt>()

function receiptFromOutcome(id: string, outcome: IngestOutcome): KyInboxReceipt {
  return outcome.ok
    ? {
        id,
        status: 'imported',
        ...(outcome.targetModule ? { targetModule: outcome.targetModule } : {}),
        ...(outcome.itemId ? { itemId: outcome.itemId } : {}),
        ...(outcome.batchSource ? { batchSource: outcome.batchSource } : {}),
        ...(outcome.summary ? { summary: outcome.summary } : {}),
      }
    : {
        id,
        status: 'rejected',
        ...(outcome.targetModule ? { targetModule: outcome.targetModule } : {}),
        error: outcome.error || 'KY 导入失败',
      }
}

async function processInboxItems(
  items: unknown[],
  handled: Set<string>
): Promise<{ ackIds: string[]; ackedFingerprints: string[]; receipts: KyInboxReceipt[] }> {
  const ackIds: string[] = []
  const ackedFingerprints: string[] = []
  const receipts: KyInboxReceipt[] = []
  for (const raw of items) {
    const id = isRecord(raw) && typeof raw.id === 'string' ? raw.id : ''
    const content = isRecord(raw) && typeof raw.content === 'string' ? raw.content : ''
    if (!isRecord(raw) || !content.trim()) {
      if (id) {
        const rejected = { id, status: 'rejected' as const, error: '收件箱条目缺少有效内容' }
        ackIds.push(id)
        receipts.push(rejected)
      }
      continue
    }
    const fp = inboxFingerprint(raw)
    const already = handled.has(fp)
    const cached = pendingReceiptByFp.get(fp)
    const outcome = cached
      ? undefined
      : already
        ? { ok: true, summary: '此前已导入', targetModule: 'md' } satisfies IngestOutcome
        : await processInboxItem(raw, content)
    if (!outcome) {
      // 上次 ACK 网络失败：复用缓存回执重发，不重复导入、不重复跳转。
      if (id && cached) {
        ackIds.push(id)
        ackedFingerprints.push(fp)
        receipts.push(cached)
      }
      continue
    }
    handled.add(fp)
    const receipt = id ? receiptFromOutcome(id, outcome) : null
    if (receipt) pendingReceiptByFp.set(fp, receipt)
    if (outcome.ok) {
      if (!already && outcome.targetHash) {
        if (raw.openImmediately !== false) {
          openRouteHash(outcome.targetHash)
          showToast(`已从 VC 导入：${outcome.summary}`)
        } else {
          const targetHash = outcome.targetHash
          const label = outcome.headline
            ? `收到 VC 新精读《${outcome.headline}》`
            : `收到 VC 新内容：${outcome.summary}`
          showInboxCapsule(label, () => openRouteHash(targetHash))
        }
      }
    } else if (!already) {
      showToast(`VC 内容导入失败：${outcome.error || '未知原因'}`)
    }
    if (id) {
      ackIds.push(id)
      ackedFingerprints.push(fp)
      if (receipt) receipts.push(receipt)
    }
  }
  saveHandledInbox(handled)
  return { ackIds, ackedFingerprints, receipts }
}

let inboxSyncing = false
let syncAgainQueued = false

/**
 * 拉取 VC 收件箱落库并按 receipts 回传结果；ACK 成功才清除本地去重指纹。
 * 同步期间若再次收到 SSE/焦点唤醒则排队补拉一轮，避免漏掉拉取途中新到的条目。
 */
export async function syncVcInbox(silent = true): Promise<void> {
  if (inboxSyncing) {
    syncAgainQueued = true
    return
  }
  inboxSyncing = true
  try {
    do {
      syncAgainQueued = false
      const items = await fetchInboxItems()
      if (!items.length) {
        saveHandledInbox(new Set())
        pendingReceiptByFp.clear()
        continue
      }
      const handled = loadHandledInbox()
      const { ackIds, ackedFingerprints, receipts } = await processInboxItems(items, handled)
      if (ackIds.length) {
        await mcpInboxAck(ackIds, receipts)
        for (const fp of ackedFingerprints) {
          handled.delete(fp)
          pendingReceiptByFp.delete(fp)
        }
        saveHandledInbox(handled)
      }
    } while (syncAgainQueued)
  } catch (error) {
    if (!silent) showToast(error instanceof Error ? error.message : '同步 VC 收件箱失败')
  } finally {
    inboxSyncing = false
  }
}

let bridgeInitialized = false

/** 应用启动后调用一次：建立 SSE 实时推送，并挂载 focus / ky-force-sync 兜底同步。 */
export function initVcInboxBridge(): void {
  if (bridgeInitialized) return
  bridgeInitialized = true
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void syncVcInbox()
  })
  window.addEventListener('focus', () => void syncVcInbox())
  window.addEventListener('ky-force-sync', () => void syncVcInbox())
  connectVcEventStream(() => void syncVcInbox())
}

/* 其它应用 / 系统「打开方式」发来的 Markdown / HTML */
async function handleMarkdownShare(detail: MdShareDetail): Promise<boolean> {
  const meta: EnvelopeMeta = {
    openImmediately: true,
    targetModule: '',
    conversationId: typeof detail?.conversationId === 'string' ? detail.conversationId.trim() : '',
    sessionTitle: typeof detail?.sessionTitle === 'string' ? detail.sessionTitle.trim() : '',
  }
  if (!detail || typeof detail.text !== 'string' || !detail.text.trim()) {
    showToast('发来的 Markdown 没有内容')
    return false
  }
  const result = await importMarkdownText(detail.text, detail.name || '', meta, detail.kind as MdKind | undefined)
  if (!result.ok) {
    showToast(result.error || '导入失败')
    return false
  }
  openRouteHash('#/md')
  showToast(result.summary === '已导入 Markdown 文档' ? '已导入 Markdown，正在打开' : '文档已存在，直接打开')
  return true
}

window.addEventListener('ky-share-md', (event) => {
  const detail = (event as CustomEvent<MdShareDetail>).detail
  void handleMarkdownShare(detail)
})

export type { ShareDetail }
