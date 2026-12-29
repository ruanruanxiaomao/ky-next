import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, closePanel, confirmAction } from '../../core/ui'
import type { WrongItem, WrongSubject } from './model'
import { CAUSES, dueOf, itemTitle, stageText, subjectName, subjectShort, todayStr } from './model'
import { exportItems, importFromText, loadStore, mergeItems, saveStore } from './store'
import { sampleWrongItems } from './sample'
import { mathNode } from '../math/tex'
import 'katex/dist/katex.min.css'
import './style.css'

type FilterKey = 'all' | WrongSubject | 'mastered'

function statBox(label: string, value: HTMLElement): HTMLElement {
  return el('div', { class: 'stat' }, value, el('span', { text: label }))
}

function sameAnswer(value: string, letter: string, text: string): boolean {
  if (!value) return false
  const answer = value.trim()
  return answer === letter || answer === text
}

export const mount: ModuleMount = (root, ctx) => {
  let items = loadStore().items
  let filter: FilterKey = 'all'
  let cause = ''
  let search = ''
  let selectedId = ''
  let managing = false
  const selected = new Set<string>()
  let listLimit = 100
  let manageCountEl: HTMLElement | null = null
  let manageDeleteBtn: HTMLButtonElement | null = null

  function persist(): boolean {
    if (!saveStore({ v: 1, items })) {
      showToast('保存失败：本机存储已满')
      return false
    }
    return true
  }

  const pendingEl = el('strong', { text: '0' })
  const mathEl = el('strong', { text: '0' })
  const enEl = el('strong', { text: '0' })
  const masteredEl = el('strong', { text: '0' })

  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'hidden-input'
  })
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    fileInput.value = ''
    if (file) void importFile(file)
  })

  const page = el('div', { class: 'wb-page' })

  const manageBtn = button('管理', {
    variant: 'quiet',
    className: 'wb-manage-toggle',
    onclick: () => {
      managing = !managing
      selected.clear()
      manageBtn.textContent = managing ? '完成' : '管理'
      manageBtn.classList.toggle('on', managing)
      page.classList.remove('detail-open')
      renderList()
      renderDetail()
    }
  })

  const header = el(
    'header',
    { class: 'wb-head' },
    el(
      'div',
      { class: 'wb-head-main' },
      button('‹ 首页', { variant: 'ghost', onclick: () => ctx.home() }),
      el(
        'div',
        {},
        el('h1', { class: 'wb-title', text: '错题本' }),
        el('p', { class: 'wb-sub', text: '数学与英语错题 · 错因复盘 · 间隔复习' })
      )
    ),
    el(
      'div',
      { class: 'wb-stats' },
      statBox('待消灭', pendingEl),
      statBox('数学', mathEl),
      statBox('英语', enEl),
      statBox('已掌握', masteredEl)
    ),
    el(
      'div',
      { class: 'wb-actions' },
      button('导入旧版数据', { variant: 'solid', onclick: () => fileInput.click() }),
      button('导出 JSON', { onclick: exportJson }),
      manageBtn,
      fileInput
    )
  )

  const chipDefs: Array<{ key: FilterKey; label: string }> = [
    { key: 'all', label: '全部' },
    { key: 'math', label: '数学' },
    { key: 'en', label: '英语' },
    { key: 'mastered', label: '已掌握' }
  ]
  const chipNodes: Array<{ key: FilterKey; node: HTMLButtonElement }> = []
  const chips = el('div', { class: 'wb-chips' }, el('span', { class: 'wb-filter-label', text: '筛选' }))
  for (const def of chipDefs) {
    const node = button(def.label, {
      size: 's',
      className: 'wb-chip',
      onclick: () => setFilter(def.key)
    })
    chipNodes.push({ key: def.key, node })
    chips.append(node)
  }

  const causeSelect = el('select', { class: 'wb-select', 'aria-label': '错因筛选' })
  causeSelect.addEventListener('change', () => {
    cause = causeSelect.value
    listLimit = 100
    if (managing) selected.clear()
    page.classList.remove('detail-open')
    ensureSelection()
    renderList()
    renderDetail()
  })

  const searchInput = el('input', {
    class: 'wb-search',
    type: 'search',
    placeholder: '搜索题干…',
    'aria-label': '搜索题干'
  })
  let searchTimer = 0
  searchInput.addEventListener('input', () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      search = searchInput.value
      listLimit = 100
      if (managing) selected.clear()
      page.classList.remove('detail-open')
      ensureSelection()
      renderList()
      renderDetail()
    }, 150)
  })

  const filters = el(
    'div',
    { class: 'wb-filters' },
    chips,
    el(
      'div',
      { class: 'wb-tools' },
      el('label', { class: 'wb-field' }, el('span', { class: 'wb-filter-label', text: '错因' }), causeSelect),
      el(
        'label',
        { class: 'wb-field wb-field-search' },
        el('span', { class: 'wb-filter-label', text: '搜索' }),
        searchInput
      )
    )
  )

  const listPane = el('section', { class: 'wb-list-pane' })
  const detailPane = el('section', { class: 'wb-detail-pane' })
  const layout = el('div', { class: 'wb-layout' }, listPane, detailPane)

  page.append(header, filters, layout)
  root.append(page)

  function setFilter(next: FilterKey): void {
    filter = next
    cause = ''
    listLimit = 100
    if (managing) selected.clear()
    page.classList.remove('detail-open')
    syncChips()
    renderCauseOptions()
    ensureSelection()
    renderList()
    renderDetail()
  }

  function syncChips(): void {
    for (const entry of chipNodes) {
      const on = entry.key === filter
      entry.node.classList.toggle('on', on)
      entry.node.setAttribute('aria-pressed', on ? 'true' : 'false')
    }
  }

  function causeEntries(): Array<{ cause: string; count: number }> {
    const allowed = new Set<string>()
    if (filter !== 'en') for (const value of CAUSES.math) allowed.add(value)
    if (filter !== 'math') for (const value of CAUSES.en) allowed.add(value)

    const counts = new Map<string, number>()
    for (const item of Object.values(items)) {
      if (filter === 'math' && (item.sub !== 'math' || item.mastered)) continue
      if (filter === 'en' && (item.sub !== 'en' || item.mastered)) continue
      if (filter === 'mastered' && !item.mastered) continue
      for (const value of item.causes) counts.set(value, (counts.get(value) || 0) + 1)
    }

    const entries: Array<{ cause: string; count: number }> = []
    for (const value of allowed) {
      const count = counts.get(value)
      if (count) entries.push({ cause: value, count })
    }
    entries.sort((a, b) => b.count - a.count)
    return entries
  }

  function renderCauseOptions(): void {
    const entries = causeEntries()
    if (cause && !entries.some((entry) => entry.cause === cause)) cause = ''
    clear(causeSelect)
    causeSelect.append(el('option', { value: '', text: '全部错因' }))
    for (const entry of entries) {
      causeSelect.append(el('option', { value: entry.cause, text: `${entry.cause}（${entry.count}）` }))
    }
    causeSelect.value = cause
  }

  function filteredItems(): WrongItem[] {
    const keyword = search.trim().toLowerCase()
    const list = Object.values(items).filter((item) => {
      if (filter === 'math' && (item.sub !== 'math' || item.mastered)) return false
      if (filter === 'en' && (item.sub !== 'en' || item.mastered)) return false
      if (filter === 'mastered' && !item.mastered) return false
      if (cause && !item.causes.includes(cause)) return false
      if (keyword) {
        const hay = `${item.snap.stem} ${item.snap.explain} ${item.my} ${item.right} ${itemTitle(item)}`
        if (!hay.toLowerCase().includes(keyword)) return false
      }
      return true
    })

    list.sort((a, b) => {
      if (a.mastered !== b.mastered) return a.mastered ? 1 : -1
      if (!a.mastered) {
        const dueA = a.due || '9999-99-99'
        const dueB = b.due || '9999-99-99'
        if (dueA !== dueB) return dueA < dueB ? -1 : 1
      }
      return b.ts - a.ts
    })
    return list
  }

  function ensureSelection(): void {
    const list = filteredItems()
    if (!list.some((item) => item.id === selectedId)) selectedId = list[0]?.id ?? ''
  }

  function renderStats(): void {
    const all = Object.values(items)
    const active = all.filter((item) => !item.mastered)
    pendingEl.textContent = String(active.length)
    mathEl.textContent = String(active.filter((item) => item.sub === 'math').length)
    enEl.textContent = String(active.filter((item) => item.sub === 'en').length)
    masteredEl.textContent = String(all.filter((item) => item.mastered).length)
  }

  function dueTag(item: WrongItem): HTMLElement {
    if (item.mastered) return el('span', { class: 'wb-due', text: '已掌握' })
    const urgent = !item.due || item.due <= todayStr()
    return el('span', {
      class: `wb-due${urgent ? ' on' : ''}`,
      text: urgent ? '今天该复习' : `${item.due} 到期`
    })
  }

  function causeTags(item: WrongItem): HTMLElement {
    const box = el('span', { class: 'wb-tags' })
    for (const value of item.causes.slice(0, 2)) {
      box.append(el('span', { class: 'wb-cause-tag', text: value }))
    }
    return box
  }

  function renderCard(item: WrongItem): HTMLElement {
    const on = !managing && item.id === selectedId
    const card = el(
      'button',
      { class: `wb-card${on ? ' on' : ''}`, type: 'button' },
      el(
        'div',
        { class: 'wb-card-top' },
        el('span', { class: 'wb-badge', text: subjectShort(item.sub) }),
        el('span', { class: 'wb-source', text: itemTitle(item) }),
        dueTag(item)
      ),
      mathNode(item.snap.stem || '（题目快照缺失）', 'wb-stem', { assumeMath: item.sub === 'math' }),
      el(
        'div',
        { class: 'wb-card-foot' },
        causeTags(item),
        el('span', { class: 'wb-stage', text: stageText(item) })
      )
    )

    if (managing) {
      const box = el('input', {
        type: 'checkbox',
        class: 'manage-check',
        'aria-label': `选择错题：${item.snap.stem.slice(0, 24)}`
      })
      const chosen = selected.has(item.id)
      box.checked = chosen
      const row = el('div', { class: `manage-row${chosen ? ' on' : ''}` }, box, card)
      const toggle = (): void => {
        if (selected.has(item.id)) selected.delete(item.id)
        else selected.add(item.id)
        const on = selected.has(item.id)
        box.checked = on
        row.classList.toggle('on', on)
        syncManageBar()
      }
      card.addEventListener('click', toggle)
      box.addEventListener('click', toggle)
      return row
    }

    card.addEventListener('click', () => select(item.id))
    return card
  }

  /* 勾选状态变化只同步管理条计数，不整表重绘（滚动位置保持） */
  function syncManageBar(): void {
    if (manageCountEl) manageCountEl.textContent = String(selected.size)
    if (manageDeleteBtn) {
      manageDeleteBtn.disabled = !selected.size
      manageDeleteBtn.textContent = `删除所选${selected.size ? `（${selected.size}）` : ''}`
    }
  }

  function renderList(): void {
    const list = filteredItems()
    clear(listPane)

    if (!Object.keys(items).length) {
      listPane.append(buildEmptyLibrary())
      return
    }

    listPane.append(
      el(
        'div',
        { class: 'wb-list-head' },
        el('span', { text: `筛选结果 ${list.length} 道` }),
        el('span', { text: `错题本共 ${Object.keys(items).length} 道` })
      )
    )

    if (!list.length) {
      listPane.append(
        el(
          'div',
          { class: 'wb-empty compact' },
          el('strong', { text: '没有符合条件的错题' }),
          el('p', { text: '试试切换科目、错因，或换一个题干关键词。' })
        )
      )
      return
    }

    const visible = list.slice(0, listLimit)

    if (managing) {
      manageCountEl = el('b', { text: String(selected.size) })
      manageDeleteBtn = button(`删除所选${selected.size ? `（${selected.size}）` : ''}`, {
        variant: 'solid',
        size: 's',
        disabled: !selected.size,
        onclick: () => {
          if (!selected.size) return
          const ids = Array.from(selected)
          confirmAction({
            title: '删除错题',
            subtitle: `${ids.length} 道`,
            message: `确定删除所选的 ${ids.length} 道错题？删除后不可恢复。`,
            onConfirm: () => deleteMany(ids)
          })
        }
      })
      listPane.append(
        el(
          'div',
          { class: 'manage-bar wb-manage-bar' },
          el('span', { class: 'manage-count' }, '已选 ', manageCountEl, ' 道'),
          button('全选本页', {
            size: 's',
            variant: 'quiet',
            onclick: () => {
              for (const entry of visible) selected.add(entry.id)
              renderList()
            }
          }),
          button('取消全选', {
            size: 's',
            variant: 'quiet',
            onclick: () => {
              selected.clear()
              renderList()
            }
          }),
          manageDeleteBtn
        )
      )
    }

    const box = el('div', { class: 'wb-list' })
    for (const item of visible) box.append(renderCard(item))
    listPane.append(box)

    if (list.length > visible.length) {
      listPane.append(
        el(
          'div',
          { class: 'wb-more' },
          button(`加载更多（还剩 ${list.length - visible.length} 道）`, {
            onclick: () => {
              listLimit += 100
              renderList()
            }
          })
        )
      )
    }
  }

  function buildEmptyLibrary(): HTMLElement {
    return el(
      'div',
      { class: 'wb-empty' },
      el('strong', { text: '错题本还是空的' }),
      el('p', {
        text: '导入旧版错题数据（支持 items 对象、数组或 kyWrongBook_v1 整包），也可以先载入示例错题看效果。'
      }),
      el(
        'div',
        { class: 'wb-empty-actions' },
        button('导入旧版数据', { variant: 'primary', onclick: () => fileInput.click() }),
        button('载入示例错题', { onclick: loadSamples })
      )
    )
  }

  function answerRow(label: string, value: string, subject: WrongSubject): HTMLElement {
    return el(
      'div',
      { class: 'wb-answer' },
      el('span', { class: 'wb-answer-label', text: label }),
      mathNode(value, 'wb-answer-text', { assumeMath: subject === 'math' })
    )
  }

  function renderDetail(): void {
    clear(detailPane)
    const item = items[selectedId]
    if (!item) {
      detailPane.append(
        el(
          'div',
          { class: 'wb-empty' },
          el('strong', { text: Object.keys(items).length ? '选择一道错题' : '错题本还是空的' }),
          el('p', {
            text: Object.keys(items).length
              ? '点左侧列表查看题干、选项、答案、解析与复习安排。'
              : '先导入旧版错题数据，或载入示例错题。'
          })
        )
      )
      return
    }

    const body = el('div', { class: 'wb-detail-body' })
    body.append(
      button('‹ 返回列表', {
        variant: 'ghost',
        size: 's',
        className: 'wb-back',
        onclick: () => {
          page.classList.remove('detail-open')
          listPane.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    )

    body.append(
      el(
        'div',
        { class: 'wb-meta' },
        el('span', { class: 'wb-badge', text: subjectName(item.sub) }),
        el('span', { class: 'wb-meta-source', text: itemTitle(item) }),
        el('span', { text: stageText(item) }),
        dueTag(item)
      )
    )

    const question = el('section', { class: 'wb-section' }, el('h4', { text: '题目' }))
    question.append(
      mathNode(item.snap.stem || '（题目快照缺失）', 'wb-detail-stem', {
        assumeMath: item.sub === 'math'
      })
    )

    if (item.snap.options.length) {
      const optionBox = el('div', { class: 'wb-options' })
      item.snap.options.forEach((text, index) => {
        const letter = 'ABCDEFGH'.charAt(index) || String(index + 1)
        const mine = sameAnswer(item.my, letter, text)
        const right = sameAnswer(item.right, letter, text)
        const classes = ['wb-option']
        if (mine) classes.push('mine')
        if (right) classes.push('right')
        if (mine && right) classes.push('both')
        optionBox.append(
          el(
            'div',
            { class: classes.join(' ') },
            el('b', { class: 'wb-option-letter', text: letter }),
            mathNode(text, 'wb-option-text', { assumeMath: item.sub === 'math' })
          )
        )
      })
      question.append(optionBox)
    }

    question.append(answerRow('我的答案', item.my || '—', item.sub))
    question.append(answerRow('正确答案', item.right || '—', item.sub))
    if (item.snap.explain) {
      question.append(
        el(
          'div',
          { class: 'wb-explain' },
          el('span', { class: 'wb-answer-label', text: '解析' }),
          el('p', {}, mathNode(item.snap.explain, undefined, { assumeMath: item.sub === 'math' }))
        )
      )
    }
    body.append(question)

    const causeBox = el('div', { class: 'wb-causes' })
    for (const value of CAUSES[item.sub]) {
      const chip = button(value, {
        size: 's',
        className: `wb-cause${item.causes.includes(value) ? ' on' : ''}`,
        onclick: () => {
          if (item.causes.includes(value)) {
            item.causes = item.causes.filter((entry) => entry !== value)
          } else {
            item.causes = [...item.causes, value]
          }
          if (!persist()) return
          chip.classList.toggle('on', item.causes.includes(value))
          renderList()
        }
      })
      causeBox.append(chip)
    }
    body.append(el('section', { class: 'wb-section' }, el('h4', { text: '错因（可多选）' }), causeBox))

    const urgent = !item.mastered && (!item.due || item.due <= todayStr())
    body.append(
      el(
        'section',
        { class: 'wb-section' },
        el('h4', { text: '复习' }),
        el(
          'div',
          { class: 'wb-review' },
          el('div', { class: 'wb-review-line', text: `${stageText(item)} · 已答对 ${item.tries.ok} 次` }),
          el('div', {
            class: `wb-review-due${urgent ? ' on' : ''}`,
            text: item.mastered ? '已掌握，不再进入待复习' : urgent ? '今天该复习' : `下次到期 ${item.due}`
          })
        ),
        el(
          'div',
          { class: 'wb-actions-row' },
          button('复习一次', { variant: 'primary', size: 's', onclick: () => reviewOnce(item) }),
          button(item.mastered ? '恢复待复习' : '标记已掌握', {
            variant: 'solid',
            size: 's',
            onclick: () => toggleMastered(item)
          }),
          button('移出错题本', { variant: 'ghost', size: 's', onclick: () => confirmRemove(item) })
        )
      )
    )

    detailPane.append(body)
  }

  function select(id: string): void {
    selectedId = id
    page.classList.add('detail-open')
    renderList()
    renderDetail()
    if (window.matchMedia('(max-width: 980px)').matches) {
      detailPane.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function reviewOnce(item: WrongItem): void {
    item.stage = Math.min(item.stage + 1, 4)
    item.due = dueOf(item.stage)
    if (!persist()) return
    renderAll()
    showToast(`已复习一次，下次到期 ${item.due}`)
  }

  function toggleMastered(item: WrongItem): void {
    item.mastered = !item.mastered
    if (!item.mastered) item.due = todayStr()
    if (!persist()) return
    renderAll()
    showToast(item.mastered ? '已标记为已掌握' : '已恢复待复习')
  }

  function confirmRemove(item: WrongItem): void {
    confirmAction({
      title: '移出错题本',
      subtitle: itemTitle(item),
      message: '移出后这道错题不再出现在列表里，操作无法撤销。',
      confirmLabel: '移出',
      onConfirm: () => removeItem(item)
    })
  }

  function removeItem(item: WrongItem): void {
    delete items[item.id]
    if (selectedId === item.id) selectedId = ''
    if (!persist()) return
    ensureSelection()
    page.classList.remove('detail-open')
    renderAll()
    showToast('已移出错题本')
  }

  function deleteMany(ids: string[]): void {
    if (!ids.length) return
    const remove = new Set(ids)
    for (const id of ids) delete items[id]
    if (remove.has(selectedId)) selectedId = ''
    if (!persist()) return
    selected.clear()
    managing = false
    manageBtn.textContent = '管理'
    manageBtn.classList.remove('on')
    ensureSelection()
    page.classList.remove('detail-open')
    renderAll()
    showToast(`已删除 ${ids.length} 道错题`)
  }

  function exportJson(): void {
    if (!Object.keys(items).length) {
      showToast('错题本是空的')
      return
    }
    downloadJson(`kynext-wrongbook-${new Date().toISOString().slice(0, 10)}.json`, exportItems(items))
    showToast('已导出错题本 JSON')
  }

  async function importFile(file: File): Promise<void> {
    let text = ''
    try {
      text = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }

    const result = importFromText(items, text)
    if (result.error) {
      showToast(result.error)
      return
    }
    if (!saveStore({ v: 1, items: result.items })) {
      showToast('保存失败：本机存储已满')
      return
    }

    items = result.items
    ensureSelection()
    page.classList.remove('detail-open')
    renderAll()
    showToast(
      result.added ? `新增 ${result.added} 道错题，合并 ${result.updated} 道` : `已合并 ${result.updated} 道错题`
    )
  }

  function loadSamples(): void {
    const existing = new Set(Object.keys(items))
    const fresh = sampleWrongItems().filter((item) => !existing.has(item.id))
    if (!fresh.length) {
      showToast('示例错题已在错题本中')
      return
    }
    const merged = mergeItems(items, fresh).items
    if (!saveStore({ v: 1, items: merged })) {
      showToast('保存失败：本机存储已满')
      return
    }
    items = merged
    ensureSelection()
    renderAll()
    showToast(`已载入 ${fresh.length} 道示例错题`)
  }

  function renderAll(): void {
    renderStats()
    syncChips()
    renderCauseOptions()
    ensureSelection()
    manageBtn.hidden = !Object.keys(items).length
    renderList()
    renderDetail()
  }

  renderAll()

  return () => {
    closePanel()
  }
}
