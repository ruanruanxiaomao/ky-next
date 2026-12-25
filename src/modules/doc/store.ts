/**
 * 文档精读本地存储（IndexedDB）：
 * - reading：最近打开的解析结果（DocBook）与页码，最多保存 5 篇，重开直接续读；
 * - annotations：每篇文档的句子划线/笔记，按文档键隔离。
 * 参考开源阅读器（WeReadPDF / Zaya / simple-pdf-flip-book）用 IndexedDB 存书、进度与批注。
 */
import type { DocBook } from './model'

const DB_NAME = 'kynext_doc_db'
const STORE_READING = 'reading'
const STORE_MARKS = 'annotations'
const STORE_AI = 'ai_cache'
const STORE_FILES = 'files'
const LEGACY_KEY = 'last'
const MAX_SAVED_DOCS = 5
const MAX_AI_ENTRIES = 500

export type SavedReading = {
  id: string
  book: DocBook
  viewIndex: number
  updatedAt: number
}

type DocMark = { hl?: boolean; note?: string }
export type DocMarks = Record<number, DocMark>
export type DocAiCache = { translate: Record<number, string>; analysis: Record<number, string> }

function docKeyOf(book: DocBook): string {
  const first = book.views[0]?.paragraphs[0]?.sentences[0]?.text?.slice(0, 24) || ''
  return `${book.kind}|${book.name}|${book.sentenceCount}|${first}`
}

/** 批注 / 手写 / AI 缓存的稳定键：不含句数，避免渐进解析替换 book 后键变化。 */
function docDataKeyOf(book: DocBook): string {
  const first = book.views[0]?.paragraphs[0]?.sentences[0]?.text?.slice(0, 24) || ''
  return `${book.kind}|${book.name}|${first}`
}

export { docKeyOf, docDataKeyOf }

let dbPromise: Promise<IDBDatabase | null> | null = null

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 4)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_READING)) db.createObjectStore(STORE_READING, { keyPath: 'id' })
        if (!db.objectStoreNames.contains(STORE_MARKS)) db.createObjectStore(STORE_MARKS, { keyPath: 'id' })
        if (!db.objectStoreNames.contains(STORE_AI)) db.createObjectStore(STORE_AI, { keyPath: 'id' })
        if (!db.objectStoreNames.contains(STORE_FILES)) db.createObjectStore(STORE_FILES, { keyPath: 'id' })
      }
      req.onsuccess = () => {
        const db = req.result
        void migrateLegacyReading(db)
          .then(() => pruneOrphanData(db))
          .then(() => resolve(db))
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbPromise
}

type RawReading = { id?: unknown; book?: DocBook; viewIndex?: unknown; updatedAt?: unknown }

function normalizeReading(record: RawReading | undefined): SavedReading | null {
  const book = record?.book
  if (!book || typeof book.name !== 'string' || !Array.isArray(book.views) || (!book.views.length && !book.scanOnly)) return null
  return {
    id: docKeyOf(book),
    book,
    viewIndex: typeof record?.viewIndex === 'number' && Number.isFinite(record.viewIndex) ? record.viewIndex : 0,
    updatedAt: typeof record?.updatedAt === 'number' ? record.updatedAt : 0
  }
}

/** 旧版只保存一条 id="last" 的记录，打开数据库时迁移成按文档键存储的正式记录。 */
function migrateLegacyReading(db: IDBDatabase): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_READING, 'readwrite')
      const store = tx.objectStore(STORE_READING)
      const legacyReq = store.get(LEGACY_KEY)
      legacyReq.onsuccess = () => {
        const legacy = normalizeReading(legacyReq.result as RawReading | undefined)
        if (!legacy) {
          if (legacyReq.result !== undefined) store.delete(LEGACY_KEY)
          return
        }
        const existingReq = store.get(legacy.id)
        existingReq.onsuccess = () => {
          const existing = normalizeReading(existingReq.result as RawReading | undefined)
          if (!existing || existing.updatedAt < legacy.updatedAt) {
            store.put({ id: legacy.id, book: legacy.book, viewIndex: legacy.viewIndex, updatedAt: legacy.updatedAt })
          }
          store.delete(LEGACY_KEY)
        }
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

function getAllReadings(db: IDBDatabase): Promise<SavedReading[]> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE_READING, 'readonly').objectStore(STORE_READING).getAll()
      req.onsuccess = () => {
        const raw = Array.isArray(req.result) ? (req.result as RawReading[]) : []
        const byId = new Map<string, SavedReading>()
        for (const record of raw) {
          const reading = normalizeReading(record)
          if (!reading) continue
          const old = byId.get(reading.id)
          if (!old || reading.updatedAt > old.updatedAt) byId.set(reading.id, reading)
        }
        resolve(Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt))
      }
      req.onerror = () => resolve([])
    } catch {
      resolve([])
    }
  })
}

/** 启动时清理不属于当前文档库的 marks / AI 孤儿记录（兼容旧 reading 键与稳定数据键）。 */
function pruneOrphanData(db: IDBDatabase): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([STORE_READING, STORE_MARKS, STORE_AI], 'readwrite')
      const readingsReq = tx.objectStore(STORE_READING).getAll()
      readingsReq.onsuccess = () => {
        const valid = new Set<string>()
        for (const record of readingsReq.result as RawReading[]) {
          const reading = normalizeReading(record)
          if (!reading) continue
          valid.add(reading.id)
          valid.add(docDataKeyOf(reading.book))
        }
        for (const storeName of [STORE_MARKS, STORE_AI]) {
          const store = tx.objectStore(storeName)
          const rows = store.getAll()
          rows.onsuccess = () => {
            for (const row of rows.result as Array<{ id?: unknown }>) {
              if (typeof row.id === 'string' && !valid.has(row.id)) store.delete(row.id)
            }
          }
        }
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function loadReadingList(): Promise<SavedReading[]> {
  const db = await openDb()
  if (!db) return []
  return (await getAllReadings(db)).slice(0, MAX_SAVED_DOCS)
}

export async function loadLastReading(): Promise<SavedReading | null> {
  const list = await loadReadingList()
  return list[0] ?? null
}

/** reading 写事务统一处理：完成/失败都只结束 Promise，不打断阅读。 */
function writeReading(db: IDBDatabase, run: (store: IDBObjectStore) => void): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_READING, 'readwrite')
      run(tx.objectStore(STORE_READING))
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

/** 删除文档时同步清理原文件、批注与 AI 缓存（同时兼容旧 reading 键与稳定数据键）。 */
function removeDocData(db: IDBDatabase, entries: Array<{ id: string; dataKey: string }>): Promise<void> {
  if (!entries.length) return Promise.resolve()
  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([STORE_READING, STORE_FILES, STORE_MARKS, STORE_AI], 'readwrite')
      for (const entry of entries) {
        tx.objectStore(STORE_READING).delete(entry.id)
        tx.objectStore(STORE_FILES).delete(entry.id)
        tx.objectStore(STORE_MARKS).delete(entry.id)
        tx.objectStore(STORE_MARKS).delete(entry.dataKey)
        tx.objectStore(STORE_AI).delete(entry.id)
        tx.objectStore(STORE_AI).delete(entry.dataKey)
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

/** 保存当前文档与页码；最多保留 5 篇（按最近阅读时间，超过移除最久未读的）。 */
export async function saveReading(book: DocBook, viewIndex: number): Promise<void> {
  const db = await openDb()
  if (!db) return
  try {
    const id = docKeyOf(book)
    await writeReading(db, (store) => store.put({ id, book, viewIndex, updatedAt: Date.now() }))
    await pruneReadings(db)
  } catch {
    /* 配额不足或隐私模式：保留本次会话内存中的阅读，不打断阅读 */
  }
}

async function pruneReadings(db: IDBDatabase): Promise<void> {
  const readings = await getAllReadings(db)
  if (readings.length <= MAX_SAVED_DOCS) return
  const dropped = readings
    .slice(MAX_SAVED_DOCS)
    .map((item) => ({ id: item.id, dataKey: docDataKeyOf(item.book) }))
  await removeDocData(db, dropped)
}

export async function deleteReading(saved: SavedReading): Promise<void> {
  const db = await openDb()
  if (!db) return
  try {
    await removeDocData(db, [{ id: saved.id, dataKey: docDataKeyOf(saved.book) }])
  } catch {
    /* 删除失败不阻断文档库刷新 */
  }
}

function readRecord<T>(db: IDBDatabase, storeName: string, id: string): Promise<T | undefined> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(storeName, 'readonly').objectStore(storeName).get(id)
      req.onsuccess = () => resolve(req.result as T | undefined)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

function migrateRecord(db: IDBDatabase, storeName: string, fromId: string, record: unknown): void {
  try {
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    store.put(record)
    store.delete(fromId)
  } catch {
    /* 迁移失败时旧记录仍在，下次加载会再试 */
  }
}

function normalizeMarks(raw: unknown): DocMarks {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: DocMarks = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(key)
    if (!Number.isInteger(n) || n <= 0 || !value || typeof value !== 'object') continue
    const entry = value as Record<string, unknown>
    const mark: DocMark = {}
    if (entry.hl === true) mark.hl = true
    if (typeof entry.note === 'string' && entry.note.trim()) mark.note = entry.note
    if (mark.hl || mark.note) out[n] = mark
  }
  return out
}

export async function loadDocMarks(book: DocBook): Promise<DocMarks> {
  const db = await openDb()
  if (!db) return {}
  const id = docDataKeyOf(book)
  const legacyId = docKeyOf(book)
  let record = await readRecord<{ marks?: unknown }>(db, STORE_MARKS, id)
  if (!record && legacyId !== id) {
    const legacy = await readRecord<{ marks?: unknown }>(db, STORE_MARKS, legacyId)
    if (legacy) {
      record = legacy
      migrateRecord(db, STORE_MARKS, legacyId, { id, marks: legacy.marks, updatedAt: Date.now() })
    }
  }
  return normalizeMarks(record?.marks)
}

export async function saveDocMarks(book: DocBook, marks: DocMarks): Promise<void> {
  const db = await openDb()
  if (!db) return
  try {
    const tx = db.transaction(STORE_MARKS, 'readwrite')
    const id = docDataKeyOf(book)
    if (Object.keys(marks).length) tx.objectStore(STORE_MARKS).put({ id, marks, updatedAt: Date.now() })
    else tx.objectStore(STORE_MARKS).delete(id)
  } catch {
    /* 写入失败不阻断阅读 */
  }
}

function normalizeAiMap(raw: unknown): Record<number, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<number, string> = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(key)
    if (Number.isInteger(n) && n > 0 && typeof value === 'string' && value.trim()) out[n] = value
  }
  return out
}

type RawAiRecord = { translate?: unknown; analysis?: unknown }

/** 单句译文 / 精析缓存：按稳定文档键存入 ai_cache，刷新或切换文档后仍可复用。 */
export async function loadDocAiCache(book: DocBook): Promise<DocAiCache> {
  const db = await openDb()
  if (!db) return { translate: {}, analysis: {} }
  const id = docDataKeyOf(book)
  const legacyId = docKeyOf(book)
  let record = await readRecord<RawAiRecord>(db, STORE_AI, id)
  if (!record && legacyId !== id) {
    const legacy = await readRecord<RawAiRecord>(db, STORE_AI, legacyId)
    if (legacy) {
      record = legacy
      migrateRecord(db, STORE_AI, legacyId, {
        id,
        translate: normalizeAiMap(legacy.translate),
        analysis: normalizeAiMap(legacy.analysis),
        updatedAt: Date.now()
      })
    }
  }
  return {
    translate: normalizeAiMap(record?.translate),
    analysis: normalizeAiMap(record?.analysis)
  }
}

export async function saveDocAiCache(book: DocBook, cache: DocAiCache): Promise<void> {
  const db = await openDb()
  if (!db) return
  for (const map of [cache.translate, cache.analysis]) {
    const keys = Object.keys(map)
    while (keys.length > MAX_AI_ENTRIES) {
      const oldest = keys.shift()
      if (oldest !== undefined) delete map[Number(oldest)]
    }
  }
  try {
    const tx = db.transaction(STORE_AI, 'readwrite')
    tx.objectStore(STORE_AI).put({
      id: docDataKeyOf(book),
      translate: cache.translate,
      analysis: cache.analysis,
      updatedAt: Date.now()
    })
  } catch {
    /* 写入失败不阻断阅读 */
  }
}

/** 原版面视图需要原始 PDF 字节；按文档键存 IndexedDB，刷新后仍可渲染 Canvas。 */
export async function saveDocFile(book: DocBook, bytes: Uint8Array): Promise<void> {
  const db = await openDb()
  if (!db) return
  try {
    const tx = db.transaction(STORE_FILES, 'readwrite')
    tx.objectStore(STORE_FILES).put({ id: docKeyOf(book), bytes, updatedAt: Date.now() })
  } catch {
    /* 存储失败不阻断文本精读 */
  }
}

export async function loadDocFile(book: DocBook): Promise<Uint8Array | null> {
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE_FILES, 'readonly').objectStore(STORE_FILES).get(docKeyOf(book))
      req.onsuccess = () => {
        const record = req.result as { bytes?: unknown } | undefined
        resolve(record?.bytes instanceof Uint8Array ? record.bytes : null)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}
