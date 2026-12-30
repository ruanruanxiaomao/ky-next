/**
 * 数学页内嵌演草纸：复用 perfect-freehand 压感笔触 + SVG 轮廓渲染。
 * 按题目 id 在当前页面会话的内存 Map 中暂存笔迹，不写入 localStorage；切换题目自动切换草稿。
 */
import { getStroke } from 'perfect-freehand'
import { el } from '../../core/dom'
import { button } from '../../core/ui'

type Pt = [number, number, number]
type Stroke = {
  id: string
  color: string
  size: number
  points: Pt[]
  realPressure: boolean
}

const COLORS = [
  { label: '墨黑', value: '#26221c' },
  { label: '朱砂', value: '#a8503f' },
  { label: '群青', value: '#3f6b8a' }
] as const
const SIZES = [3, 6] as const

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
  return `${result}Z`
}

let seq = 0
function strokeId(): string {
  seq += 1
  return `ms${Date.now().toString(36)}-${seq}`
}

export type Scratchpad = {
  el: HTMLElement
  setQuestion: (id: string) => void
  open: () => void
  close: () => void
  toggle: () => void
  isOpen: () => boolean
  dispose: () => void
}

export function createScratchpad(options: { onOpenChange?: (open: boolean) => void } = {}): Scratchpad {
  const ac = new AbortController()
  const signal = ac.signal
  const store = new Map<string, Stroke[]>()
  let currentId = ''
  let strokes: Stroke[] = []
  let open = false
  let color: string = COLORS[0].value
  let sizeIndex = 0
  let penOnly = false
  let activePointer: number | null = null
  let currentStroke: Stroke | null = null
  let currentPath: SVGPathElement | null = null

  const colorButtons: Array<{ value: string; node: HTMLButtonElement }> = []
  const sizeButtons: Array<{ value: number; node: HTMLButtonElement }> = []

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'math-scratch-svg')
  svg.setAttribute('aria-hidden', 'true')

  const emptyHint = el('p', {
    class: 'math-scratch-hint',
    text: '手写笔或手指在纸上演算，笔迹仅保留在当前会话'
  })
  const board = el('div', { class: 'math-scratch-board' }, svg, emptyHint)

  function syncActiveButtons(): void {
    for (const item of colorButtons) item.node.classList.toggle('on', item.value === color)
    for (const item of sizeButtons) item.node.classList.toggle('on', item.value === SIZES[sizeIndex])
  }

  function getPoint(event: PointerEvent): [number, number, number] | null {
    const rect = board.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const x = Math.min(rect.width, Math.max(0, event.clientX - rect.left))
    const y = Math.min(rect.height, Math.max(0, event.clientY - rect.top))
    const hasPressure = event.pointerType === 'pen' && event.pressure > 0
    return [x, y, hasPressure ? event.pressure : 0.5]
  }

  function syncViewBox(): void {
    const rect = board.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`)
    }
  }

  function updatePath(path: SVGPathElement, stroke: Stroke, live: boolean): void {
    const outline = getStroke(stroke.points, {
      size: stroke.size,
      thinning: 0.5,
      smoothing: 0.5,
      streamline: 0.5,
      simulatePressure: !stroke.realPressure,
      last: !live
    })
    path.setAttribute('d', getSvgPathFromStroke(outline as [number, number][]))
  }

  function strokePath(stroke: Stroke, live: boolean): SVGPathElement {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('class', 'math-scratch-stroke')
    path.setAttribute('fill', stroke.color)
    path.dataset.sid = stroke.id
    updatePath(path, stroke, live)
    return path
  }

  function redraw(): void {
    syncViewBox()
    svg.replaceChildren()
    for (const stroke of strokes) svg.append(strokePath(stroke, false))
    if (currentStroke) svg.append(strokePath(currentStroke, true))
    currentPath = null
    emptyHint.hidden = strokes.length > 0
  }

  function finishStroke(): void {
    if (currentStroke && currentPath) updatePath(currentPath, currentStroke, false)
    activePointer = null
    currentStroke = null
    currentPath = null
  }

  function beginStroke(event: PointerEvent): void {
    if (activePointer !== null) return
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return
    if (penOnly && event.pointerType !== 'pen') return
    if (!currentId) return
    const point = getPoint(event)
    if (!point) return
    event.preventDefault()
    activePointer = event.pointerId
    try {
      board.setPointerCapture(event.pointerId)
    } catch {
      /* 合成事件没有可捕获指针 */
    }
    const stroke: Stroke = {
      id: strokeId(),
      color,
      size: SIZES[sizeIndex],
      points: [point],
      realPressure: event.pointerType === 'pen' && event.pressure > 0
    }
    strokes.push(stroke)
    if (!store.has(currentId)) store.set(currentId, strokes)
    currentStroke = stroke
    currentPath = strokePath(stroke, true)
    svg.append(currentPath)
    emptyHint.hidden = true
  }

  function moveStroke(event: PointerEvent): void {
    if (activePointer !== event.pointerId || !currentStroke || !currentPath) return
    event.preventDefault()
    const samples =
      typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [event]
    let changed = false
    for (const sample of samples.length ? samples : [event]) {
      const point = getPoint(sample)
      if (!point) continue
      const last = currentStroke.points[currentStroke.points.length - 1]
      if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < 0.6) continue
      currentStroke.points.push(point)
      if (sample.pointerType === 'pen' && sample.pressure > 0) currentStroke.realPressure = true
      changed = true
    }
    if (changed) updatePath(currentPath, currentStroke, true)
  }

  function endStroke(event: PointerEvent): void {
    if (activePointer !== event.pointerId) return
    try {
      board.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
    finishStroke()
  }

  board.addEventListener('pointerdown', beginStroke, { signal })
  board.addEventListener('pointermove', moveStroke, { signal })
  board.addEventListener('pointerup', endStroke, { signal })
  board.addEventListener('pointercancel', endStroke, { signal })
  board.addEventListener('lostpointercapture', finishStroke, { signal })

  const toolRow = el('div', { class: 'math-scratch-tools' })
  for (const item of COLORS) {
    const node = button('', {
      size: 's',
      className: 'math-scratch-swatch',
      title: item.label,
      onclick: () => {
        color = item.value
        syncActiveButtons()
      }
    })
    node.setAttribute('aria-label', `${item.label}墨水`)
    node.style.background = item.value
    colorButtons.push({ value: item.value, node })
    toolRow.append(node)
  }
  for (const value of SIZES) {
    const node = button(value === SIZES[0] ? '细' : '粗', {
      size: 's',
      className: 'math-scratch-size',
      onclick: () => {
        sizeIndex = SIZES.indexOf(value)
        syncActiveButtons()
      }
    })
    sizeButtons.push({ value, node })
    toolRow.append(node)
  }
  const penOnlyBox = el('input', { type: 'checkbox', 'aria-label': '仅手写笔' })
  penOnlyBox.addEventListener('change', () => {
    penOnly = penOnlyBox.checked
  })
  toolRow.append(el('label', { class: 'math-scratch-penonly' }, penOnlyBox, '仅手写笔'))

  const undoBtn = button('撤销', {
    size: 's',
    variant: 'quiet',
    onclick: () => {
      if (!strokes.length) return
      finishStroke()
      strokes.pop()
      redraw()
    }
  })
  const clearBtn = button('清空', {
    size: 's',
    variant: 'quiet',
    onclick: () => {
      if (!strokes.length) return
      finishStroke()
      strokes.length = 0
      redraw()
    }
  })
  const closeBtn = button('收起', {
    size: 's',
    variant: 'ghost',
    onclick: () => setOpen(false)
  })

  const head = el(
    'div',
    { class: 'math-scratch-head' },
    el('strong', { text: '演草纸' }),
    el('div', { class: 'math-scratch-head-actions' }, undoBtn, clearBtn, closeBtn)
  )
  const root = el('aside', { class: 'math-scratch-pane', 'aria-label': '演草纸' })
  root.hidden = true
  root.append(head, toolRow, board)
  syncActiveButtons()

  function setOpen(next: boolean): void {
    if (next && !currentId) {
      root.hidden = true
      options.onOpenChange?.(false)
      return
    }
    open = next
    root.hidden = !next
    if (next) {
      window.requestAnimationFrame(() => redraw())
    } else {
      finishStroke()
    }
    options.onOpenChange?.(next)
  }

  const resizeObserver =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          if (open) redraw()
        })
      : null
  resizeObserver?.observe(board)

  return {
    el: root,
    setQuestion(id: string) {
      if (id === currentId) {
        if (open) window.requestAnimationFrame(() => redraw())
        return
      }
      finishStroke()
      currentId = id
      strokes = id ? (store.get(id) ?? []) : []
      if (id && !store.has(id)) store.set(id, strokes)
      if (open) window.requestAnimationFrame(() => redraw())
    },
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    isOpen: () => open,
    dispose() {
      resizeObserver?.disconnect()
      ac.abort()
      store.clear()
    }
  }
}
