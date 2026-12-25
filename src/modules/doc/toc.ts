/** 文档精读目录面板：PDF/EPUB 通用的标题列表、搜索、跳页直达与当前项高亮。 */
import { el } from '../../core/dom'
import { button, openPanel } from '../../core/ui'
import type { DocKind, DocTocItem } from './model'

export function openDocTocPanel(options: {
  items: DocTocItem[]
  kind: DocKind
  parsedPages: number
  chapters: number
  currentView: number
  onSelect: (view: number) => void
  onJump: (unit: number) => boolean
}): void {
  const { items, kind, currentView } = options
  let close: () => void = () => undefined
  const list = el('div', { class: 'doc-toc-list' })

  /* 连续多个书签可能指向同一页：取最后一个 view <= 当前页的条目作为当前项 */
  let activeIndex = -1
  items.forEach((item, index) => {
    if (item.view <= currentView) activeIndex = index
  })

  const renderItems = (keyword = ''): void => {
    list.replaceChildren()
    const q = keyword.trim().toLowerCase()
    let shown = 0
    items.forEach((item, index) => {
      if (q && !item.label.toLowerCase().includes(q)) return
      shown += 1
      const level = item.level && item.level > 1 ? ` lv${Math.min(item.level, 3)}` : ''
      list.append(
        button(item.label, {
          variant: 'quiet',
          size: 's',
          className: `doc-toc-item${level}${index === activeIndex ? ' on' : ''}`,
          onclick: () => {
            close()
            options.onSelect(item.view)
          }
        })
      )
    })
    if (!shown) list.append(el('p', { class: 'doc-toc-empty', text: '没有匹配的目录' }))
  }

  let searchInput: HTMLInputElement | null = null
  if (items.length > 20) {
    searchInput = el('input', {
      class: 'doc-toc-search',
      type: 'search',
      placeholder: '搜索目录…',
      'aria-label': '搜索目录'
    })
    searchInput.addEventListener('input', () => renderItems(searchInput?.value || ''))
  }
  renderItems()

  const total = kind === 'pdf' ? options.parsedPages : options.chapters
  const unitName = kind === 'pdf' ? '页' : '章'
  const unitWord = kind === 'pdf' ? '页码' : '章节'
  let jumpWrap: HTMLElement | null = null
  if (total > 0) {
    const input = el('input', {
      class: 'doc-toc-search doc-toc-jump-input',
      type: 'number',
      inputmode: 'numeric',
      min: '1',
      max: String(total),
      placeholder: `输入${unitWord} 1–${total}`,
      'aria-label': `输入${unitWord}直达`
    })
    const error = el('p', { class: 'doc-toc-jump-error' })
    input.addEventListener('input', () => {
      error.textContent = ''
    })
    const submit = (): void => {
      const value = Number(input.value)
      if (!Number.isInteger(value) || value < 1 || value > total) {
        error.textContent = `请输入 1–${total} 之间的${unitWord}`
        return
      }
      if (options.onJump(value)) {
        close()
      } else {
        error.textContent = `没有找到第 ${value} ${unitName}`
      }
    }
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return
      event.preventDefault()
      submit()
    })
    jumpWrap = el(
      'div',
      { class: 'doc-toc-jump-wrap' },
      el('div', { class: 'doc-toc-jump' }, input, button('跳转', { variant: 'primary', size: 's', onclick: submit })),
      error
    )
  }

  close = openPanel({
    title: '目录',
    subtitle: kind === 'pdf' ? `共 ${items.length} 篇 · ${options.parsedPages} 页` : `共 ${options.chapters} 章`,
    body: el('div', { class: 'doc-toc-panel' }, jumpWrap, searchInput, list),
    footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
  })
}
