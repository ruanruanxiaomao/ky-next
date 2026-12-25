/** 文内搜索面板：按句子过滤全书正文，点击结果跳页并定位高亮。 */
import { el } from '../../core/dom'
import { button, openPanel } from '../../core/ui'
import type { DocBook, DocSentence } from './model'

type SearchEntry = { view: number; sentence: DocSentence; lower: string }

const MAX_HITS = 80

function excerpt(text: string, lower: string, q: string): DocumentFragment {
  const frag = document.createDocumentFragment()
  const hit = lower.indexOf(q)
  if (hit < 0) {
    frag.append(text.slice(0, 120))
    return frag
  }
  const start = Math.max(0, hit - 28)
  const end = Math.min(text.length, hit + q.length + 72)
  if (start > 0) frag.append('…')
  frag.append(text.slice(start, hit))
  frag.append(el('mark', { text: text.slice(hit, hit + q.length) }))
  frag.append(text.slice(hit + q.length, end))
  if (end < text.length) frag.append('…')
  return frag
}

export function openDocSearchPanel(options: {
  book: DocBook
  onPick: (view: number, sentence: DocSentence) => void
}): void {
  const { book } = options
  const entries: SearchEntry[] = []
  book.views.forEach((view, viewIndex) => {
    for (const paragraph of view.paragraphs) {
      for (const sentence of paragraph.sentences) {
        entries.push({ view: viewIndex, sentence, lower: sentence.text.toLowerCase() })
      }
    }
  })

  let close: () => void = () => undefined
  const input = el('input', {
    class: 'doc-toc-search doc-search-input',
    type: 'search',
    placeholder: '搜索全书正文…',
    'aria-label': '搜索全书正文'
  })
  const count = el('p', { class: 'doc-search-count' })
  const list = el('div', { class: 'doc-search-list' })
  let timer = 0

  const render = (): void => {
    const raw = input.value.trim()
    const q = raw.toLowerCase()
    list.replaceChildren()
    if (!q) {
      count.textContent = `共 ${entries.length} 句`
      list.append(el('p', { class: 'doc-search-hint', text: '输入关键词搜索本书正文。' }))
      return
    }
    const hits: SearchEntry[] = []
    let total = 0
    for (const entry of entries) {
      if (!entry.lower.includes(q)) continue
      total += 1
      if (hits.length < MAX_HITS) hits.push(entry)
    }
    count.textContent = total ? `找到 ${total} 句${total > hits.length ? `（显示前 ${hits.length} 条）` : ''}` : '没有找到匹配的句子'
    for (const entry of hits) {
      const hit = entry.sentence
      const item = button('', {
        variant: 'quiet',
        size: 's',
        className: 'doc-search-hit',
        onclick: () => {
          close()
          options.onPick(entry.view, hit)
        }
      })
      item.append(
        el('span', {
          class: 'doc-search-meta',
          text:
            book.kind === 'pdf'
              ? `第 ${hit.page} 页 · 第 ${hit.n} 句`
              : `第 ${hit.chapter} 章 · 第 ${hit.n} 句`
        }),
        el('span', { class: 'doc-search-snippet' }, excerpt(hit.text, entry.lower, q))
      )
      list.append(item)
    }
    if (!hits.length) list.append(el('p', { class: 'doc-search-hint', text: `没有找到包含「${raw}」的句子，可换个关键词试试。` }))
  }

  input.addEventListener('input', () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(render, 100)
  })
  render()
  close = openPanel({
    title: '搜索正文',
    subtitle: `${book.name} · 共 ${book.sentenceCount} 句`,
    body: el('div', { class: 'doc-search-panel' }, input, count, list),
    footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
  })
  window.setTimeout(() => {
    input.focus()
    input.select()
  }, 30)
}
