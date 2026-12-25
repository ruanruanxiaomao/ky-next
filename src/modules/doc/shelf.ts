/** 文档库面板：展示本机保存的最近 5 篇 PDF/EPUB，支持打开、删除与切换。 */
import { el } from '../../core/dom'
import { button, openPanel } from '../../core/ui'
import { deleteReading, loadReadingList, type SavedReading } from './store'

export function openDocShelfPanel(options: {
  currentId: () => string
  onOpen: (saved: SavedReading) => void
  onCurrentDeleted: () => void
  onPickFile?: () => void
}): void {
  let close: () => void = () => undefined
  const body = el('div', { class: 'doc-shelf' })
  const refresh = async (): Promise<void> => {
    const list = await loadReadingList()
    body.replaceChildren()
    if (!list.length) {
      body.append(
        el('p', {
          class: 'doc-shelf-empty',
          text: '还没有保存的文档。导入 PDF / EPUB 后会自动保存在本机，最多保存 5 篇。'
        })
      )
      return
    }
    for (const saved of list) {
      const view = saved.book.views[Math.min(Math.max(0, saved.viewIndex), saved.book.views.length - 1)]
      const unit = saved.book.kind === 'pdf' ? '页' : '章'
      body.append(
        el(
          'div',
          { class: 'doc-shelf-row' },
          el(
            'div',
            { class: 'doc-shelf-main' },
            el('strong', { class: 'doc-shelf-name', text: saved.book.name }),
            el('span', {
              class: 'doc-shelf-meta',
              text: `${saved.book.kind.toUpperCase()} · ${saved.book.sentenceCount} 句 · 上次第 ${view?.page ?? 1} ${unit}`
            })
          ),
          el(
            'div',
            { class: 'doc-shelf-actions' },
            button('打开', {
              size: 's',
              variant: 'primary',
              onclick: () => {
                close()
                options.onOpen(saved)
              }
            }),
            button('删除', {
              size: 's',
              variant: 'ghost',
              onclick: () => {
                void deleteReading(saved).then(() => {
                  if (options.currentId() === saved.id) options.onCurrentDeleted()
                  return refresh()
                })
              }
            })
          )
        )
      )
    }
  }
  const footer: HTMLButtonElement[] = []
  if (options.onPickFile) {
    footer.push(
      button('导入新文件', {
        variant: 'primary',
        onclick: () => {
          close()
          options.onPickFile?.()
        }
      })
    )
  }
  footer.push(button('关闭', { variant: 'ghost', onclick: () => close() }))
  close = openPanel({
    title: '文档库',
    subtitle: '最多保存 5 篇 · 超过会自动移除最久未读的',
    body,
    footer
  })
  void refresh()
}
