/**
 * KY 查看器文档库：
 * - 正文按文档 id 存入 IndexedDB（kynext_md_docs_db / docs），解除 localStorage 约 5MB 配额；
 * - localStorage 只保留轻量索引（kynext_md_docs_v1，无 text 字段）；
 * - 首次打开自动把旧版整库 JSON（带 text）迁入 IndexedDB 并回写索引，写盘失败则保留旧格式继续可用。
 * IndexedDB 不可用或迁移写入失败时退回旧版 localStorage 整库存取。
 */
import { djb2 } from '../../core/hash'

export type MdKind = 'markdown' | 'html'

export type MdDoc = {
  id: string
  kind: MdKind
  title: string
  text: string
  source: string
  addedAt: number
  updatedAt: number
  /** 来自 VC 生成时记录来源会话，引用可回到原会话 */
  vcConversationId?: string
  vcSessionTitle?: string
  /** 列表轻量索引字段：导入时算好，列表页不必读取正文 */
  snippet?: string
  length?: number
}

export type MdIndexEntry = Omit<MdDoc, 'text'>

const STORE_KEY = 'kynext_md_docs_v1'
const DB_NAME = 'kynext_md_docs_db'
const STORE_DOCS = 'docs'
const MAX_DOCS = 60
const MAX_MARKDOWN = 400_000
const MAX_HTML = 1_500_000

function hashDoc(text: string, kind: MdKind = 'markdown'): string {
  return `md-${djb2(`${kind}:${text}`)}`
}

/** 列表摘要：去掉标记与脚本后的纯文本前 110 字，导入时算一次存进索引。 */
export function snippet(text: string, kind: MdKind = 'markdown'): string {
  const source =
    kind === 'html'
      ? text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
      : text.replace(/```[\s\S]*?```/g, ' ')
  const plain = source
    .replace(/[#>*_`~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return plain.slice(0, 110)
}

let dbPromise: Promise<IDBDatabase | null> | null = null

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_DOCS)) db.createObjectStore(STORE_DOCS, { keyPath: 'id' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => {
        dbPromise = null
        resolve(null)
      }
    } catch {
      dbPromise = null
      resolve(null)
    }
  })
  return dbPromise
}

function readRawArray(): unknown[] | null {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value : null
  } catch {
    return null
  }
}

function isLegacyEntry(item: unknown): item is Record<string, unknown> {
  return !!item && typeof item === 'object' && typeof (item as { text?: unknown }).text === 'string' && !!(item as { text: string }).text.trim()
}

function sortDocs<T extends { updatedAt: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => b.updatedAt - a.updatedAt)
}

function normalizeLegacyDoc(item: unknown): MdDoc | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null
  const entry = item as Record<string, unknown>
  const text = typeof entry.text === 'string' ? entry.text : ''
  if (!text.trim()) return null
  const kind: MdKind = entry.kind === 'html' ? 'html' : 'markdown'
  return {
    id: typeof entry.id === 'string' && entry.id ? entry.id : hashDoc(text, kind),
    kind,
    title: typeof entry.title === 'string' && entry.title.trim() ? entry.title : guessTitle(text, kind),
    text,
    source: typeof entry.source === 'string' ? entry.source : '',
    addedAt: typeof entry.addedAt === 'number' ? entry.addedAt : Date.now(),
    updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
    vcConversationId:
      typeof entry.vcConversationId === 'string' && entry.vcConversationId ? entry.vcConversationId : undefined,
    vcSessionTitle:
      typeof entry.vcSessionTitle === 'string' && entry.vcSessionTitle ? entry.vcSessionTitle : undefined
  }
}

function normalizeMetaEntry(item: unknown): MdIndexEntry | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null
  const entry = item as Record<string, unknown>
  if (typeof entry.id !== 'string' || !entry.id) return null
  if (isLegacyEntry(item)) return null
  return {
    id: entry.id,
    kind: entry.kind === 'html' ? 'html' : 'markdown',
    title: typeof entry.title === 'string' && entry.title.trim() ? entry.title : '未命名文档',
    source: typeof entry.source === 'string' ? entry.source : '',
    addedAt: typeof entry.addedAt === 'number' ? entry.addedAt : Date.now(),
    updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
    vcConversationId:
      typeof entry.vcConversationId === 'string' && entry.vcConversationId ? entry.vcConversationId : undefined,
    vcSessionTitle:
      typeof entry.vcSessionTitle === 'string' && entry.vcSessionTitle ? entry.vcSessionTitle : undefined,
    snippet: typeof entry.snippet === 'string' ? entry.snippet : '',
    length: typeof entry.length === 'number' && Number.isFinite(entry.length) ? entry.length : 0
  }
}

function metaOf(doc: MdDoc): MdIndexEntry {
  return {
    id: doc.id,
    kind: doc.kind,
    title: doc.title,
    source: doc.source,
    addedAt: doc.addedAt,
    updatedAt: doc.updatedAt,
    vcConversationId: doc.vcConversationId,
    vcSessionTitle: doc.vcSessionTitle,
    snippet: doc.snippet ?? snippet(doc.text, doc.kind),
    length: doc.length ?? doc.text.length
  }
}

function docFromMeta(meta: MdIndexEntry, text: string): MdDoc {
  return { ...meta, text }
}

function dedupeMetas(metas: MdIndexEntry[]): MdIndexEntry[] {
  const byId = new Map<string, MdIndexEntry>()
  for (const meta of metas) {
    const old = byId.get(meta.id)
    if (!old || meta.updatedAt >= old.updatedAt) byId.set(meta.id, meta)
  }
  return sortDocs(Array.from(byId.values()))
}

function readLegacyDocs(): MdDoc[] {
  const raw = readRawArray()
  if (!raw) return []
  const docs: MdDoc[] = []
  for (const item of raw) {
    const doc = normalizeLegacyDoc(item)
    if (doc) docs.push(doc)
  }
  return sortDocs(docs)
}

function writeLegacyDocs(docs: MdDoc[]): boolean {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(docs.slice(0, MAX_DOCS)))
    return true
  } catch {
    return false
  }
}

function writeIndex(metas: MdIndexEntry[]): boolean {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(metas.slice(0, MAX_DOCS)))
    return true
  } catch {
    return false
  }
}

function putBodies(db: IDBDatabase, docs: MdDoc[]): Promise<boolean> {
  if (!docs.length) return Promise.resolve(true)
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_DOCS, 'readwrite')
      const store = tx.objectStore(STORE_DOCS)
      for (const doc of docs) store.put({ id: doc.id, text: doc.text })
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
      tx.onabort = () => resolve(false)
    } catch {
      resolve(false)
    }
  })
}

function putBody(db: IDBDatabase, doc: MdDoc): Promise<boolean> {
  return putBodies(db, [doc])
}

function deleteBodies(db: IDBDatabase, ids: string[]): Promise<void> {
  if (!ids.length) return Promise.resolve()
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_DOCS, 'readwrite')
      const store = tx.objectStore(STORE_DOCS)
      for (const id of ids) store.delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

function getAllBodies(db: IDBDatabase): Promise<Map<string, string> | null> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE_DOCS, 'readonly').objectStore(STORE_DOCS).getAll()
      req.onsuccess = () => {
        const map = new Map<string, string>()
        const rows = Array.isArray(req.result) ? req.result : []
        for (const row of rows as Array<{ id?: unknown; text?: unknown }>) {
          if (row && typeof row.id === 'string' && typeof row.text === 'string') map.set(row.id, row.text)
        }
        resolve(map)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

function getBody(db: IDBDatabase, id: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE_DOCS, 'readonly').objectStore(STORE_DOCS).get(id)
      req.onsuccess = () => {
        const row = req.result as { text?: unknown } | undefined
        resolve(typeof row?.text === 'string' ? row.text : null)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

/**
 * 确保 localStorage 中已是轻量索引：发现旧版带 text 的记录就迁到 IndexedDB 并回写索引。
 * 返回当前索引；IDB 写正文失败返回 null，让调用方退回旧版整库存储。
 */
async function ensureIndex(db: IDBDatabase): Promise<MdIndexEntry[] | null> {
  const raw = readRawArray()
  if (!raw) return []
  const metas: MdIndexEntry[] = []
  const legacyItems: unknown[] = []
  for (const item of raw) {
    if (isLegacyEntry(item)) {
      legacyItems.push(item)
    } else {
      const meta = normalizeMetaEntry(item)
      if (meta) metas.push(meta)
    }
  }
  if (!legacyItems.length) return dedupeMetas(metas)

  const legacyDocs: MdDoc[] = []
  for (const item of legacyItems) {
    const doc = normalizeLegacyDoc(item)
    if (doc) legacyDocs.push(doc)
  }
  if (legacyDocs.length && !(await putBodies(db, legacyDocs))) return null

  const merged = new Map<string, MdIndexEntry>()
  for (const meta of metas) merged.set(meta.id, meta)
  for (const doc of legacyDocs) merged.set(doc.id, metaOf(doc))
  const next = dedupeMetas(Array.from(merged.values())).slice(0, MAX_DOCS)
  writeIndex(next)
  return next
}

/** 文档库总数（首页汇总用，只读轻量索引，不碰 IndexedDB）。 */
export function loadDocCount(): number {
  const raw = readRawArray()
  return raw ? Math.min(raw.length, MAX_DOCS) : 0
}

/** 载入全部文档（含正文）：顺序按最近更新倒序。 */
export async function loadDocs(): Promise<MdDoc[]> {
  const db = await openDb()
  if (!db) return readLegacyDocs()
  const metas = await ensureIndex(db)
  if (!metas) return readLegacyDocs()
  const bodies = await getAllBodies(db)
  if (!bodies) return readLegacyDocs()
  const docs: MdDoc[] = []
  for (const meta of metas) {
    const text = bodies.get(meta.id)
    if (typeof text === 'string' && text.trim()) docs.push(docFromMeta(meta, text))
  }
  return docs
}

/** 列表页只读轻量索引：索引字段在首次迁移时按需补齐，不把正文读进内存。 */
export async function loadDocIndex(): Promise<MdDoc[]> {
  const db = await openDb()
  if (!db) return readLegacyDocs().map((doc) => ({ ...metaOf(doc), text: '' }))
  const metas = await ensureIndex(db)
  if (!metas) return readLegacyDocs().map((doc) => ({ ...metaOf(doc), text: '' }))
  if (metas.some((meta) => !meta.snippet || !meta.length)) {
    const bodies = await getAllBodies(db)
    if (bodies) {
      for (const meta of metas) {
        const text = bodies.get(meta.id)
        if (!text) continue
        meta.snippet = snippet(text, meta.kind)
        meta.length = text.length
      }
      writeIndex(metas)
    }
  }
  return metas.map((meta) => ({ ...meta, text: '' }))
}

/** 点进某篇时按 id 读取正文。 */
export async function loadDocBody(id: string): Promise<string | null> {
  const db = await openDb()
  if (!db) return readLegacyDocs().find((doc) => doc.id === id)?.text ?? null
  return getBody(db, id)
}

/** 从正文里取第一个标题；HTML 优先读 <title>，没有就用首行。 */
function guessTitle(text: string, kind: MdKind = 'markdown'): string {
  if (kind === 'html') {
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(text)
    if (title) {
      const clean = title[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (clean) return clean.slice(0, 80)
    }
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(text)
    if (h1) {
      const clean = h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (clean) return clean.slice(0, 80)
    }
    return 'HTML 交互页'
  }
  const lines = text.split(/\r?\n/)
  for (const line of lines) {
    const heading = /^\s{0,3}#{1,6}\s+(.+)$/.exec(line)
    if (heading) return heading[1].replace(/[*_`~]/g, '').trim().slice(0, 80)
  }
  for (const line of lines) {
    const plain = line.trim().replace(/[*_`~>#-]/g, '').trim()
    if (plain) return plain.slice(0, 80)
  }
  return '未命名文档'
}

export type SaveResult = { doc: MdDoc | null; added: boolean; error: string }

export type MdMeta = { kind?: MdKind; vcConversationId?: string; vcSessionTitle?: string }

function importLegacy(clean: string, name: string, source: string, kind: MdKind, meta?: MdMeta): SaveResult {
  const raw = readRawArray()
  if (raw && raw.length && !raw.some(isLegacyEntry)) {
    return { doc: null, added: false, error: '保存失败：本机文档存储不可用' }
  }
  const id = hashDoc(clean, kind)
  const docs = readLegacyDocs()
  const existing = docs.find((doc) => doc.id === id)
  if (existing) {
    if (meta?.vcConversationId && !existing.vcConversationId) {
      existing.vcConversationId = meta.vcConversationId
      existing.vcSessionTitle = meta.vcSessionTitle
      existing.updatedAt = Date.now()
      writeLegacyDocs(sortDocs(docs))
    }
    return { doc: existing, added: false, error: '' }
  }
  const title = name.replace(/\.(md|markdown|txt|html|htm)$/i, '').trim() || guessTitle(clean, kind)
  const now = Date.now()
  const doc: MdDoc = {
    id,
    kind,
    title: title.slice(0, 80),
    text: clean,
    source,
    addedAt: now,
    updatedAt: now,
    vcConversationId: meta?.vcConversationId || undefined,
    vcSessionTitle: meta?.vcSessionTitle || undefined
  }
  const next = [doc, ...docs].slice(0, MAX_DOCS)
  if (!writeLegacyDocs(next)) return { doc: null, added: false, error: '保存失败：本机存储已满' }
  return { doc, added: true, error: '' }
}

function deleteLegacyDoc(id: string): void {
  const raw = readRawArray()
  if (!raw) return
  if (!raw.some(isLegacyEntry)) return
  writeLegacyDocs(readLegacyDocs().filter((doc) => doc.id !== id))
}

/** 导入一篇：同内容直接返回已存在的记录。 */
export async function importDoc(
  text: string,
  name: string,
  source = 'file',
  meta?: MdMeta
): Promise<SaveResult> {
  const clean = text.replace(/\r\n/g, '\n')
  if (!clean.trim()) return { doc: null, added: false, error: '文档是空的' }
  const kind: MdKind = meta?.kind === 'html' ? 'html' : 'markdown'
  const limit = kind === 'html' ? MAX_HTML : MAX_MARKDOWN
  if (clean.length > limit) {
    return {
      doc: null,
      added: false,
      error: kind === 'html' ? 'HTML 过大（上限约 150 万字符）' : '文档过大（上限约 40 万字）'
    }
  }

  const db = await openDb()
  if (!db) return importLegacy(clean, name, source, kind, meta)
  const metas = await ensureIndex(db)
  if (!metas) return importLegacy(clean, name, source, kind, meta)

  const id = hashDoc(clean, kind)
  const existingMeta = metas.find((metaEntry) => metaEntry.id === id)
  if (existingMeta) {
    if (meta?.vcConversationId && !existingMeta.vcConversationId) {
      existingMeta.vcConversationId = meta.vcConversationId
      existingMeta.vcSessionTitle = meta.vcSessionTitle
      existingMeta.updatedAt = Date.now()
      writeIndex(dedupeMetas(metas))
    }
    const body = await getBody(db, id)
    return { doc: docFromMeta(existingMeta, body ?? clean), added: false, error: '' }
  }

  const title = name.replace(/\.(md|markdown|txt|html|htm)$/i, '').trim() || guessTitle(clean, kind)
  const now = Date.now()
  const doc: MdDoc = {
    id,
    kind,
    title: title.slice(0, 80),
    text: clean,
    source,
    addedAt: now,
    updatedAt: now,
    vcConversationId: meta?.vcConversationId || undefined,
    vcSessionTitle: meta?.vcSessionTitle || undefined
  }
  const nextMetas = sortDocs([metaOf(doc), ...metas]).slice(0, MAX_DOCS)
  const kept = new Set(nextMetas.map((entry) => entry.id))
  const dropped = metas.filter((entry) => !kept.has(entry.id)).map((entry) => entry.id)

  if (!(await putBody(db, doc))) {
    return { doc: null, added: false, error: '保存失败：本机文档存储不可用' }
  }
  if (!writeIndex(nextMetas)) {
    await deleteBodies(db, [doc.id])
    return { doc: null, added: false, error: '保存失败：本机存储已满' }
  }
  if (dropped.length) await deleteBodies(db, dropped)
  return { doc, added: true, error: '' }
}

/** 删除一篇（索引与正文分步删除：索引先移除，正文残留不影响阅读）。 */
export async function deleteDoc(id: string): Promise<void> {
  const db = await openDb()
  if (!db) {
    deleteLegacyDoc(id)
    return
  }
  const metas = await ensureIndex(db)
  if (!metas) {
    deleteLegacyDoc(id)
    return
  }
  const next = metas.filter((meta) => meta.id !== id)
  if (writeIndex(next)) await deleteBodies(db, [id])
}

/** 只改轻量索引里的标题；正文 id 由内容哈希决定，重命名不影响正文。 */
export async function renameDoc(id: string, title: string): Promise<void> {
  const clean = title.trim().slice(0, 80)
  if (!clean) return
  const db = await openDb()
  if (!db) {
    const docs = readLegacyDocs()
    const doc = docs.find((item) => item.id === id)
    if (!doc || doc.title === clean) return
    doc.title = clean
    writeLegacyDocs(sortDocs(docs))
    return
  }
  const metas = await ensureIndex(db)
  if (!metas) return
  const doc = metas.find((meta) => meta.id === id)
  if (!doc || doc.title === clean) return
  doc.title = clean
  writeIndex(sortDocs(metas))
}
