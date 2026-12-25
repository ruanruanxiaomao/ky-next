import { clear, el } from '../../core/dom'
import { button, confirmAction } from '../../core/ui'
import { Essay, essayKind, sentenceCount, yearText } from './model'

export type EssayFilter = {
  type: 'all' | 'big' | 'small'
  year: string
  query: string
}

export type EssayListHandlers = {
  select: (id: string) => void
  loadSample: () => void
  openImport: () => void
  deleteEssays: (ids: string[]) => void
}

const TYPE_TABS: Array<{ key: EssayFilter['type']; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'big', label: '大作文' },
  { key: 'small', label: '小作文' }
]

function cardType(essay: Essay): string {
  if (essay.type) return essay.type
  const kind = essayKind(essay)
  if (kind === 'big') return '大作文'
  if (kind === 'small') return '小作文'
  return '作文'
}

export function createEssayList(
  essays: Essay[],
  filter: EssayFilter,
  selectedId: string,
  handlers: EssayListHandlers
): HTMLElement {
  let selected = selectedId
  let managing = false
  const checked = new Set<string>()

  const cards = el('div', { class: 'essay-cards' })
  const count = el('span', { class: 'essay-list-count' })
  const segmented = el('div', { class: 'essay-seg' })
  const manageBar = el('div', { class: 'manage-bar essay-manage-bar' })
  manageBar.hidden = true

  const manageBtn = button('管理', {
    variant: 'quiet',
    size: 's',
    className: 'essay-manage-toggle',
    onclick: () => {
      managing = !managing
      checked.clear()
      manageBtn.textContent = managing ? '完成' : '管理'
      manageBtn.classList.toggle('on', managing)
      paint()
    }
  })

  const typeButtons: HTMLButtonElement[] = []
  for (const tab of TYPE_TABS) {
    const node = button(tab.label, {
      variant: 'quiet',
      size: 's',
      className: 'essay-filter',
      onclick: () => {
        filter.type = tab.key
        if (managing) checked.clear()
        syncTabs()
        paint()
      }
    })
    typeButtons.push(node)
    segmented.append(node)
  }

  const years = Array.from(new Set(essays.map(yearText).filter(Boolean))).sort((a, b) =>
    b.localeCompare(a)
  )
  if (filter.year && !years.includes(filter.year)) filter.year = ''

  const yearSelect = el('select', { class: 'essay-year', 'aria-label': '按年份筛选' })
  yearSelect.append(el('option', { value: '', text: '全部年份' }))
  for (const year of years) yearSelect.append(el('option', { value: year, text: year }))
  yearSelect.value = filter.year
  yearSelect.addEventListener('change', () => {
    filter.year = yearSelect.value
    if (managing) checked.clear()
    paint()
  })

  const search = el('input', {
    class: 'essay-search',
    type: 'search',
    placeholder: '搜索标题',
    value: filter.query
  })
  let searchTimer = 0
  search.addEventListener('input', () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      filter.query = search.value
      if (managing) checked.clear()
      paint()
    }, 150)
  })

  function syncTabs(): void {
    typeButtons.forEach((node, index) => {
      node.classList.toggle('on', TYPE_TABS[index].key === filter.type)
    })
  }

  function visibleEssays(): Essay[] {
    const query = filter.query.trim().toLowerCase()
    return essays.filter((essay) => {
      if (filter.type !== 'all' && essayKind(essay) !== filter.type) return false
      if (filter.year && yearText(essay) !== filter.year) return false
      if (query && !essay.title.toLowerCase().includes(query)) return false
      return true
    })
  }

  function renderCard(essay: Essay): HTMLElement {
    const kind = essayKind(essay)
    const top = el(
      'div',
      { class: 'essay-card-top' },
      el('span', { class: `essay-type${kind === 'small' ? ' small' : ''}`, text: cardType(essay) }),
      yearText(essay) ? el('span', { text: yearText(essay) }) : null
    )

    const footItems = [el('span', { text: `${sentenceCount(essay)} 句` })]
    if (essay.score !== '') {
      footItems.push(el('span', { class: 'essay-card-score', text: `参考 ${essay.score} 分` }))
    }

    const canSelect = !managing && essay.id === selected
    const card = el(
      'button',
      { class: `essay-card${canSelect ? ' on' : ''}`, type: 'button' },
      top,
      el('h3', { class: 'essay-card-title', text: essay.title }),
      el('div', { class: 'essay-card-foot' }, ...footItems)
    )

    if (managing) {
      const box = el('input', {
        type: 'checkbox',
        class: 'manage-check',
        'aria-label': `选择《${essay.title}》`
      })
      const chosen = checked.has(essay.id)
      box.checked = chosen
      const row = el('div', { class: `manage-row${chosen ? ' on' : ''}` }, box, card)
      const toggle = (): void => {
        if (checked.has(essay.id)) checked.delete(essay.id)
        else checked.add(essay.id)
        const on = checked.has(essay.id)
        box.checked = on
        row.classList.toggle('on', on)
        syncManageBar(lastList)
      }
      card.addEventListener('click', toggle)
      box.addEventListener('click', toggle)
      return row
    }

    if (canSelect) lastOn = card
    card.addEventListener('click', () => {
      selected = essay.id
      lastOn?.classList.remove('on')
      card.classList.add('on')
      lastOn = card
      handlers.select(essay.id)
    })
    return card
  }

  function emptyLibrary(): HTMLElement {
    return el(
      'div',
      { class: 'essay-empty' },
      el('strong', { text: '作文库还是空的' }),
      el('p', {
        text: '可以先载入两篇内置示例看看效果；旧版的作文数据可以通过 JSON 导入。'
      }),
      el(
        'div',
        { class: 'essay-empty-actions' },
        button('载入示例作文', { variant: 'primary', onclick: handlers.loadSample }),
        button('导入旧版数据', { variant: 'solid', onclick: handlers.openImport })
      )
    )
  }

  let lastList: Essay[] = []
  let lastOn: HTMLElement | null = null

  function syncManageBar(list: Essay[]): void {
    manageBar.hidden = !managing
    if (!managing) return
    clear(manageBar)
    manageBar.append(
      el(
        'span',
        { class: 'manage-count' },
        '已选 ',
        el('b', { text: String(checked.size) }),
        ` / ${list.length} 篇`
      ),
      button('全选', {
        size: 's',
        variant: 'quiet',
        onclick: () => {
          for (const essay of list) checked.add(essay.id)
          paint()
        }
      }),
      button('取消全选', {
        size: 's',
        variant: 'quiet',
        onclick: () => {
          checked.clear()
          paint()
        }
      }),
      button(`删除所选${checked.size ? `（${checked.size}）` : ''}`, {
        variant: 'solid',
        size: 's',
        disabled: !checked.size,
        onclick: () => {
          if (!checked.size) return
          const ids = Array.from(checked)
          confirmAction({
            title: '删除作文',
            subtitle: `${ids.length} 篇`,
            message: `确定删除所选的 ${ids.length} 篇作文？删除后不可恢复。`,
            onConfirm: () => handlers.deleteEssays(ids)
          })
        }
      })
    )
  }

  function paint(): void {
    clear(cards)
    const list = visibleEssays()
    lastList = list
    lastOn = null
    count.textContent = `共 ${list.length} 篇`
    syncManageBar(list)

    if (!essays.length) {
      cards.append(emptyLibrary())
      return
    }
    if (!list.length) {
      cards.append(el('div', { class: 'essay-list-empty', text: '没有符合条件的作文' }))
      return
    }
    for (const essay of list) cards.append(renderCard(essay))
  }

  syncTabs()
  paint()

  return el(
    'section',
    { class: 'essay-list-panel' },
    el('div', { class: 'essay-filters' }, segmented, yearSelect),
    el('div', { class: 'essay-search-row' }, search, count, manageBtn),
    manageBar,
    cards
  )
}
