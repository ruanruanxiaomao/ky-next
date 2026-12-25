/** 本书批注本：汇总划线 / 笔记，支持跳回原句与导出 Markdown 到 KY 查看器。 */
import { el } from '../../core/dom'
import { button, openPanel } from '../../core/ui'
import type { DocBook, DocSentence } from './model'
import type { DocMarks } from './store'

type NoteEntry = { view: number; sentence: DocSentence; mark: { hl?: boolean; note?: string } }

function collectNotes(book: DocBook, marks: DocMarks): NoteEntry[] {
  const byN = new Map<number, { view: number; sentence: DocSentence }>()
  book.views.forEach((view, viewIndex) => {
    for (const paragraph of view.paragraphs) {
      for (const sentence of paragraph.sentences) byN.set(sentence.n, { view: viewIndex, sentence })
    }
  })
  const entries: NoteEntry[] = []
  for (const [key, mark] of Object.entries(marks)) {
    const n = Number(key)
    if (!Number.isInteger(n) || (!mark.hl && !mark.note)) continue
    const target = byN.get(n)
    if (target) entries.push({ view: target.view, sentence: target.sentence, mark })
  }
  return entries.sort((a, b) => a.sentence.n - b.sentence.n)
}

function locationLabel(book: DocBook, sentence: DocSentence): string {
  return book.kind === 'pdf' ? `第 ${sentence.page} 页` : `第 ${sentence.chapter} 章`
}

function buildMarkdown(book: DocBook, entries: NoteEntry[]): string {
  const highlights = entries.filter((entry) => entry.mark.hl).length
  const notes = entries.filter((entry) => entry.mark.note).length
  const lines = [
    `# ${book.name} · 批注本`,
    '',
    `- 类型：${book.kind.toUpperCase()}`,
    `- 批注：划线 ${highlights} 处 · 笔记 ${notes} 条`,
    ''
  ]
  let lastSection = ''
  for (const entry of entries) {
    const section = locationLabel(book, entry.sentence)
    if (section !== lastSection) {
      lines.push(`## ${section}`, '')
      lastSection = section
    }
    lines.push(`### 第 ${entry.sentence.n} 句`, '', `> ${entry.sentence.text.replace(/\s+/g, ' ')}`, '')
    if (entry.mark.note) lines.push(`**笔记**：${entry.mark.note.replace(/\r?\n/g, '  \n')}`, '')
    lines.push('---', '')
  }
  return `${lines.join('\n').trim()}\n`
}

export function openDocNotesPanel(options: {
  book: DocBook
  marks: DocMarks
  onPick: (view: number, sentence: DocSentence) => void
  onExport: (markdown: string, title: string) => Promise<boolean>
}): void {
  const entries = collectNotes(options.book, options.marks)
  let close: () => void = () => undefined
  const list = el('div', { class: 'doc-notes-list' })
  const highlights = entries.filter((entry) => entry.mark.hl).length
  const notes = entries.filter((entry) => entry.mark.note).length

  if (!entries.length) {
    list.append(el('p', { class: 'doc-notes-empty', text: '这本书还没有划线或笔记。在正文中点击句子即可添加。' }))
  }
  for (const entry of entries) {
    const item = button('', {
      variant: 'quiet',
      size: 's',
      className: 'doc-note-item',
      onclick: () => {
        close()
        options.onPick(entry.view, entry.sentence)
      }
    })
    const top = el('span', { class: 'doc-note-top' })
    top.append(
      el('span', { class: 'doc-note-meta', text: `${locationLabel(options.book, entry.sentence)} · 第 ${entry.sentence.n} 句` })
    )
    if (entry.mark.hl) top.append(el('span', { class: 'doc-note-tag', text: '划线' }))
    item.append(top, el('span', { class: 'doc-note-en', text: entry.sentence.text }))
    if (entry.mark.note) item.append(el('span', { class: 'doc-note-body', text: entry.mark.note }))
    list.append(item)
  }

  const footer: HTMLButtonElement[] = []
  if (entries.length) {
    const exportBtn = button('导出为 Markdown', {
      variant: 'primary',
      size: 's',
      onclick: () => {
        if (exportBtn.disabled) return
        exportBtn.disabled = true
        exportBtn.textContent = '导出中…'
        void options.onExport(buildMarkdown(options.book, entries), `${options.book.name} · 批注本`).then((ok) => {
          if (ok) {
            close()
            window.location.hash = '#/md'
          } else {
            exportBtn.disabled = false
            exportBtn.textContent = '导出为 Markdown'
          }
        })
      }
    })
    footer.push(exportBtn)
  }
  footer.push(button('关闭', { variant: 'ghost', onclick: () => close() }))

  close = openPanel({
    title: '本书批注',
    subtitle: `${options.book.name} · 划线 ${highlights} 处 · 笔记 ${notes} 条`,
    body: list,
    footer
  })
}
