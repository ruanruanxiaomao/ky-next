import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button } from '../../core/ui'
import { Essay, essayKind } from './model'
import { exportEssays, importFromText, loadEssays, mergeEssays, saveEssays } from './store'
import { createEssayList, EssayFilter } from './list'
import { renderEssayDetail } from './detail'
import { sampleEssays } from './sample'
import './style.css'

const NARROW = '(max-width: 980px)'

export const mount: ModuleMount = (root, ctx) => {
  let essays: Essay[] = loadEssays()
  let selectedId = essays[0]?.id ?? ''
  let showDetail = false
  let onlyEn = false

  const filter: EssayFilter = { type: 'all', year: '', query: '' }

  const totalValue = el('strong')
  const bigValue = el('strong')
  const smallValue = el('strong')
  const listColumn = el('div', { class: 'essay-list-col' })
  const detailColumn = el('div', { class: 'essay-detail-col' })
  const layout = el('div', { class: 'essay-layout' }, listColumn, detailColumn)

  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'hidden-input'
  })

  function stat(label: string, value: HTMLElement): HTMLElement {
    return el('div', { class: 'essay-stat' }, value, el('span', { text: label }))
  }

  function updateStats(): void {
    totalValue.textContent = String(essays.length)
    bigValue.textContent = String(essays.filter((essay) => essayKind(essay) === 'big').length)
    smallValue.textContent = String(essays.filter((essay) => essayKind(essay) === 'small').length)
  }

  function updateLayout(): void {
    layout.classList.toggle('show-detail', showDetail)
  }

  function renderListColumn(): void {
    clear(listColumn)
    listColumn.append(
      createEssayList(essays, filter, selectedId, {
        select,
        loadSample,
        openImport,
        deleteEssays
      })
    )
  }

  function renderDetailColumn(): void {
    clear(detailColumn)
    const current = essays.find((essay) => essay.id === selectedId) ?? null
    detailColumn.append(
      renderEssayDetail(current, onlyEn, {
        back: backToList,
        toggleOnlyEn
      })
    )
  }

  function refresh(): void {
    updateStats()
    renderListColumn()
    renderDetailColumn()
    updateLayout()
  }

  function persist(list: Essay[]): void {
    essays = list
    if (!saveEssays(essays)) showToast('保存失败：本机存储已满')
    if (!essays.some((essay) => essay.id === selectedId)) {
      selectedId = essays[0]?.id ?? ''
    }
    if (!essays.length) showDetail = false
    refresh()
  }

  function select(id: string): void {
    selectedId = id
    showDetail = true
    updateLayout()
    renderDetailColumn()
    if (window.matchMedia(NARROW).matches) window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function backToList(): void {
    showDetail = false
    updateLayout()
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function toggleOnlyEn(): void {
    onlyEn = !onlyEn
    renderDetailColumn()
  }

  function openImport(): void {
    fileInput.click()
  }

  function loadSample(): void {
    const merged = mergeEssays(essays, sampleEssays())
    persist(merged.list)
    showToast(merged.added ? `已载入 ${merged.added} 篇示例作文` : '示例作文已经在库里了')
  }

  function deleteEssays(ids: string[]): void {
    if (!ids.length) return
    const removed = new Set(ids)
    persist(essays.filter((essay) => !removed.has(essay.id)))
    showToast(`已删除 ${ids.length} 篇作文`)
  }

  function exportJson(): void {
    if (!essays.length) {
      showToast('作文库是空的')
      return
    }
    downloadJson(
      `kynext-essays-${new Date().toISOString().slice(0, 10)}.json`,
      exportEssays(essays)
    )
    showToast('已导出作文库')
  }

  async function handleImport(file: File): Promise<void> {
    let text = ''
    try {
      text = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }
    const result = importFromText(essays, text)
    if (result.error) {
      showToast(result.error)
      return
    }
    persist(result.list)
    showToast(result.added ? `已导入 ${result.added} 篇作文` : '这些作文已经在库里了')
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    if (file) void handleImport(file)
    fileInput.value = ''
  })

  const header = el(
    'header',
    { class: 'essay-head' },
    button('‹ 首页', { variant: 'ghost', onclick: ctx.home }),
    el(
      'div',
      { class: 'essay-head-main' },
      el('h1', { class: 'essay-head-title', text: '作文' }),
      el(
        'div',
        { class: 'essay-stats' },
        stat('篇数', totalValue),
        stat('大作文', bigValue),
        stat('小作文', smallValue)
      )
    ),
    el(
      'div',
      { class: 'essay-head-actions' },
      button('导入旧版数据', { variant: 'solid', onclick: openImport }),
      button('导出 JSON', { variant: 'ghost', onclick: exportJson })
    ),
    fileInput
  )

  root.append(el('div', { class: 'essay-module' }, header, layout))
  refresh()

  return () => {
    clear(root)
  }
}
