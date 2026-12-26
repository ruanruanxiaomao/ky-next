import { el } from './dom'

/* 普通按钮的唯一工厂：页面里不要再手写 <button> 样式 */
type ButtonVariant = 'primary' | 'solid' | 'ghost' | 'quiet' | 'plain'
type ButtonSize = 's' | 'm'

type ButtonOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  title?: string
  disabled?: boolean
  className?: string
  onclick?: (event: MouseEvent) => void
}

export function button(label: string, options: ButtonOptions = {}): HTMLButtonElement {
  const classes = ['btn']
  if (options.variant && options.variant !== 'plain') classes.push(options.variant)
  if (options.size === 's') classes.push('s')
  if (options.className) classes.push(options.className)
  const node = el('button', { class: classes.join(' '), type: 'button', text: label })
  if (options.title) node.title = options.title
  if (options.disabled) {
    node.disabled = true
    node.classList.add('is-disabled')
  }
  if (options.onclick) node.addEventListener('click', options.onclick)
  return node
}

/* 弹层的唯一实现：全 App 同一套头部 / 关闭 / 圆角 / 宽度 / 关闭方式 */
type PanelOptions = {
  title: string
  subtitle?: string
  body: Node
  footer?: Node[]
  size?: 'm' | 'l' | 'full'
}

let currentPanel: { destroy: () => void } | null = null

export function closePanel(): void {
  currentPanel?.destroy()
}

/* 二次确认：批量删除等不可撤销操作统一走这里 */
type ConfirmOptions = {
  title: string
  subtitle?: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
}

export function confirmAction(options: ConfirmOptions): void {
  let close: () => void = () => undefined
  close = openPanel({
    title: options.title,
    subtitle: options.subtitle,
    body: el('p', { text: options.message }),
    footer: [
      button(options.confirmLabel || '删除', {
        variant: 'solid',
        onclick: () => {
          close()
          options.onConfirm()
        }
      }),
      button('取消', { variant: 'ghost', onclick: () => close() })
    ]
  })
}

let panelSeq = 0

export function openPanel(options: PanelOptions): () => void {
  closePanel()
  const previousOverflow = document.body.style.overflow
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const titleId = `panel-title-${++panelSeq}`
  const overlay = el('div', {
    class: 'overlay',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId
  })
  const extra = options.size === 'l' ? ' l' : options.size === 'full' ? ' full' : ''
  const panel = el('div', { class: `panel${extra}`, tabindex: '-1' })
  const focusables = (): HTMLElement[] =>
    Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((node) => node.getClientRects().length > 0)
  let finished = false
  let closing = false
  let closeTimer = 0
  let handle: { destroy: () => void } | null = null

  const finish = (): void => {
    if (finished) return
    finished = true
    window.clearTimeout(closeTimer)
    overlay.remove()
    document.body.style.overflow = previousOverflow
    document.removeEventListener('keydown', onKey)
    if (handle && currentPanel === handle) currentPanel = null
    /* 不在触摸设备上把焦点还给输入框，避免关闭弹层时误弹系统键盘 */
    const touchLike = window.matchMedia('(hover: none), (pointer: coarse)').matches
    const canRestore =
      !!opener &&
      opener.isConnected &&
      !(touchLike && (opener.matches('input, textarea, select') || opener.isContentEditable))
    if (opener && canRestore) opener.focus({ preventScroll: true })
  }
  const destroy = (): void => {
    closing = true
    finish()
  }
  handle = { destroy }

  const close = (): void => {
    if (finished || closing) return
    closing = true
    /* 第一帧就阻止连点误触并解绑按键，动画结束或兜底计时后再移除 DOM */
    overlay.classList.add('closing')
    overlay.style.pointerEvents = 'none'
    document.removeEventListener('keydown', onKey)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    closeTimer = window.setTimeout(finish, 150)
  }
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      close()
      return
    }
    if (event.key !== 'Tab') return
    const items = focusables()
    if (items.length === 0) {
      event.preventDefault()
      panel.focus({ preventScroll: true })
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement as HTMLElement | null
    if (event.shiftKey && (active === first || !panel.contains(active))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
      event.preventDefault()
      first.focus()
    }
  }

  const head = el(
    'div',
    { class: 'panel-head' },
    el(
      'div',
      {},
      el('h3', { id: titleId, class: 'panel-title', text: options.title }),
      options.subtitle ? el('p', { class: 'panel-sub', text: options.subtitle }) : null
    ),
    el('button', {
      class: 'panel-close',
      type: 'button',
      text: '×',
      'aria-label': '关闭',
      onclick: close
    })
  )

  const body = el('div', { class: 'panel-body' })
  body.append(options.body)
  panel.append(head, body)

  if (options.footer?.length) {
    const foot = el('div', { class: 'panel-foot' })
    foot.append(...options.footer)
    panel.append(foot)
  }

  overlay.append(panel)
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close()
  })
  document.addEventListener('keydown', onKey)
  document.body.append(overlay)
  document.body.style.overflow = 'hidden'
  currentPanel = handle
  const initialFocus = focusables()[0] ?? panel
  initialFocus.focus({ preventScroll: true })
  return close
}
