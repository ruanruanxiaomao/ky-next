/**
 * Markdown 手写笔记：笔触数据 + SVG 矢量呈现，本地保存。
 *
 * 实现复用成熟开源实践，不自创笔触算法：
 * - 笔触平滑/压感：perfect-freehand（MIT，steveruizok）的 getStroke，
 *   与 Excalidraw / tldraw 同款算法。https://github.com/steveruizok/perfect-freehand
 * - 笔画存为点阵数据（[[x, y, pressure], …]）、渲染为 SVG path —— 同上游官方示例的做法。
 *
 * 锚定方式：文档内容按哈希不可变，按「顶级块索引 + 块内相对坐标」存点，
 * 宽度/主题变化时按当前块位置重算，笔迹跟随段落，不漂移。
 * 存储键 kynext_md_notes_v1：{ [docId]: Stroke[] }，只在本机，不导出。
 */
import { getStroke } from 'perfect-freehand'
import { el, showToast } from '../../core/dom'
import { button, confirmAction } from '../../core/ui'
import { mdZoomOf } from './zoom'

type Pt = [number, number, number]
type Stroke = {
  id: string
  block: number
  color: string
  size: number
  points: Pt[]
  realPressure?: boolean
  /** highlighter 为荧光笔（宽幅恒定、半透明），未设置按钢笔（兼容旧数据） */
  kind?: 'pen' | 'highlighter'
}
type Tool = 'pen' | 'highlighter' | 'eraser' | 'select'

const STORE_KEY = 'kynext_md_notes_v1'
const PENONLY_KEY = 'kynext_md_penonly_v1'
const COLORS = ['#a8503f', '#26221c', '#3f6b8a', '#5c7a4d', '#e9c33c']
const SIZES = [4, 8]
/** 荧光笔实际宽度（对应细/粗两档），实测手感在青春痘记类应用常见区间 */
const HIGHLIGHTER_SIZES = [16, 26]

function legacyLoadAll(): Record<string, Stroke[]> {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : null
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Stroke[]>) : {}
  } catch {
    return {}
  }
}

function legacyLoadNotes(docId: string): Stroke[] {
  const list = legacyLoadAll()[docId]
  if (!Array.isArray(list)) return []
  return list.filter(
    (s) =>
      s &&
      typeof s.block === 'number' &&
      Array.isArray(s.points) &&
      s.points.length > 1 &&
      s.points.every((p) => Array.isArray(p) && p.length >= 2)
  )
}

function legacySaveNotes(docId: string, strokes: Stroke[]): boolean {
  try {
    const all = legacyLoadAll()
    if (strokes.length) all[docId] = strokes
    else delete all[docId]
    if (Object.keys(all).length) localStorage.setItem(STORE_KEY, JSON.stringify(all))
    else localStorage.removeItem(STORE_KEY)
    return true
  } catch {
    return false
  }
}

function legacyRemoveDoc(docId: string): void {
  legacySaveNotes(docId, [])
}

/* ── IndexedDB 主存储（两份：notes 主写 + backup 镜像同事务双写）──
   背景：localStorage 全站配额约 5MB 笔记数据已逼近上限（真机实测合并写入被拒），
   且整表每次解析/写入；IDB 按文档分记录、配额大得多。旧 localStorage 数据首次打开自动迁入并清除。 */
const IDB_NAME = 'kynext_md_notes_db'
let idbDb: IDBDatabase | null = null
let idbFailed = false

function openIdb(): Promise<IDBDatabase | null> {
  if (idbDb) return Promise.resolve(idbDb)
  if (idbFailed) return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', { keyPath: 'docId' })
        if (!db.objectStoreNames.contains('backup')) db.createObjectStore('backup', { keyPath: 'docId' })
      }
      req.onsuccess = () => {
        idbDb = req.result
        resolve(idbDb)
      }
      req.onerror = () => {
        idbFailed = true
        resolve(null)
      }
    } catch {
      idbFailed = true
      resolve(null)
    }
  })
}

type NoteRecord = { docId: string; strokes: Stroke[]; updatedAt: number }

function idbGet(db: IDBDatabase, store: string, docId: string): Promise<NoteRecord | null> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).get(docId)
      req.onsuccess = () => resolve((req.result as NoteRecord | undefined) ?? null)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

function idbPutBoth(db: IDBDatabase, docId: string, strokes: Stroke[]): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const rec: NoteRecord = { docId, strokes, updatedAt: Date.now() }
      const tx = db.transaction(['notes', 'backup'], 'readwrite')
      if (strokes.length) {
        tx.objectStore('notes').put(rec)
        tx.objectStore('backup').put(rec)
      } else {
        tx.objectStore('notes').delete(docId)
        tx.objectStore('backup').delete(docId)
      }
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
      tx.onabort = () => resolve(false)
    } catch {
      resolve(false)
    }
  })
}

function idbDeleteBoth(db: IDBDatabase, docId: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(['notes', 'backup'], 'readwrite')
      tx.objectStore('notes').delete(docId)
      tx.objectStore('backup').delete(docId)
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
    } catch {
      resolve(false)
    }
  })
}

async function loadDocStrokes(docId: string): Promise<{ strokes: Stroke[]; useIdb: boolean }> {
  const db = await openIdb()
  if (!db) return { strokes: legacyLoadNotes(docId), useIdb: false }
  const rec = await idbGet(db, 'notes', docId)
  if (rec?.strokes?.length) return { strokes: rec.strokes, useIdb: true }
  const bak = await idbGet(db, 'backup', docId)
  if (bak?.strokes?.length) {
    void idbPutBoth(db, docId, bak.strokes)
    return { strokes: bak.strokes, useIdb: true }
  }
  const legacy = legacyLoadNotes(docId)
  if (legacy.length) {
    await idbPutBoth(db, docId, legacy)
    legacyRemoveDoc(docId)
    return { strokes: legacy, useIdb: true }
  }
  return { strokes: [], useIdb: true }
}

export function deleteNotes(docId: string): void {
  legacyRemoveDoc(docId)
  deleteExpand(docId)
  void (async () => {
    const db = await openIdb()
    if (db) await idbDeleteBoth(db, docId)
  })()
}

/** 文档标识升级（旧键含句数、新键稳定）时迁移手写笔迹；合并后清理旧记录。 */
export async function migrateNotes(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return
  const old = await loadDocStrokes(fromId)
  if (!old.strokes.length) return
  const current = await loadDocStrokes(toId)
  const merged = [...current.strokes, ...old.strokes]
  const db = await openIdb()
  if (db) await idbPutBoth(db, toId, merged)
  else legacySaveNotes(toId, merged)
  deleteNotes(fromId)
}

/* ── 扩页状态（每篇文档四向扩展量，px）：体积小，仍用 localStorage */
const EXPAND_KEY = 'kynext_md_expand_v1'
type ExpandState = { l: number; r: number; t: number; b: number }

function loadExpandAll(): Record<string, ExpandState> {
  try {
    const raw = localStorage.getItem(EXPAND_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : null
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, ExpandState>) : {}
  } catch {
    return {}
  }
}

function loadExpand(docId: string): ExpandState {
  const s = loadExpandAll()[docId]
  return {
    l: typeof s?.l === 'number' ? s.l : 0,
    r: typeof s?.r === 'number' ? s.r : 0,
    t: typeof s?.t === 'number' ? s.t : 0,
    b: typeof s?.b === 'number' ? s.b : 0
  }
}

function saveExpand(docId: string, state: ExpandState): void {
  try {
    const all = loadExpandAll()
    if (state.l || state.r || state.t || state.b) all[docId] = state
    else delete all[docId]
    if (Object.keys(all).length) localStorage.setItem(EXPAND_KEY, JSON.stringify(all))
    else localStorage.removeItem(EXPAND_KEY)
  } catch {
    /* 忽略 */
  }
}

function deleteExpand(docId: string): void {
  saveExpand(docId, { l: 0, r: 0, t: 0, b: 0 })
}

/** perfect-freehand 官方 README 的 SvgPath 工具函数（MIT），把轮廓点转成平滑 path。 */
function getSvgPathFromStroke(points: [number, number][]): string {
  const len = points.length
  if (len < 4) return ''
  const average = (a: number, b: number): number => (a + b) / 2
  let a = points[0]
  let b = points[1]
  const c = points[2]
  let result = `M${a[0].toFixed(2)},${a[1].toFixed(2)} Q${b[0].toFixed(2)},${b[1].toFixed(2)} ${average(b[0], c[0]).toFixed(2)},${average(b[1], c[1]).toFixed(2)} T`
  for (let i = 2, max = len - 1; i < max; i += 1) {
    a = points[i]
    b = points[i + 1]
    result += `${average(a[0], b[0]).toFixed(2)},${average(a[1], b[1]).toFixed(2)} `
  }
  result += 'Z'
  return result
}

let seq = 0
function strokeId(): string {
  seq += 1
  return `s${Date.now().toString(36)}-${seq}`
}

export type Handwrite = {
  bar: HTMLElement
  isActive: () => boolean
  isPenOnly: () => boolean
  setActive: (on: boolean) => void
  count: () => number
  dispose: () => void
}

export async function createHandwrite(
  paper: HTMLElement,
  docId: string,
  onChange?: (count: number) => void,
  onActiveChange?: (on: boolean) => void,
  scrollContainer?: HTMLElement
): Promise<Handwrite> {
  const ac = new AbortController()
  const signal = ac.signal
  const loaded = await loadDocStrokes(docId)
  let strokes: Stroke[] = loaded.strokes
  const useIdb = loaded.useIdb
  let expand: ExpandState = loadExpand(docId)
  let active = false
  let tool: Tool = 'pen'
  /** 每种笔各自记色（Excalidraw/overink 均为工具级颜色状态） */
  const toolColors: Record<'pen' | 'highlighter', string> = { pen: COLORS[0], highlighter: COLORS[4] }
  let sizeIdx = 0
  let penOnly = false
  try {
    penOnly = localStorage.getItem(PENONLY_KEY) === '1'
  } catch {
    /* 忽略 */
  }
  let current: Stroke | null = null
  let currentPath: SVGPathElement | null = null
  let activePointer: number | null = null
  /** 仅笔写时手指的滚动候选（Nerva ADR 的做法）：记录起点，移动时手动滚窗口，不占用落笔指针 */
  let fingerScroll: { id: number; lastX: number; lastY: number } | null = null
  const touchIds = new Set<number>()
  let penAutoHandled = false
  let anchor = { x: 0, y: 0 }
  let lastSavedAt = ''

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'md-ink-layer')
  svg.setAttribute('aria-hidden', 'true')
  paper.append(svg)

  /* 合成事件可能没有真实指针，捕获失败时保持静默 */
  function capturePointer(id: number, on: boolean): void {
    try {
      if (on) svg.setPointerCapture(id)
      else svg.releasePointerCapture(id)
    } catch {
      /* 合成事件无真实指针时忽略 */
    }
  }

  const blocks = (): HTMLElement[] =>
    Array.from(paper.children).filter((node) => node !== svg) as HTMLElement[]

  function absPoints(stroke: Stroke): [number, number, number][] {
    const block = blocks()[stroke.block]
    if (!block) return []
    return stroke.points.map(([x, y, p]) => [block.offsetLeft + x, block.offsetTop + y, p] as [number, number, number])
  }

  function strokePath(stroke: Stroke, live: boolean): SVGPathElement {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const isHighlighter = stroke.kind === 'highlighter'
    path.setAttribute('class', isHighlighter ? 'md-ink-stroke highlighter' : 'md-ink-stroke')
    path.dataset.sid = stroke.id
    path.setAttribute('fill', stroke.color)
    if (isHighlighter) path.setAttribute('fill-opacity', '0.38')
    updatePath(path, stroke, live)
    return path
  }

  function updatePath(path: SVGPathElement, stroke: Stroke, live: boolean): void {
    const isHighlighter = stroke.kind === 'highlighter'
    const outline = getStroke(absPoints(stroke), {
      size: stroke.size,
      // 荧光笔恒定宽幅（thinning 0，同 Excalidraw 自定义笔 constantPressure 的做法），钢笔压感变宽
      thinning: isHighlighter ? 0 : 0.5,
      smoothing: 0.5,
      streamline: 0.5,
      // 压感笔用真实压力，手指/鼠标模拟压力（perfect-freehand 官方选项）
      simulatePressure: !stroke.realPressure,
      last: !live
    })
    path.setAttribute('d', getSvgPathFromStroke(outline))
  }

  function syncSize(): void {
    svg.setAttribute('viewBox', `0 0 ${paper.clientWidth} ${paper.clientHeight}`)
  }

  function redraw(): void {
    syncSize()
    svg.replaceChildren()
    for (const stroke of strokes) svg.append(strokePath(stroke, false))
    if (current) svg.append(strokePath(current, true))
    currentPath = null
    renderSelection()
  }

  let saveChain: Promise<void> = Promise.resolve()
  function persist(): void {
    const snapshot = strokes
    const done = (ok: boolean): void => {
      if (ok) {
        lastSavedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false })
        savedLabel.textContent = `已保存 ${lastSavedAt}`
      } else {
        savedLabel.textContent = '保存失败：本地存储已满'
        showToast('笔记保存失败：本地存储已满')
      }
    }
    if (useIdb) {
      saveChain = saveChain
        .then(async () => {
          const db = await openIdb()
          done(db ? await idbPutBoth(db, docId, snapshot) : false)
        })
        .catch(() => done(false))
    } else {
      done(legacySaveNotes(docId, snapshot))
    }
    onChange?.(snapshot.length)
  }

  /* ── 扩页（MarginNote「扩展页面边界」/ OneNote 页外画布的做法）：
     页面画布向外生长、正文宽度与版式保持不变，空白区在原页面边界之外，靠横向滚动抵达。
     实现：padding 增加扩页量，同时 paper min-width 增加同样的量（内容宽度恒定），
     外层 .md-layout 横向可滚，左扩时同步滚位使正文在屏幕上原地不动。 */
  let lastExpandKey = ''
  let lastEff = { l: 0, r: 0 }
  function applyExpand(): void {
    /* 横滚容器是纸面列 .md-zoom-scroll（缩放的补偿盒在它里面；目录列不参与横滚） */
    const cell = paper.closest('.md-zoom-scroll') as HTMLElement | null
    const cs = getComputedStyle(paper)
    const padL = parseFloat(cs.paddingLeft) || 0
    const padR = parseFloat(cs.paddingRight) || 0
    const contentW = Math.max(0, paper.clientWidth - padL - padR)
    const { l, r, t, b } = expand
    const key = `${l}|${r}|${t}|${b}|${Math.round(contentW)}`
    if (key === lastExpandKey) return
    const baseL = padL - lastEff.l
    const baseR = padR - lastEff.r
    const prevScrollLeft = cell?.scrollLeft ?? 0
    paper.style.setProperty('--md-exp-l', `${l}px`)
    paper.style.setProperty('--md-exp-r', `${r}px`)
    paper.style.setProperty('--md-exp-t', `${t}px`)
    paper.style.setProperty('--md-exp-b', `${b}px`)
    if (cell) cell.classList.toggle('expanded', l + r > 0)
    paper.style.minWidth =
      l + r > 0 && contentW > 0 ? `${contentW + baseL + baseR + l + r}px` : ''
    if (cell && l !== lastEff.l) cell.scrollLeft = prevScrollLeft + (l - lastEff.l)
    lastEff = { l, r }
    lastExpandKey = key
  }

  function expandBy(dir: 'l' | 'r' | 't' | 'b'): void {
    const step = dir === 'b' ? 640 : 160
    expand = { ...expand, [dir]: Math.min(expand[dir] + step, 12800) }
    saveExpand(docId, expand)
    applyExpand()
    redraw()
  }

  function resetExpand(): void {
    expand = { l: 0, r: 0, t: 0, b: 0 }
    saveExpand(docId, expand)
    applyExpand()
    redraw()
  }

  function blockAt(svgX: number, svgY: number): number {
    const list = blocks()
    let found = 0
    list.forEach((node, index) => {
      if (svgY >= node.offsetTop) found = index
    })
    void svgX
    return found
  }

  function svgPoint(e: PointerEvent): { x: number; y: number } {
    const rect = svg.getBoundingClientRect()
    /* 页面缩放（zoom.ts 的 transform scale）下 rect 是缩放后像素，而全部笔迹
       坐标都在逻辑像素空间（offsetLeft/clientWidth 不受 transform 影响），
       必须除以缩放比换算回来，否则缩放越大笔迹越偏（未缩放时除以 1 无影响） */
    const z = mdZoomOf(paper)
    return { x: (e.clientX - rect.left) / z, y: (e.clientY - rect.top) / z }
  }

  /* 橡皮按几何距离命中：细笔画只有几像素宽，靠点中已 painted 的像素几乎擦不到（真机实测）。
     与各绘图应用做法一致：到笔画折线的距离在阈值内即选中最近的一笔。 */
  function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    const dx = bx - ax
    const dy = by - ay
    const len2 = dx * dx + dy * dy
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2))
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
  }

  /** 点到笔画折线的最近距离（橡皮与选择命中共用） */
  function strokeDistance(x: number, y: number, stroke: Stroke): number {
    const pts = absPoints(stroke)
    if (pts.length < 2) return pts.length ? Math.hypot(x - pts[0][0], y - pts[0][1]) : Infinity
    let min = Infinity
    for (let i = 1; i < pts.length; i += 1) {
      min = Math.min(min, distToSegment(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]))
    }
    return min
  }

  function eraseAtPoint(x: number, y: number): void {
    let best: Stroke | null = null
    let bestDist = Infinity
    for (const stroke of strokes) {
      const min = strokeDistance(x, y, stroke)
      if (min < bestDist) {
        bestDist = min
        best = stroke
      }
    }
    if (!best || bestDist > Math.max(16, best.size / 2 + 10)) return
    strokes = strokes.filter((s) => s !== best)
    persist()
    redraw()
  }

  /* ── 选择与变换（Excalidraw/Konva 的选择框模型：包围盒 + 角点缩放 + 顶部旋转手柄 + 框选多选）── */
  let selection = new Set<string>()
  const selG = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  selG.setAttribute('class', 'md-ink-selection')
  let bandRect: SVGRectElement | null = null
  type BBox = { minX: number; minY: number; maxX: number; maxY: number; cx: number; cy: number }
  type SelSnap = { stroke: Stroke; abs: [number, number, number][]; size: number }
  type SelSession =
    | {
        mode: 'move' | 'scale' | 'rotate'
        handle?: string
        start: { x: number; y: number }
        bbox: BBox
        snap: SelSnap[]
        changed: boolean
      }
    | { mode: 'band'; start: { x: number; y: number }; cur: { x: number; y: number } }
  let selSession: SelSession | null = null

  function strokeBBox(stroke: Stroke): BBox | null {
    const pts = absPoints(stroke)
    if (!pts.length) return null
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const [x, y] of pts) {
      minX = Math.min(minX, x); minY = Math.min(minY, y)
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y)
    }
    const pad = stroke.size / 2
    return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 }
  }

  function selectionBBox(): BBox | null {
    let out: BBox | null = null
    for (const stroke of strokes) {
      if (!selection.has(stroke.id)) continue
      const b = strokeBBox(stroke)
      if (!b) continue
      out = out
        ? {
            minX: Math.min(out.minX, b.minX), minY: Math.min(out.minY, b.minY),
            maxX: Math.max(out.maxX, b.maxX), maxY: Math.max(out.maxY, b.maxY),
            cx: 0, cy: 0
          }
        : { ...b }
    }
    if (out) {
      out.cx = (out.minX + out.maxX) / 2
      out.cy = (out.minY + out.maxY) / 2
    }
    return out
  }

  const HANDLE = 16
  const HANDLE_HIT = 22
  function handleCenters(b: BBox): Record<string, { x: number; y: number }> {
    return {
      nw: { x: b.minX, y: b.minY },
      ne: { x: b.maxX, y: b.minY },
      sw: { x: b.minX, y: b.maxY },
      se: { x: b.maxX, y: b.maxY },
      rot: { x: b.cx, y: b.minY - 30 }
    }
  }

  function renderSelection(): void {
    /*  prune 已不存在的选中项 */
    const alive = new Set(strokes.map((s) => s.id))
    selection = new Set([...selection].filter((id) => alive.has(id)))
    syncSelButtons()
    selG.replaceChildren()
    if (tool !== 'select' || !selection.size) return
    const b = selectionBBox()
    if (!b) return
    const mk = (tag: string, attrs: Record<string, string | number>): SVGElement => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
      return node
    }
    const pad = 6
    selG.append(
      mk('rect', {
        x: b.minX - pad, y: b.minY - pad, width: b.maxX - b.minX + pad * 2, height: b.maxY - b.minY + pad * 2,
        class: 'md-ink-sel-box'
      }),
      mk('line', { x1: b.cx, y1: b.minY - pad, x2: b.cx, y2: b.minY - 30, class: 'md-ink-sel-line' })
    )
    for (const [name, c] of Object.entries(handleCenters(b))) {
      if (name === 'rot') {
        selG.append(mk('circle', { cx: c.x, cy: c.y, r: 9, 'data-handle': name, class: 'md-ink-sel-handle' }))
      } else {
        selG.append(mk('rect', { x: c.x - HANDLE / 2, y: c.y - HANDLE / 2, width: HANDLE, height: HANDLE, 'data-handle': name, class: 'md-ink-sel-handle' }))
      }
    }
    svg.append(selG)
  }

  function snapshotSelected(): SelSnap[] {
    return strokes
      .filter((s) => selection.has(s.id))
      .map((s) => ({ stroke: s, abs: absPoints(s), size: s.size }))
  }

  function applyTransform(point: { x: number; y: number }): void {
    if (!selSession || selSession.mode === 'band') return
    const s = selSession
    let mapPt: (x: number, y: number) => [number, number]
    let scale = 1
    if (s.mode === 'move') {
      const dx = point.x - s.start.x
      const dy = point.y - s.start.y
      mapPt = (x, y) => [x + dx, y + dy]
    } else if (s.mode === 'rotate') {
      const c = s.bbox
      const a0 = Math.atan2(s.start.y - c.cy, s.start.x - c.cx)
      const a1 = Math.atan2(point.y - c.cy, point.x - c.cx)
      const cos = Math.cos(a1 - a0), sin = Math.sin(a1 - a0)
      mapPt = (x, y) => {
        const dx = x - c.cx, dy = y - c.cy
        return [c.cx + dx * cos - dy * sin, c.cy + dx * sin + dy * cos]
      }
    } else {
      const b = s.bbox
      const anchorMap: Record<string, [number, number]> = {
        nw: [b.maxX, b.maxY], ne: [b.minX, b.maxY], sw: [b.maxX, b.minY], se: [b.minX, b.minY]
      }
      const [ax, ay] = anchorMap[s.handle ?? 'se']
      const d0 = Math.max(1, Math.hypot(s.start.x - ax, s.start.y - ay))
      scale = Math.max(0.1, Math.min(8, Math.hypot(point.x - ax, point.y - ay) / d0))
      mapPt = (x, y) => [ax + (x - ax) * scale, ay + (y - ay) * scale]
    }
    s.changed = true
    for (const entry of s.snap) {
      const block = blocks()[entry.stroke.block]
      if (!block) continue
      entry.stroke.points = entry.abs.map(([x, y, p]) => {
        const [nx, ny] = mapPt(x, y)
        return [nx - block.offsetLeft, ny - block.offsetTop, p] as Pt
      })
      if (s.mode === 'scale') entry.stroke.size = Math.max(1, entry.size * scale)
      const path = svg.querySelector<SVGPathElement>(`[data-sid="${entry.stroke.id}"]`)
      if (path) updatePath(path, entry.stroke, false)
    }
    renderSelection()
  }

  function hitHandle(point: { x: number; y: number }): string | null {
    const b = selectionBBox()
    if (!b) return null
    for (const [name, c] of Object.entries(handleCenters(b))) {
      if (Math.hypot(point.x - c.x, point.y - c.y) <= HANDLE_HIT) return name
    }
    return null
  }

  function pickStroke(x: number, y: number): Stroke | null {
    let best: Stroke | null = null
    let bestDist = Infinity
    for (const stroke of strokes) {
      const d = strokeDistance(x, y, stroke)
      if (d < bestDist) {
        bestDist = d
        best = stroke
      }
    }
    return best && bestDist <= Math.max(16, best.size / 2 + 10) ? best : null
  }

  function selectDown(e: PointerEvent, point: { x: number; y: number }): void {
    const handle = selection.size ? hitHandle(point) : null
    if (handle) {
      const b = selectionBBox()
      if (b) {
        selSession = {
          mode: handle === 'rot' ? 'rotate' : 'scale', handle,
          start: point, bbox: b, snap: snapshotSelected(), changed: false
        }
        return
      }
    }
    const b = selectionBBox()
    const insideSel =
      selection.size && b &&
      point.x >= b.minX - 6 && point.x <= b.maxX + 6 && point.y >= b.minY - 6 && point.y <= b.maxY + 6
    if (insideSel && b) {
      selSession = { mode: 'move', start: point, bbox: b, snap: snapshotSelected(), changed: false }
      return
    }
    const hit = pickStroke(point.x, point.y)
    if (hit) {
      if (e.shiftKey) {
        if (selection.has(hit.id)) selection.delete(hit.id)
        else selection.add(hit.id)
      } else if (!selection.has(hit.id)) {
        selection = new Set([hit.id])
      }
      renderSelection()
      const nb = selectionBBox()
      if (nb && selection.has(hit.id)) {
        selSession = { mode: 'move', start: point, bbox: nb, snap: snapshotSelected(), changed: false }
      }
      return
    }
    selection = new Set()
    renderSelection()
    selSession = { mode: 'band', start: point, cur: point }
    bandRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    bandRect.setAttribute('class', 'md-ink-sel-band')
    svg.append(bandRect)
  }

  function deleteSelected(): void {
    if (!selection.size) return
    strokes = strokes.filter((s) => !selection.has(s.id))
    selection = new Set()
    persist()
    redraw()
  }

  function duplicateSelected(): void {
    if (!selection.size) return
    const copies: Stroke[] = []
    for (const s of strokes) {
      if (!selection.has(s.id)) continue
      copies.push({ ...s, id: strokeId(), points: s.points.map(([x, y, p]) => [x + 18, y + 18, p] as Pt) })
    }
    strokes = [...strokes, ...copies]
    selection = new Set(copies.map((s) => s.id))
    persist()
    redraw()
  }

  /* 单点点按（只落一下就抬笔）转成圆点笔迹；多于一点的笔画整笔锚定起始块。
     不按点逐个分块拆笔：真机实测笔画在段落边界上下晃动就会被切碎成几个点，反而失真。 */
  function dotifyStroke(done: Stroke): Stroke {
    const [cx, cy] = done.points[0]
    const r = Math.max(2, done.size / 2)
    const points: Pt[] = []
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2
      points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.5])
    }
    return { ...done, points }
  }

  svg.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      if (!active) return
      if (e.pointerType === 'touch') {
        touchIds.add(e.pointerId)
        if (touchIds.size > 1) {
          /* 第二根手指落下：立刻让渡给 zoom.ts 的捏合缩放，停止单指滚动并释放捕获 */
          if (fingerScroll) capturePointer(fingerScroll.id, false)
          fingerScroll = null
        }
      }
      if (activePointer !== null) return
      /* 检测到手写笔首次落笔时自动开启仅笔写（Excalidraw penMode 的做法），本会话只自动开一次，不跟用户手动开关抢 */
      if (e.pointerType === 'pen' && !penOnly && !penAutoHandled) {
        penAutoHandled = true
        setPenOnly(true)
        showToast('检测到手写笔，已开启仅笔写：手指滚动页面')
      }
      /* 仅笔写模式：手指不落笔，改为手动滚窗口（touch-action 保持 none，否则 pan-y 会把笔的拖动当滚动取消，
         W3C pointerevents#203 已确认 touch-action 无法表达「笔写、手指滚」）。橡皮除外，手指仍可点擦。 */
      if (penOnly && (tool === 'pen' || tool === 'highlighter') && e.pointerType === 'touch') {
        if (touchIds.size > 1) return
        fingerScroll = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY }
        capturePointer(e.pointerId, true)
        return
      }
      activePointer = e.pointerId
      if (tool === 'select') {
        e.preventDefault()
        capturePointer(e.pointerId, true)
        selectDown(e, svgPoint(e))
        return
      }
      if (tool === 'eraser') {
        const point = svgPoint(e)
        eraseAtPoint(point.x, point.y)
        return
      }
      e.preventDefault()
      capturePointer(e.pointerId, true)
      const point = svgPoint(e)
      const block = blockAt(point.x, point.y)
      const node = blocks()[block]
      anchor = { x: node?.offsetLeft ?? 0, y: node?.offsetTop ?? 0 }
      const drawTool: 'pen' | 'highlighter' = tool === 'highlighter' ? 'highlighter' : 'pen'
      current = {
        id: strokeId(),
        block,
        color: toolColors[drawTool],
        size: drawTool === 'highlighter' ? HIGHLIGHTER_SIZES[sizeIdx] : SIZES[sizeIdx],
        kind: drawTool,
        realPressure: e.pointerType === 'pen',
        points: [[point.x - anchor.x, point.y - anchor.y, e.pressure || 0.5]]
      }
      currentPath = strokePath(current, true)
      svg.append(currentPath)
    },
    { signal }
  )

  svg.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (!active) return
      if (fingerScroll && e.pointerId === fingerScroll.id) {
        if (scrollContainer) {
          scrollContainer.scrollTop += fingerScroll.lastY - e.clientY
          scrollContainer.scrollLeft += fingerScroll.lastX - e.clientX
        } else {
          window.scrollBy(0, fingerScroll.lastY - e.clientY)
          /* 扩页后的横向空白区同样由手指平移抵达 */
          const cell = paper.closest('.md-zoom-scroll') as HTMLElement | null
          if (cell) cell.scrollLeft += fingerScroll.lastX - e.clientX
        }
        fingerScroll.lastX = e.clientX
        fingerScroll.lastY = e.clientY
        return
      }
      if (e.pointerId !== activePointer) return
      if (selSession) {
        const point = svgPoint(e)
        if (selSession.mode === 'band') {
          selSession.cur = point
          if (bandRect) {
            bandRect.setAttribute('x', String(Math.min(selSession.start.x, point.x)))
            bandRect.setAttribute('y', String(Math.min(selSession.start.y, point.y)))
            bandRect.setAttribute('width', String(Math.abs(point.x - selSession.start.x)))
            bandRect.setAttribute('height', String(Math.abs(point.y - selSession.start.y)))
          }
        } else {
          applyTransform(point)
        }
        return
      }
      if (tool === 'eraser') {
        if (e.buttons) {
          const point = svgPoint(e)
          eraseAtPoint(point.x, point.y)
        }
        return
      }
      if (!current || !currentPath) return
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e]
      let changed = false
      for (const ev of events.length ? events : [e]) {
        const point = svgPoint(ev)
        const rel: Pt = [point.x - anchor.x, point.y - anchor.y, ev.pressure || 0.5]
        const last = current.points[current.points.length - 1]
        if (!last || Math.hypot(rel[0] - last[0], rel[1] - last[1]) > 1.2) {
          current.points.push(rel)
          changed = true
        }
      }
      if (changed) updatePath(currentPath, current, true)
    },
    { signal }
  )

  const finish = (e?: PointerEvent): void => {
    if (e && e.pointerType === 'touch') touchIds.delete(e.pointerId)
    if (e && fingerScroll && e.pointerId === fingerScroll.id) {
      fingerScroll = null
      return
    }
    if (e && activePointer !== null && e.pointerId !== activePointer) return
    activePointer = null
    if (selSession) {
      const session = selSession
      selSession = null
      if (session.mode === 'band') {
        bandRect?.remove()
        bandRect = null
        const x1 = Math.min(session.start.x, session.cur.x), x2 = Math.max(session.start.x, session.cur.x)
        const y1 = Math.min(session.start.y, session.cur.y), y2 = Math.max(session.start.y, session.cur.y)
        selection = new Set(
          strokes
            .filter((s) => {
              const b = strokeBBox(s)
              return b && b.maxX >= x1 && b.minX <= x2 && b.maxY >= y1 && b.minY <= y2
            })
            .map((s) => s.id)
        )
      } else if (session.changed) {
        persist()
      }
      renderSelection()
      return
    }
    if (!current) return
    const done = current
    current = null
    currentPath?.remove()
    currentPath = null
    const finished = done.points.length === 1 ? dotifyStroke(done) : done
    strokes = [...strokes, finished]
    persist()
    /* 增量追加新笔画，不全量 redraw（笔画多时全量重绘在落笔结束瞬间会顿） */
    syncSize()
    svg.append(strokePath(finished, false))
    /* 写到纸面下沿附近自动向下扩页（GoodNotes 无限纸面的做法：写满就长高） */
    const maxY = Math.max(...absPoints(finished).map((p) => p[1]))
    if (maxY > paper.clientHeight - 140 && expand.b < 12800) {
      expand = { ...expand, b: Math.min(expand.b + 640, 12800) }
      saveExpand(docId, expand)
      applyExpand()
      redraw()
    }
  }
  svg.addEventListener('pointerup', (e: PointerEvent) => finish(e), { signal })
  svg.addEventListener('pointercancel', (e: PointerEvent) => finish(e), { signal })

  /* ── 工具条 ── */
  const savedLabel = el('span', { class: 'md-ink-saved', text: strokes.length ? '已保存' : '' })

  const selectBtn = button('选择', { size: 's', onclick: () => setTool('select') })
  const penBtn = button('钢笔', { size: 's', className: 'on', onclick: () => setTool('pen') })
  const highlighterBtn = button('荧光笔', { size: 's', onclick: () => setTool('highlighter') })
  const eraserBtn = button('橡皮', { size: 's', onclick: () => setTool('eraser') })
  const activeDrawTool = (): 'pen' | 'highlighter' => (tool === 'highlighter' ? 'highlighter' : 'pen')
  function syncSwatches(): void {
    const current = toolColors[activeDrawTool()]
    swatches.forEach((node) => node.classList.toggle('on', node.dataset.color === current))
  }
  function setTool(next: Tool): void {
    tool = next
    selectBtn.classList.toggle('on', next === 'select')
    penBtn.classList.toggle('on', next === 'pen')
    highlighterBtn.classList.toggle('on', next === 'highlighter')
    eraserBtn.classList.toggle('on', next === 'eraser')
    svg.classList.toggle('erasing', next === 'eraser')
    svg.classList.toggle('selecting', next === 'select')
    syncSwatches()
    renderSelection()
  }

  const swatches = COLORS.map((value) => {
    const swatch = button('', {
      size: 's',
      className: 'md-ink-swatch',
      onclick: () => {
        toolColors[activeDrawTool()] = value
        syncSwatches()
      }
    })
    swatch.dataset.color = value
    swatch.style.background = value
    swatch.setAttribute('aria-label', `墨色 ${value}`)
    return swatch
  })
  syncSwatches()

  const thinBtn = button('细', { size: 's', className: 'on', onclick: () => setSize(0) })
  const thickBtn = button('粗', { size: 's', onclick: () => setSize(1) })
  function setSize(next: number): void {
    sizeIdx = next
    thinBtn.classList.toggle('on', next === 0)
    thickBtn.classList.toggle('on', next === 1)
  }

  const penOnlyBtn = button('仅笔写', {
    size: 's',
    className: penOnly ? 'on' : '',
    onclick: () => {
      penAutoHandled = true
      setPenOnly(!penOnly)
    }
  })
  function setPenOnly(on: boolean): void {
    penOnly = on
    penOnlyBtn.classList.toggle('on', on)
    paper.classList.toggle('penonly', on)
    try {
      localStorage.setItem(PENONLY_KEY, on ? '1' : '0')
    } catch {
      /* 忽略 */
    }
    if (on) showToast('仅笔写已开：手指滚动页面，手写笔和鼠标落笔')
  }

  const delBtn = button('删除选中', { size: 's', variant: 'ghost', onclick: () => deleteSelected() })
  const dupBtn = button('复制一份', { size: 's', onclick: () => duplicateSelected() })
  delBtn.hidden = true
  dupBtn.hidden = true
  function syncSelButtons(): void {
    const has = selection.size > 0
    delBtn.hidden = !has
    dupBtn.hidden = !has
  }

  window.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (!active || tool !== 'select' || !selection.size) return
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      e.preventDefault()
      deleteSelected()
    },
    { signal }
  )

  const tray = el('div', { class: 'md-ink-more', hidden: true })
  const moreBtn = button('更多', {
    size: 's',
    variant: 'quiet',
    className: 'md-ink-more-btn',
    onclick: () => setTrayOpen(Boolean(tray.hidden))
  })
  moreBtn.setAttribute('aria-expanded', 'false')
  function setTrayOpen(open: boolean): void {
    tray.hidden = !open
    moreBtn.classList.toggle('on', open)
    moreBtn.setAttribute('aria-expanded', String(open))
    moreBtn.textContent = open ? '收起' : '更多'
  }

  tray.append(
    selectBtn,
    el('span', { class: 'md-ink-sep' }),
    thinBtn,
    thickBtn,
    penOnlyBtn,
    el('span', { class: 'md-ink-sep' }),
    button('左扩', { size: 's', className: 'md-ink-expand', onclick: () => expandBy('l') }),
    button('右扩', { size: 's', className: 'md-ink-expand', onclick: () => expandBy('r') }),
    button('上扩', { size: 's', className: 'md-ink-expand', onclick: () => expandBy('t') }),
    button('下扩', { size: 's', className: 'md-ink-expand', onclick: () => expandBy('b') }),
    button('收起扩页', { size: 's', variant: 'ghost', className: 'md-ink-expand', onclick: () => resetExpand() })
  )

  const primary = el(
    'div',
    { class: 'md-ink-primary' },
    penBtn,
    highlighterBtn,
    eraserBtn,
    el('span', { class: 'md-ink-sep' }),
    ...swatches,
    el('span', { class: 'md-ink-sep' }),
    button('撤销', {
      size: 's',
      onclick: () => {
        if (!strokes.length) return
        strokes = strokes.slice(0, -1)
        persist()
        redraw()
      }
    }),
    button('清空', {
      size: 's',
      variant: 'ghost',
      onclick: () =>
        confirmAction({
          title: '清空手写笔记',
          message: '这篇文档上的全部手写笔迹都会被删除，确定继续？',
          onConfirm: () => {
            strokes = []
            persist()
            redraw()
          }
        })
    }),
    delBtn,
    dupBtn,
    savedLabel,
    moreBtn,
    button('完成', { size: 's', variant: 'solid', onclick: () => setActive(false) })
  )

  const bar = el('div', { class: 'md-ink-bar md-side-solid' }, primary, tray)
  bar.hidden = true

  function setActive(on: boolean): void {
    active = on
    paper.classList.toggle('ink-on', on)
    paper.classList.toggle('penonly', on && penOnly)
    bar.hidden = !on
    if (on) redraw()
    else {
      setTrayOpen(false)
      fingerScroll = null
      touchIds.clear()
      if (current) finish()
    }
    onActiveChange?.(on)
  }

  const observer = new ResizeObserver(() => {
    applyExpand()
    if (strokes.length || current) redraw()
    else syncSize()
  })
  observer.observe(paper)

  redraw()

  return {
    bar,
    isActive: () => active,
    isPenOnly: () => penOnly,
    setActive,
    count: () => strokes.length,
    dispose: () => {
      ac.abort()
      observer.disconnect()
      svg.remove()
      bar.remove()
    }
  }
}
