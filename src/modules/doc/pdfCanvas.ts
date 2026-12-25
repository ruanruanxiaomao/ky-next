/**
 * PDF 原版面视图：pdf.js 渲染高 DPR Canvas + 透明文本层（可划词引用），
 * 只挂载可见页 ±1 页，离开视口释放 Canvas；不改动逐句精读的数据模型。
 */
import { el } from '../../core/dom'
import { button } from '../../core/ui'
import { getDocument, GlobalWorkerOptions, renderTextLayer } from 'pdfjs-dist'
import type { PDFPageProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url'

GlobalWorkerOptions.workerSrc = workerUrl

type PageRender = { token: number; task?: ReturnType<PDFPageProxy['render']> }

export type PdfCanvasView = {
  scroll: HTMLElement
  pages: HTMLElement
  controls: HTMLElement
  pageCount: number
  currentPage: () => number
  goToPage: (page: number) => void
  dispose: () => void
}

export async function createPdfCanvasView(
  bytes: Uint8Array,
  onPageChange?: (page: number) => void,
  opts?: { pinchEnabled?: () => boolean }
): Promise<PdfCanvasView> {
  const task = getDocument({ data: bytes })
  const pdf = await task.promise
  const pageCount = pdf.numPages
  const firstPage = await pdf.getPage(1)
  const firstViewport = firstPage.getViewport({ scale: 1 })
  const pageRatio = firstViewport.height / (firstViewport.width || 612)

  const scroll = el('div', { class: 'pdf-canvas-scroll', tabindex: 0 })
  const pages = el('div', { class: 'pdf-pages' })
  scroll.append(pages)
  const holders: HTMLElement[] = []
  for (let i = 0; i < pageCount; i += 1) {
    const holder = el('div', { class: 'pdf-page', 'data-page': String(i + 1) })
    holders.push(holder)
    pages.append(holder)
  }

  const ac = new AbortController()
  let disposed = false
  let renderToken = 0
  let raf = 0
  let lastPage = 0
  let lastWidth = 0
  let resizeTimer = 0
  const rendered = new Map<number, PageRender>()
  let wanted = new Set<number>()
  let zoomScale = 1
  const pctLabel = el('button', {
    class: 'pdf-zoom-pct',
    type: 'button',
    title: '点击恢复 100%',
    text: '100%'
  })
  pctLabel.addEventListener('click', () => applyZoom(1), { signal: ac.signal })
  const controls = el(
    'div',
    { class: 'pdf-zoom-pill' },
    button('−', { size: 's', variant: 'ghost', className: 'pdf-zoom-btn', onclick: () => applyZoom(zoomScale - 0.25), title: '缩小' }),
    pctLabel,
    button('+', { size: 's', variant: 'ghost', className: 'pdf-zoom-btn', onclick: () => applyZoom(zoomScale + 0.25), title: '放大' })
  )

  function applyZoom(next: number): void {
    const clamped = Math.min(3, Math.max(0.75, Math.round(next * 100) / 100))
    if (clamped === zoomScale) return
    const saved = currentPage()
    zoomScale = clamped
    pctLabel.textContent = `${Math.round(zoomScale * 100)}%`
    scroll.classList.toggle('zoomed', zoomScale > 1)
    renderToken += 1
    for (const index of Array.from(rendered.keys())) disposePage(index)
    lastWidth = 0
    sizeHolders(scroll.clientWidth || window.innerWidth)
    wanted = new Set()
    goTo(saved)
  }

  function sizeHolders(width: number): void {
    const inner = Math.min(840, Math.max(320, width - 32)) * zoomScale
    for (const holder of holders) {
      holder.style.width = `${Math.round(inner)}px`
      holder.style.height = `${Math.round(inner * pageRatio)}px`
    }
  }

  function goTo(page: number): void {
    const index = Math.max(0, Math.min(pageCount - 1, Math.floor(page) - 1))
    const holder = holders[index]
    if (!holder) return
    scroll.scrollTop = holder.offsetTop
    schedule()
  }

  function relayout(): void {
    const saved = currentPage()
    renderToken += 1
    for (const index of Array.from(rendered.keys())) disposePage(index)
    lastWidth = scroll.clientWidth
    sizeHolders(lastWidth)
    wanted = new Set()
    goTo(saved)
  }

  const currentPage = (): number => {
    if (scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 4) return pageCount
    const offset = scroll.scrollTop + 40
    let found = 0
    holders.forEach((holder, index) => {
      if (holder.offsetTop <= offset) found = index
    })
    return found + 1
  }

  function disposePage(index: number): void {
    const state = rendered.get(index)
    if (!state) return
    try {
      state.task?.cancel()
    } catch {
      /* 已完成的渲染无需取消 */
    }
    const holder = holders[index]
    if (holder) holder.replaceChildren()
    rendered.delete(index)
  }

  async function renderPage(index: number): Promise<void> {
    const holder = holders[index]
    if (!holder || rendered.has(index)) return
    const token = renderToken
    const state: PageRender = { token }
    rendered.set(index, state)
    const dropCurrent = (): void => {
      if (rendered.get(index)?.token === token) rendered.delete(index)
    }
    const stale = (): boolean => disposed || token !== renderToken || !wanted.has(index)
    try {
      const page = await pdf.getPage(index + 1)
      if (stale()) {
        dropCurrent()
        return
      }
      const base = page.getViewport({ scale: 1 })
      const cssWidth = Math.max(320, scroll.clientWidth - 32) * zoomScale
      const cssScale = cssWidth / (base.width || 612)
      const cssViewport = page.getViewport({ scale: cssScale })
      holder.style.height = `${cssViewport.height}px`

      /* 高 DPR 渲染：Canvas 像素按设备像素比放大，CSS 尺寸仍按布局像素 */
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const deviceViewport = page.getViewport({ scale: cssScale * dpr })
      const canvas = document.createElement('canvas')
      canvas.className = 'pdf-page-canvas'
      canvas.width = Math.max(1, Math.floor(deviceViewport.width))
      canvas.height = Math.max(1, Math.floor(deviceViewport.height))
      canvas.style.width = `${cssViewport.width}px`
      canvas.style.height = `${cssViewport.height}px`
      const layer = el('div', { class: 'textLayer pdf-text-layer' })
      holder.replaceChildren(canvas, layer)
      const context = canvas.getContext('2d')
      if (!context) {
        dropCurrent()
        return
      }
      const renderTask = page.render({ canvasContext: context, viewport: deviceViewport })
      state.task = renderTask
      await renderTask.promise
      if (stale()) return
      const content = await page.getTextContent()
      if (stale()) return
      await renderTextLayer({ textContentSource: content, container: layer, viewport: cssViewport })
    } catch {
      dropCurrent()
    }
  }

  function update(): void {
    if (disposed) return
    const width = scroll.clientWidth
    if (lastWidth && Math.abs(width - lastWidth) > 4) {
      if (!resizeTimer) resizeTimer = window.setTimeout(() => {
        resizeTimer = 0
        relayout()
      }, 150)
      return
    }
    if (!lastWidth) {
      lastWidth = width
      sizeHolders(width)
    }
    const top = scroll.scrollTop - scroll.clientHeight
    const bottom = scroll.scrollTop + scroll.clientHeight * 2
    const next = new Set<number>()
    holders.forEach((holder, index) => {
      if (holder.offsetTop + holder.offsetHeight >= top && holder.offsetTop <= bottom) next.add(index)
    })
    wanted = next
    for (const index of Array.from(rendered.keys())) {
      if (!wanted.has(index)) disposePage(index)
    }
    for (const index of wanted) void renderPage(index)
    const page = currentPage()
    if (page !== lastPage) {
      lastPage = page
      onPageChange?.(page)
    }
  }

  const schedule = (): void => {
    if (disposed || raf) return
    raf = window.requestAnimationFrame(() => {
      raf = 0
      update()
    })
  }
  scroll.addEventListener('scroll', schedule, { passive: true, signal: ac.signal })
  window.addEventListener('resize', schedule, { signal: ac.signal })
  scroll.addEventListener(
    'wheel',
    (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      applyZoom(zoomScale + (event.deltaY < 0 ? 0.15 : -0.15))
    },
    { passive: false, signal: ac.signal }
  )
  let pinch: { startDist: number; startScale: number } | null = null
  let pinchTarget = 1
  let pinchRaf = 0
  scroll.addEventListener(
    'touchstart',
    (event: TouchEvent) => {
      if (event.touches.length !== 2 || !(opts?.pinchEnabled?.() ?? true)) return
      const [a, b] = [event.touches[0], event.touches[1]]
      pinch = {
        startDist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
        startScale: zoomScale
      }
      pinchTarget = zoomScale
    },
    { passive: true, signal: ac.signal }
  )
  scroll.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      if (!pinch || event.touches.length < 2) return
      event.preventDefault()
      const [a, b] = [event.touches[0], event.touches[1]]
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)
      if (pinch.startDist <= 0) return
      /* 捏合只记录目标比例并合帧重绘，避免每个 touchmove 都清空重画整页 */
      pinchTarget = Math.min(3, Math.max(0.75, Math.round(((pinch.startScale * dist) / pinch.startDist) * 100) / 100))
      pctLabel.textContent = `${Math.round(pinchTarget * 100)}%`
      if (pinchRaf) return
      pinchRaf = window.requestAnimationFrame(() => {
        pinchRaf = 0
        applyZoom(pinchTarget)
      })
    },
    { passive: false, signal: ac.signal }
  )
  const endPinch = (event: TouchEvent): void => {
    if (event.touches.length >= 2) return
    if (pinchRaf) {
      window.cancelAnimationFrame(pinchRaf)
      pinchRaf = 0
      applyZoom(pinchTarget)
    }
    pinch = null
  }
  scroll.addEventListener('touchend', endPinch, { passive: true, signal: ac.signal })
  scroll.addEventListener('touchcancel', endPinch, { passive: true, signal: ac.signal })
  const observer = new ResizeObserver(schedule)
  observer.observe(scroll)
  /* 挂载前先按近似宽度预设页高，让紧接着的 goToPage 不会按 320px 假高度跳页 */
  sizeHolders(scroll.clientWidth || window.innerWidth)
  schedule()

  return {
    scroll,
    pages,
    controls,
    pageCount,
    currentPage,
    goToPage: goTo,
    dispose() {
      if (disposed) return
      disposed = true
      renderToken += 1
      ac.abort()
      if (raf) window.cancelAnimationFrame(raf)
      if (pinchRaf) window.cancelAnimationFrame(pinchRaf)
      if (resizeTimer) window.clearTimeout(resizeTimer)
      observer.disconnect()
      for (const index of Array.from(rendered.keys())) disposePage(index)
      controls.remove()
      void task.destroy()
      scroll.remove()
    }
  }
}
