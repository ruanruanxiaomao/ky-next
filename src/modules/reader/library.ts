import { Prefs } from '../../core/store'
import { clear, el } from '../../core/dom'
import { button, confirmAction } from '../../core/ui'
import { Article, ArticleCategory } from './model'

export type LibraryHandlers = {
  open: (id: string) => void
  home: () => void
  loadSample: () => void
  exportJson: () => void
  importFile: (file: File) => void
  deleteArticles: (ids: string[]) => void
}

import './style.css'

const SECTIONS: Array<{ key: ArticleCategory; title: string; en: string }> = [
  { key: 'exam', title: '真题精读', en: 'Exam intensive reading' },
  { key: 'intensive', title: '精读文章', en: 'Intensive reading' },
  { key: 'extensive', title: '泛读文章', en: 'Extensive reading' }
]

type LibFilter = 'all' | 'exam' | 'vc'
const LIB_FILTERS: Array<{ key: LibFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'exam', label: '真题' },
  { key: 'vc', label: '来自 VC' }
]
const isFromVc = (a: Article): boolean => Boolean(a.vcConversationId || a.vcSessionTitle)

function tagsOf(a: Article): string[] {
  return a.footer
    .split(/[·•|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4)
}

export function renderLibrary(
  root: HTMLElement,
  articles: Article[],
  prefs: Prefs,
  handlers: LibraryHandlers
): void {
  let managing = false
  let filter: LibFilter = 'all'
  const selected = new Set<string>()
  const view = el('div', { class: 'lib-view' })
  root.append(view)

  function toggleManage(): void {
    managing = !managing
    selected.clear()
    paint()
  }

  let manageCountEl: HTMLElement | null = null
  let manageDeleteBtn: HTMLButtonElement | null = null

  /* 勾选变化只同步行状态与管理条计数，不整页重绘（滚动位置保持） */
  function syncManageBar(): void {
    if (manageCountEl) manageCountEl.textContent = String(selected.size)
    if (manageDeleteBtn) {
      manageDeleteBtn.disabled = !selected.size
      manageDeleteBtn.textContent = `删除所选${selected.size ? `（${selected.size}）` : ''}`
    }
  }

  function renderCard(a: Article): HTMLElement {
    const tags = el('div', { class: 'card-tags' })
    for (const t of tagsOf(a)) tags.append(el('span', { class: 'tag', text: t }))
    if (a.quiz) tags.append(el('span', { class: 'tag quiz', text: `含练习 ${a.quiz.questions.length} 题` }))
    if (isFromVc(a)) tags.append(el('span', { class: 'tag', text: '来自 VC' }))

    const continuing = prefs.lastArticleId === a.id
    const card = el(
      'button',
      { class: `article-card${continuing ? ' continuing' : ''}`, type: 'button' },
      el(
        'div',
        { class: 'card-top' },
        el('span', { text: a.vol || 'KY · 阅读' }),
        el('span', { text: a.date || '' })
      ),
      el(
        'div',
        { class: 'card-title' },
        a.headline,
        a.headlineEm ? el('em', { text: a.headlineEm }) : null
      ),
      a.deck ? el('p', { class: 'card-deck', text: a.deck }) : null,
      tags,
      el(
        'div',
        { class: 'card-foot' },
        el('span', {
          text: `${a.wordTotal} 词 · 约 ${a.readMin || Math.max(1, Math.round(a.wordTotal / 200))} 分钟`
        }),
        el('span', { class: 'card-cta', text: continuing ? '继续阅读 ›' : '开始阅读 ›' })
      )
    )

    if (!managing) {
      card.addEventListener('click', () => handlers.open(a.id))
      return card
    }

    const box = el('input', {
      type: 'checkbox',
      class: 'manage-check',
      'aria-label': `选择《${a.headline}》`
    })
    const chosen = selected.has(a.id)
    box.checked = chosen
    const row = el('div', { class: `manage-row${chosen ? ' on' : ''}` }, box, card)
    const toggle = (): void => {
      if (selected.has(a.id)) selected.delete(a.id)
      else selected.add(a.id)
      const on = selected.has(a.id)
      box.checked = on
      row.classList.toggle('on', on)
      syncManageBar()
    }
    card.addEventListener('click', toggle)
    box.addEventListener('click', toggle)
    return row
  }

  function renderManageBar(items: Article[]): HTMLElement {
    manageCountEl = el('b', { text: String(selected.size) })
    manageDeleteBtn = button(`删除所选${selected.size ? `（${selected.size}）` : ''}`, {
      variant: 'solid',
      size: 's',
      disabled: !selected.size,
      onclick: () => {
        if (!selected.size) return
        confirmAction({
          title: '删除文章',
          subtitle: `${selected.size} 篇`,
          message: `确定删除所选的 ${selected.size} 篇文章？删除后不可恢复。`,
          onConfirm: () => handlers.deleteArticles(Array.from(selected))
        })
      }
    })
    return el(
      'div',
      { class: 'manage-bar lib-manage' },
      el('span', { class: 'manage-count' }, '已选 ', manageCountEl, ' 篇'),
      button('全选', {
        size: 's',
        variant: 'quiet',
        onclick: () => {
          for (const a of items) selected.add(a.id)
          paint()
        }
      }),
      button('取消全选', {
        size: 's',
        variant: 'quiet',
        onclick: () => {
          selected.clear()
          paint()
        }
      }),
      manageDeleteBtn
    )
  }

  function paint(): void {
    clear(view)
    const last = articles.find((a) => a.id === prefs.lastArticleId)

    const stats = el(
      'div',
      { class: 'lib-stats' },
      stat('篇文章', articles.length),
      stat('精读', articles.filter((a) => a.category === 'intensive').length),
      stat('真题', articles.filter((a) => a.category === 'exam').length),
      stat('含练习', articles.filter((a) => a.quiz).length)
    )

    const fileInput = el('input', {
      type: 'file',
      accept: '.json,application/json',
      class: 'hidden-input'
    })
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0]
      if (file) handlers.importFile(file)
      fileInput.value = ''
    })

    const importLabel = el('label', { class: 'btn solid' }, '导入旧版数据', fileInput)
    const actions = el(
      'div',
      { class: 'lib-actions' },
      button('‹ 首页', { variant: 'ghost', onclick: handlers.home }),
      last ? button('继续阅读', { variant: 'primary', onclick: () => handlers.open(last.id) }) : null,
      importLabel,
      button('导出 JSON', { onclick: handlers.exportJson }),
      articles.length
        ? button(managing ? '完成' : '管理', {
            variant: managing ? 'primary' : 'ghost',
            onclick: toggleManage
          })
        : null,
      articles.length ? null : button('载入示例', { onclick: handlers.loadSample })
    )

    const hero = el(
      'section',
      { class: 'lib-hero' },
      el('div', { class: 'eyebrow', text: 'READING · 阅读' }),
      el('h1', { text: '把一篇好文章读慢一点' }),
      el('p', {
        class: 'lede',
        text: '新工程的第一块：文章库与逐句精读。旧版导出的 JSON 可以直接导入，句子、译文、词汇与长难句都会保留。'
      }),
      stats,
      actions,
      el('p', { class: 'import-hint', text: '旧版路径：我的 → 设置 → 数据 →「导出全部文章」，再把 JSON 选进来。' })
    )

    const visible =
      filter === 'vc'
        ? articles.filter(isFromVc)
        : filter === 'exam'
          ? articles.filter((a) => a.category === 'exam')
          : articles

    const filterBar = el(
      'div',
      { class: 'lib-filter-bar', role: 'group', 'aria-label': '精读来源筛选' },
      ...LIB_FILTERS.map((def) => {
        const node = button(def.label, {
          variant: 'quiet',
          size: 's',
          className: `lib-filter${filter === def.key ? ' on' : ''}`,
          onclick: () => {
            filter = def.key
            selected.clear()
            paint()
          }
        })
        node.setAttribute('aria-pressed', String(filter === def.key))
        return node
      })
    )

    const sections = el('div', { class: 'lib-sections' })
    for (const section of SECTIONS) {
      const items = visible.filter((a) => a.category === section.key)
      if (!items.length) continue
      const grid = el('div', { class: 'lib-grid' })
      for (const a of items) grid.append(renderCard(a))
      sections.append(
        el(
          'section',
          { class: 'lib-section' },
          el(
            'header',
            { class: 'lib-section-head' },
            el('h2', { text: section.title }),
            el('span', { class: 'section-en', text: section.en }),
            el('span', { class: 'section-count', text: `${items.length} 篇` })
          ),
          grid
        )
      )
    }

    if (!visible.length) {
      sections.append(
        el(
          'div',
          { class: 'lib-empty' },
          el('strong', { text: articles.length ? '该筛选下暂无文章' : '文章库还是空的' }),
          el('p', {
            text: articles.length
              ? filter === 'vc'
                ? '在 VC 里生成精读并发送到 KY 后，文章会自动出现在「来自 VC」中。'
                : '可切换到「全部」查看其它分类。'
              : '点「导入旧版数据」选择旧版导出的 JSON；也可以先载入示例，看看新的阅读器是什么样。'
          })
        )
      )
    }

    view.append(hero, filterBar)
    if (managing) view.append(renderManageBar(visible))
    view.append(sections)
  }

  paint()
}

function stat(label: string, value: number): HTMLElement {
  return el(
    'div',
    { class: 'stat' },
    el('strong', { text: String(value) }),
    el('span', { text: label })
  )
}
