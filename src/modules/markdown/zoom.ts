/**
 * Markdown 页面缩放：整页等比放大/缩小，正文与手写笔记相对位置不变。
 *
 * 复用的成熟开源思路（不自创缩放模型）：
 * - @panzoom/panzoom（MIT，timmywil/panzoom）：CSS transform 缩放 + 焦点缩放
 *   （zoom to point）——缩放元素本身，版式逻辑尺寸不变，天然不重排。
 * - tragopan（frameable/tragopan，MIT）：平移交给原生滚动、缩放交给 transform
 *   并补偿容器尺寸，不自建平移层（原生滚动才能保留选区/目录跳转/系统手势）。
 * - pdf.js 查看器 `_centerAtPos` / tldraw 相机模型：缩放后把焦点下的内容点
 *   用「缩放前记录、缩放后恢复」的办法放回原屏幕位置（screenToPage→pageToScreen）。
 * 实现取舍：不用 CSS `zoom` 属性——它在拉伸宽度下会改变布局宽度导致文字重排
 * （实测 Chromium 下 grid 1fr 列内 zoom 越大每行字越少），正好违背本需求；
 * 也不改字号（重排会冲掉按块锚定的手写坐标）。故用 transform + 外层补偿盒：
 * 纸面逻辑宽度冻结在缩放前的列宽，补偿盒占视觉尺寸，多页区靠 .md-layout
 * 横滚 + 窗口纵滚抵达。手写坐标全程在逻辑像素空间，svgPoint 只需除以缩放比，
 * 见 handwrite.ts。
 */
import { el } from '../../core/dom'
import { button } from '../../core/ui'

const ZOOM_KEY = 'kynext_md_zoom_v1'
const MIN_SCALE = 0.5
const MAX_SCALE = 3
/** 按钮步进档位（pdf.js 查看器的步进式缩放），双指捏合/滚轮在此之间连续缩放 */
const STEPS = [0.5, 0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5, 3]

function clampScale(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 1000) / 1000))
}

function loadScale(): number {
  try {
    return clampScale(parseFloat(localStorage.getItem(ZOOM_KEY) || '') || 1)
  } catch {
    return 1
  }
}

/** 当前纸面缩放比；手写层用它把屏幕像素换算回逻辑像素。未缩放/无控件时为 1。 */
export function mdZoomOf(paper: HTMLElement): number {
  const value = Number(paper.dataset.mdZoom)
  return Number.isFinite(value) && value > 0 ? value : 1
}

export type Zoom = {
  controls: HTMLElement
  scale: () => number
  dispose: () => void
}

export function createZoom(
  paper: HTMLElement,
  box: HTMLElement,
  layout: HTMLElement,
  opts: { scroller: HTMLElement; pinchEnabled: () => boolean }
): Zoom {
  const ac = new AbortController()
  const signal = ac.signal
  let scale = loadScale()
  let disposed = false

  const pctLabel = el('button', { class: 'md-zoom-pct', type: 'button', title: '点击恢复 100%' })
  const syncLabel = (): void => {
    pctLabel.textContent = `${Math.round(scale * 100)}%`
    pctLabel.classList.toggle('on', scale !== 1)
  }
  pctLabel.addEventListener(
    'click',
    () => applyZoom(1, viewportCenterFocal()),
    { signal }
  )

  const controls = el(
    'div',
    { class: 'md-zoom-pill md-side-solid' },
    button('−', { size: 's', variant: 'ghost', className: 'md-zoom-btn', onclick: () => stepZoom(-1) }),
    pctLabel,
    button('+', { size: 's', variant: 'ghost', className: 'md-zoom-btn', onclick: () => stepZoom(1) })
  )

  /** 第一列（纸面列）的逻辑宽度：layout 本身不缩放，computed tracks 始终是逻辑像素 */
  function columnWidth(): number {
    try {
      const tracks = getComputedStyle(layout).gridTemplateColumns.split(/\s+/).filter(Boolean)
      const first = parseFloat(tracks[0] || '')
      return Number.isFinite(first) && first > 0 ? first : 0
    } catch {
      return 0
    }
  }

  /**
   * 把当前 scale 落到样式上：纸面宽度冻结在列宽逻辑像素，transform 等比缩放，
   * 补偿盒占视觉尺寸。scale=1 时彻底撤掉（恢复原响应式版式）。
   * 扩页的 min-width 仍由 handwrite.ts 写在 paper 上，clientWidth 自然取大者，
   * 补偿盒按有效宽度走，两条机制不打架。
   */
  function syncBox(): void {
    if (disposed) return
    paper.dataset.mdZoom = String(scale)
    if (scale === 1) {
      if (paper.style.width) paper.style.width = ''
      if (paper.style.transform) paper.style.transform = ''
      if (box.style.width) box.style.width = ''
      if (box.style.height) box.style.height = ''
      opts.scroller.classList.remove('zoomed')
      return
    }
    paper.style.transform = `scale(${scale})`
    const colW = columnWidth()
    if (colW > 0) {
      const frozen = `${Math.round(colW)}px`
      if (paper.style.width !== frozen) paper.style.width = frozen
    }
    const w = paper.clientWidth
    const h = paper.clientHeight
    if (w > 0 && h > 0) {
      const bw = `${Math.round(w * scale)}px`
      const bh = `${Math.round(h * scale)}px`
      if (box.style.width !== bw) box.style.width = bw
      if (box.style.height !== bh) box.style.height = bh
      /* 小于 1 时补偿盒放得进列、靠 margin-inline:auto 居中；大于 1 时只让纸面列横滚，目录列不动 */
      box.classList.toggle('centered', scale < 1)
    }
    opts.scroller.classList.toggle('zoomed', scale > 1)
  }

  /** 焦点：纸面可见区域与视口交集的中心（按钮缩放的焦点，同 pdf.js 按钮缩放居中） */
  function viewportCenterFocal(): { x: number; y: number } {
    const r = paper.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    return {
      x: Math.min(Math.max(cx, 0), window.innerWidth),
      y: Math.min(Math.max(cy, 0), window.innerHeight)
    }
  }

  /**
   * 缩放到 next，并把焦点下的逻辑内容点留在同一屏幕位置。
   * 做法即 pdf.js `_centerAtPos` 的记录—恢复形式：
   * 缩放前把焦点换算成纸面逻辑坐标 q，改缩放后按新比例反推滚动差量。
   */
  function applyZoom(next: number, focal?: { x: number; y: number }): void {
    if (disposed) return
    next = clampScale(next)
    if (next === scale) return
    const anchor = focal ?? viewportCenterFocal()
    const before = paper.getBoundingClientRect()
    const qx = (anchor.x - before.left) / (scale || 1)
    const qy = (anchor.y - before.top) / (scale || 1)
    scale = next
    try {
      localStorage.setItem(ZOOM_KEY, String(scale))
    } catch {
      /* 忽略 */
    }
    syncLabel()
    syncBox()
    if (scale === 1) box.classList.remove('centered')
    /* 读 rectAfter 强制一次同步布局，再恢复焦点 */
    const after = paper.getBoundingClientRect()
    const dx = after.left + qx * scale - anchor.x
    const dy = after.top + qy * scale - anchor.y
    if (Math.abs(dx) > 0.5) opts.scroller.scrollLeft += dx
    if (Math.abs(dy) > 0.5) window.scrollBy(0, dy)
  }

  function stepZoom(dir: 1 | -1): void {
    let target = dir > 0 ? MAX_SCALE : MIN_SCALE
    if (dir > 0) {
      for (const s of STEPS) {
        if (s > scale + 0.001) { target = s; break }
      }
    } else {
      for (let i = STEPS.length - 1; i >= 0; i -= 1) {
        if (STEPS[i] < scale - 0.001) { target = STEPS[i]; break }
      }
    }
    applyZoom(target, viewportCenterFocal())
  }

  /* ── 双指捏合（阅读态）：两根手指同时落在纸面上才接管，单指滚动/选字不受影响。
     手写态不接管（手指可能在落笔/擦拭），该态下用悬浮按钮或滚轮缩放。
     逻辑同 panzoom 的多指针处理：以双指距离比驱动 scale，中点为焦点。 */
  let pinch: { startDist: number; startScale: number; pending: { scale: number; x: number; y: number } | null; raf: number } | null = null
  const pinchPoint = (t: TouchList): { dist: number; x: number; y: number } => {
    const a = t[0]
    const b = t[1]
    return {
      dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2
    }
  }
  paper.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length === 2 && opts.pinchEnabled()) {
        const p = pinchPoint(e.touches)
        if (p.dist > 0) pinch = { startDist: p.dist, startScale: scale, pending: null, raf: 0 }
      }
    },
    { signal, passive: true }
  )
  paper.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (!pinch || e.touches.length < 2) return
      /* 双指期间接管手势：阻止浏览器整页捏合与页面滚动跟随 */
      e.preventDefault()
      const p = pinchPoint(e.touches)
      pinch.pending = { scale: clampScale((pinch.startScale * p.dist) / pinch.startDist), x: p.x, y: p.y }
      if (!pinch.raf) {
        pinch.raf = window.requestAnimationFrame(() => {
          if (!pinch || disposed) return
          pinch.raf = 0
          const job = pinch.pending
          pinch.pending = null
          if (job && job.scale !== scale) applyZoom(job.scale, { x: job.x, y: job.y })
        })
      }
    },
    { signal, passive: false }
  )
  const endPinch = (e: TouchEvent): void => {
    if (e.touches.length < 2) {
      if (pinch?.raf) window.cancelAnimationFrame(pinch.raf)
      pinch = null
    }
  }
  paper.addEventListener('touchend', endPinch, { signal, passive: true })
  paper.addEventListener('touchcancel', endPinch, { signal, passive: true })

  /* ── 桌面：Ctrl/Cmd + 滚轮（触控板捏合即此事件）以光标为焦点缩放 */
  paper.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 0.05 : 0.0016
      applyZoom(scale * Math.exp(-e.deltaY * unit), { x: e.clientX, y: e.clientY })
    },
    { signal, passive: false }
  )

  /* 窗口尺寸变化时第一列宽可能变化（旋转/分屏）：重冻结逻辑宽度并同步补偿盒。
     纸面自身高度变化（图片加载、窗口变化引起的重排、扩页）同理同步盒高。 */
  const syncRaf = (): void => syncBox()
  const layoutObserver = new ResizeObserver(syncRaf)
  layoutObserver.observe(layout)
  const paperObserver = new ResizeObserver(syncRaf)
  paperObserver.observe(paper)

  syncLabel()
  syncBox()

  return {
    controls,
    scale: () => scale,
    dispose: () => {
      disposed = true
      ac.abort()
      layoutObserver.disconnect()
      paperObserver.disconnect()
      if (pinch?.raf) window.cancelAnimationFrame(pinch.raf)
      pinch = null
      delete paper.dataset.mdZoom
      paper.style.width = ''
      paper.style.transform = ''
      box.style.width = ''
      box.style.height = ''
      box.classList.remove('centered')
      opts.scroller.classList.remove('zoomed')
      controls.remove()
    }
  }
}
