/** Markdown 文内搜索：按正文块过滤，点击结果滚动到原文并短暂高亮。 */
import { el } from '../../core/dom'
import { button, openPanel } from '../../core/ui'

type Entry = { node: HTMLElement; text: string; lower: string }

const MAX_HITS = 80

function excerpt(text: string, lower: string, q: string): DocumentFragment {
  const frag = document.createDocumentFragment()
  const hit = lower.indexOf(q)
  if (hit < 0) {
    frag.append(text.slice(0, 110))
    return frag
  }
  const start = Math.max(0, hit - 26)
  const end = Math.min(text.length, hit + q.length + 70)
  if (start > 0) frag.append('…')
  frag.append(text.slice(start, hit))
  frag.append(el('mark', { text: text.slice(hit, hit + q.length) }))
  frag.append(text.slice(hit + q.length, end))
  if (end < text.length) frag.append('…')
  return frag
}

export function openMarkdownSearchPanel(paper: HTMLElement, title: string): void {
  const entries: Entry[] = []
  const nodes = paper.querySelectorAll<HTMLElement>('p, li, h1, h2, h3, h4, h5, h6, blockquote, td, th')
  nodes.forEach((node) => {
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim()
    if (text) entries.push({ node, text, lower: text.toLowerCase() })
  })

  let close: () => void = () => undefined
  const input = el('input', {
    class: 'md-search-input',
    type: 'search',
    placeholder: '搜索全文…',
    'aria-label': '搜索全文'
  })
  const count = el('p', { class: 'md-search-count' })
  const list = el('div', { class: 'md-search-list' })
  let timer = 0

  const render = (): void => {
    const raw = input.value.trim()
    const q = raw.toLowerCase()
    list.replaceChildren()
    if (!q) {
      count.textContent = `共 ${entries.length} 段`
      list.append(el('p', { class: 'md-search-hint', text: '输入关键词搜索本篇文档。' }))
      return
    }
    const hits: Entry[] = []
    let total = 0
    for (const entry of entries) {
      if (!entry.lower.includes(q)) continue
      total += 1
      if (hits.length < MAX_HITS) hits.push(entry)
    }
    count.textContent = total ? `找到 ${total} 段${total > hits.length ? `（显示前 ${hits.length} 条）` : ''}` : '没有找到匹配的段落'
    for (const entry of hits) {
      const item = button('', {
        variant: 'quiet',
        size: 's',
        className: 'md-search-hit',
        onclick: () => {
          close()
          entry.node.classList.add('md-search-on')
          entry.node.scrollIntoView({ block: 'center', behavior: 'smooth' })
          window.setTimeout(() => entry.node.classList.remove('md-search-on'), 1600)
        }
      })
      item.append(
        el('span', { class: 'md-search-meta', text: entry.node.tagName.toLowerCase() }),
        el('span', { class: 'md-search-snippet' }, excerpt(entry.text, entry.lower, q))
      )
      list.append(item)
    }
    if (!hits.length) list.append(el('p', { class: 'md-search-hint', text: `没有找到包含「${raw}」的段落。` }))
  }

  input.addEventListener('input', () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(render, 100)
  })
  render()
  close = openPanel({
    title: '搜索全文',
    subtitle: title,
    body: el('div', { class: 'md-search-panel' }, input, count, list),
    footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
  })
  window.setTimeout(() => {
    input.focus()
    input.select()
  }, 30)
}
