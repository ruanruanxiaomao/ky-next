/**
 * 沉浸专注模式：阅读精读、文档精读、KY 查看器通过根节点 data-focus 隐藏顶栏。
 * 切换时按顶栏实际高度补偿滚动，避免正文在视口里跳一下。
 */
let active = false
const listeners = new Set<(on: boolean) => void>()

function setFocusMode(on: boolean): void {
  if (active === on) return
  const topbar = document.querySelector<HTMLElement>('.topbar')
  const before = topbar?.getBoundingClientRect().height ?? 0
  active = on
  document.documentElement.dataset.focus = on ? '1' : '0'
  const after = on ? 0 : (topbar?.getBoundingClientRect().height ?? 0)
  const delta = after - before
  if (delta !== 0) window.scrollBy({ top: delta, behavior: 'auto' })
  for (const listener of listeners) listener(active)
}

export function toggleFocusMode(): void {
  setFocusMode(!active)
}

export function leaveFocusMode(): void {
  if (active) setFocusMode(false)
}

export function onFocusChange(listener: (on: boolean) => void): () => void {
  listeners.add(listener)
  listener(active)
  return () => {
    listeners.delete(listener)
  }
}

/** 全页只初始化一次：专注中按 Esc 退出（有弹层时先交给弹层关闭）。 */
export function initFocusMode(): void {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !active) return
    if (document.querySelector('.overlay')) return
    setFocusMode(false)
  })
}
