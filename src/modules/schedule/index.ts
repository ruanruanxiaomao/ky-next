import type { ModuleMount } from '../../core/module'
import { clear, downloadJson, el, showToast } from '../../core/dom'
import { button, confirmAction, openPanel } from '../../core/ui'
import type { Course, ScheduleData, WeekRange } from './model'
import {
  COURSE_TYPES,
  DAY_NAMES,
  MAX_WEEK,
  addDays,
  courseActiveIn,
  dateOf,
  formatMonthDay,
  formatShortDate,
  parseWeeksInput,
  periodsText,
  todayWeekday,
  weekOf,
  weekStart,
  weeksText
} from './model'
import {
  exportSchedule,
  importFromText,
  loadLegacySchedule,
  loadSchedule,
  mergeSchedule,
  saveSchedule
} from './store'
import { sampleCourses } from './sample'
import './style.css'

function newCourseId(): string {
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function weeksInputValue(weeks: WeekRange[]): string {
  return weeks
    .map(([start, end, step]) => {
      const base = start === end ? String(start) : `${start}-${end}`
      return step && step > 1 ? `${base}/${step}` : base
    })
    .join(',')
}

export const mount: ModuleMount = (root, ctx) => {
  let data = loadSchedule()
  let viewWeek = Math.max(1, weekOf(new Date(), data))

  const page = el('div', { class: 'schedule-page' })
  const headMeta = el('p', { class: 'sched-sub' })
  const todayDate = el('h2', { class: 'sched-today-date' })
  const todayWeek = el('span', { class: 'sched-today-week' })
  const todayBody = el('div', { class: 'sched-today-body' })
  const weekbar = el('div', { class: 'sched-weekbar' })
  const weekBody = el('div', { class: 'sched-week-body' })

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

  const header = el(
    'header',
    { class: 'sched-head' },
    button('‹ 首页', { variant: 'ghost', onclick: () => ctx.home() }),
    el('div', { class: 'sched-head-main' }, el('h1', { class: 'sched-title', text: '课表' }), headMeta),
    el(
      'div',
      { class: 'sched-actions' },
      button('导入旧版课表', { variant: 'solid', onclick: openImportPanel }),
      button('导出 JSON', { variant: 'ghost', onclick: exportJson }),
      button('管理课程', { variant: 'ghost', onclick: openCourseManager }),
      button('新增课程', { variant: 'primary', onclick: () => openCoursePanel() }),
      fileInput
    )
  )

  const todaySection = el(
    'section',
    { class: 'sched-today' },
    el(
      'div',
      { class: 'sched-today-head' },
      el('div', {}, el('span', { class: 'sched-eyebrow', text: '今天' }), todayDate),
      todayWeek
    ),
    todayBody
  )

  page.append(header, todaySection, weekbar, weekBody)
  root.append(page)
  renderAll()

  function actualWeek(): number {
    return weekOf(new Date(), data)
  }

  function currentWeek(): number {
    return Math.max(1, actualWeek())
  }

  function coursesOn(weekday: number, week: number): Course[] {
    return data.courses
      .filter((course) => course.weekday === weekday && courseActiveIn(course, week))
      .sort((a, b) => (a.periods[0] ?? 0) - (b.periods[0] ?? 0))
  }

  function persist(next: ScheduleData): boolean {
    if (!saveSchedule(next)) {
      showToast('保存失败：本机存储已满')
      return false
    }
    data = next
    renderAll()
    return true
  }

  function renderAll(): void {
    renderHeader()
    renderToday()
    renderWeekbar()
    renderWeek()
  }

  function renderHeader(): void {
    const week = actualWeek()
    const weekLabel = week >= 1 ? `第 ${week} 周` : '假期中'
    headMeta.textContent = `${weekLabel} · ${data.semester || '未设置学期'}`
  }

  function renderToday(): void {
    clear(todayBody)
    const now = new Date()
    const weekday = todayWeekday(now)
    const week = weekOf(now, data)
    todayDate.textContent = `${formatMonthDay(now)} ${DAY_NAMES[weekday - 1]}`
    todayWeek.textContent = week >= 1 ? `第 ${week} 周` : '假期中'

    const list = week >= 1 ? coursesOn(weekday, week) : []
    if (!list.length) {
      todayBody.append(el('p', { class: 'sched-nocourse', text: '今天没有课' }))
      return
    }

    const box = el('div', { class: 'sched-today-list' })
    for (const course of list) {
      const room = course.room ? ` · ${course.room}` : ''
      box.append(
        button(`第 ${periodsText(course.periods)} 节 · ${course.name}${room}`, {
          variant: 'plain',
          className: 'sched-today-course',
          onclick: () => openCoursePanel(course.id)
        })
      )
    }
    todayBody.append(box)
  }

  function renderWeekbar(): void {
    clear(weekbar)
    const start = weekStart(viewWeek, data)
    const end = addDays(start, 6)

    weekbar.append(
      button('上一周', {
        size: 's',
        disabled: viewWeek <= 1,
        onclick: () => {
          viewWeek = Math.max(1, viewWeek - 1)
          renderWeekbar()
          renderWeek()
        }
      }),
      el(
        'div',
        { class: 'sched-week-label' },
        el('strong', { text: `第 ${viewWeek} 周` }),
        el('span', { text: `${formatShortDate(start)} 至 ${formatShortDate(end)}` })
      ),
      button('下一周', {
        size: 's',
        disabled: viewWeek >= MAX_WEEK,
        onclick: () => {
          viewWeek = Math.min(MAX_WEEK, viewWeek + 1)
          renderWeekbar()
          renderWeek()
        }
      }),
      button('本周', {
        size: 's',
        variant: 'ghost',
        className: 'sched-this-week',
        disabled: actualWeek() >= 1 && viewWeek === actualWeek(),
        onclick: () => {
          viewWeek = currentWeek()
          renderWeekbar()
          renderWeek()
        }
      })
    )
  }

  function renderWeek(): void {
    clear(weekBody)
    if (!data.courses.length) {
      weekBody.append(buildEmpty())
      return
    }
    weekBody.append(el('div', { class: 'sched-grid-wrap' }, buildGrid()), buildDayList())
  }

  function buildGrid(): HTMLElement {
    const grid = el('div', { class: 'sched-grid' })
    const nowWeek = actualWeek()
    const today = todayWeekday(new Date())
    const todayDay = nowWeek >= 1 && viewWeek === nowWeek ? today : 0

    grid.append(el('div', { class: 'sched-corner', text: '节次' }))
    for (let day = 1; day <= 7; day += 1) {
      grid.append(
        el(
          'div',
          { class: `sched-dayhead${day === todayDay ? ' today' : ''}` },
          el('b', { text: DAY_NAMES[day - 1] }),
          el('span', { text: formatShortDate(dateOf(viewWeek, day, data)) })
        )
      )
    }

    data.periods.forEach((period, row) => {
      grid.append(
        el(
          'div',
          { class: 'sched-period-label', style: `grid-column:1;grid-row:${row + 2}` },
          el('b', { text: String(period.n) }),
          el('span', { text: period.start })
        )
      )
      for (let day = 1; day <= 7; day += 1) {
        grid.append(
          el('div', {
            class: `sched-cell${day === todayDay ? ' today' : ''}`,
            style: `grid-column:${day + 1};grid-row:${row + 2}`
          })
        )
      }
    })

    for (let day = 1; day <= 7; day += 1) {
      for (const course of coursesOn(day, viewWeek)) {
        const positions = course.periods
          .map((n) => data.periods.findIndex((period) => period.n === n))
          .filter((index) => index >= 0)
        if (!positions.length) continue

        const first = Math.min(...positions)
        const last = Math.max(...positions)
        const span = last - first + 1
        const title = `${course.name} · ${DAY_NAMES[day - 1]} · 第 ${periodsText(course.periods)} 节`
        grid.append(
          el(
            'button',
            {
              class: 'sched-course',
              type: 'button',
              title,
              style: `grid-column:${day + 1};grid-row:${first + 2} / span ${span}`,
              onclick: () => openCoursePanel(course.id)
            },
            el('b', { text: course.name }),
            el('span', { text: course.room || '未填教室' })
          )
        )
      }
    }

    return grid
  }

  function buildDayList(): HTMLElement {
    const listBox = el('div', { class: 'sched-day-list' })
    const nowWeek = actualWeek()
    const today = todayWeekday(new Date())
    const order: number[] = []

    if (nowWeek >= 1 && viewWeek === nowWeek) {
      for (let index = 0; index < 7; index += 1) order.push(((today - 1 + index) % 7) + 1)
    } else {
      for (let day = 1; day <= 7; day += 1) order.push(day)
    }

    for (const day of order) {
      const list = coursesOn(day, viewWeek)
      const isToday = nowWeek >= 1 && viewWeek === nowWeek && day === today
      const section = el(
        'section',
        { class: `sched-day${isToday ? ' today' : ''}` },
        el(
          'div',
          { class: 'sched-day-head' },
          el('b', { text: `${DAY_NAMES[day - 1]}${isToday ? ' · 今天' : ''}` }),
          el('span', { text: formatShortDate(dateOf(viewWeek, day, data)) })
        )
      )

      if (!list.length) {
        section.append(el('p', { class: 'sched-day-empty', text: '没有课' }))
      } else {
        for (const course of list) {
          const row = button('', {
            variant: 'plain',
            className: 'sched-day-course',
            onclick: () => openCoursePanel(course.id)
          })
          const detail = [course.room, course.teacher].filter(Boolean).join(' · ')
          row.append(
            el('span', { class: 'sched-day-time', text: `第 ${periodsText(course.periods)} 节` }),
            el(
              'span',
              { class: 'sched-day-main' },
              el('b', { text: course.name }),
              el('span', { text: detail || '未填教室/教师' })
            ),
            el('span', { class: 'sched-day-weeks', text: weeksText(course.weeks) })
          )
          section.append(row)
        }
      }

      listBox.append(section)
    }

    return listBox
  }

  function buildEmpty(): HTMLElement {
    return el(
      'div',
      { class: 'sched-empty' },
      el('strong', { text: '课表还是空的' }),
      el('p', { text: '导入旧版课表，或先载入一份示例课表看看效果。' }),
      el(
        'div',
        { class: 'sched-empty-actions' },
        button('载入示例课表', { variant: 'primary', onclick: loadSamples }),
        button('导入旧版课表', { variant: 'solid', onclick: openImportPanel }),
        button('新增课程', { variant: 'ghost', onclick: () => openCoursePanel() })
      )
    )
  }

  function openCoursePanel(courseId?: string): void {
    const existing = courseId ? data.courses.find((course) => course.id === courseId) : undefined

    const nameInput = el('input', {
      class: 'sched-input',
      type: 'text',
      placeholder: '例如：高等数学'
    })
    nameInput.value = existing?.name ?? ''

    const daySelect = el('select', { class: 'sched-input', 'aria-label': '星期' })
    for (let day = 1; day <= 7; day += 1) {
      daySelect.append(el('option', { value: String(day), text: DAY_NAMES[day - 1] }))
    }
    daySelect.value = String(existing?.weekday ?? todayWeekday())

    const periodGrid = el('div', { class: 'sched-periods' })
    const periodBoxes: HTMLInputElement[] = []
    for (const period of data.periods) {
      const checkbox = el('input', {
        type: 'checkbox',
        value: String(period.n),
        class: 'sched-check'
      })
      checkbox.checked = existing ? existing.periods.includes(period.n) : period.n <= 2
      periodBoxes.push(checkbox)
      periodGrid.append(
        el(
          'label',
          { class: 'sched-period-opt' },
          checkbox,
          el('span', { text: `第${period.n}节 ${period.start}` })
        )
      )
    }

    const weeksInput = el('input', {
      class: 'sched-input',
      type: 'text',
      placeholder: '如 1-16 或 1-6,8-16'
    })
    weeksInput.value = existing ? weeksInputValue(existing.weeks) : '1-16'

    const roomInput = el('input', {
      class: 'sched-input',
      type: 'text',
      placeholder: '选填'
    })
    roomInput.value = existing?.room ?? ''

    const teacherInput = el('input', {
      class: 'sched-input',
      type: 'text',
      placeholder: '选填'
    })
    teacherInput.value = existing?.teacher ?? ''

    const typeSelect = el('select', { class: 'sched-input', 'aria-label': '课程类型' })
    const typeList = [...COURSE_TYPES]
    if (existing?.type && !typeList.includes(existing.type)) typeList.push(existing.type)
    for (const type of typeList) typeSelect.append(el('option', { value: type, text: type }))
    typeSelect.value = existing?.type ?? '讲课'

    const formField = (label: string, control: Node, extra?: Node): HTMLElement =>
      el('div', { class: 'sched-field' }, el('span', { class: 'sched-label', text: label }), control, extra)

    const body = el(
      'div',
      { class: 'sched-form' },
      formField('课程名称', nameInput),
      formField('星期', daySelect),
      formField('节次（可多选）', periodGrid),
      formField(
        '周次范围',
        weeksInput,
        el('p', { class: 'sched-hint', text: '支持 1-16、1-6,8-16；每两周一次写 1-16/2。' })
      ),
      el('div', { class: 'sched-form-row' }, formField('教室', roomInput), formField('教师', teacherInput)),
      formField('类型', typeSelect)
    )

    let close: () => void = () => undefined

    function saveCourse(): void {
      const name = nameInput.value.trim()
      if (!name) {
        showToast('请填写课程名称')
        return
      }

      const periods = periodBoxes
        .filter((box) => box.checked)
        .map((box) => Number(box.value))
        .sort((a, b) => a - b)
      if (!periods.length) {
        showToast('请至少选择一个节次')
        return
      }

      const weeks = parseWeeksInput(weeksInput.value)
      if (!weeks.length) {
        showToast('周次格式不对，请填写 1-16 这样的范围')
        return
      }

      const course: Course = {
        id: existing?.id ?? newCourseId(),
        name,
        weekday: Number(daySelect.value) || 1,
        periods,
        weeks,
        room: roomInput.value.trim(),
        teacher: teacherInput.value.trim(),
        type: typeSelect.value || '讲课'
      }

      const courses = existing
        ? data.courses.map((item) => (item.id === existing.id ? course : item))
        : [...data.courses, course]
      if (!persist({ ...data, courses })) return

      close()
      showToast(existing ? '课程已更新' : '课程已新增')
    }

    /* 编辑面板里未保存的表单不能被确认面板冲掉（openPanel 单例），故删除走两段式按钮 */
    let removeArmed = false
    const removeBtn = button('删除课程', {
      variant: 'solid',
      onclick: () => {
        if (!existing) return
        if (!removeArmed) {
          removeArmed = true
          removeBtn.textContent = '再次点击确认删除'
          return
        }
        const courses = data.courses.filter((item) => item.id !== existing.id)
        if (!persist({ ...data, courses })) return
        close()
        showToast('课程已删除')
      }
    })

    const footer: HTMLElement[] = []
    if (existing) footer.push(removeBtn)
    footer.push(
      button('保存', { variant: 'primary', onclick: saveCourse }),
      button('取消', { variant: 'ghost', onclick: () => close() })
    )

    close = openPanel({
      title: existing ? '编辑课程' : '新增课程',
      subtitle: existing
        ? `${DAY_NAMES[existing.weekday - 1]} · 第 ${periodsText(existing.periods)} 节`
        : '填写课程信息，保存到本机',
      body,
      footer
    })
  }

  function openCourseManager(): void {
    let close: () => void = () => undefined
    const selected = new Set<string>()
    const boxes: HTMLInputElement[] = []
    const countEl = el('b', { text: '0' })
    const deleteBtn = button('删除所选', {
      variant: 'solid',
      size: 's',
      disabled: true,
      onclick: () => {
        if (!selected.size) return
        const ids = Array.from(selected)
        confirmAction({
          title: '删除所选课程',
          message: `删除所选的 ${ids.length} 门课程？`,
          onConfirm: () => {
            const courses = data.courses.filter((course) => !selected.has(course.id))
            if (!persist({ ...data, courses })) return
            showToast(`已删除 ${ids.length} 门课程`)
          }
        })
      }
    })

    function syncBar(): void {
      countEl.textContent = String(selected.size)
      deleteBtn.disabled = !selected.size
      deleteBtn.classList.toggle('is-disabled', !selected.size)
      for (const box of boxes) box.checked = selected.has(box.value)
    }

    const body = el('div', { class: 'sched-manage' })
    if (!data.courses.length) {
      body.append(el('p', { class: 'sched-hint', text: '课表是空的。先导入旧版课表或新增课程。' }))
    } else {
      const bar = el(
        'div',
        { class: 'manage-bar sched-manage-bar' },
        el('span', { class: 'manage-count' }, '已选 ', countEl, ' 门'),
        button('全选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            for (const course of data.courses) selected.add(course.id)
            syncBar()
          }
        }),
        button('取消全选', {
          size: 's',
          variant: 'quiet',
          onclick: () => {
            selected.clear()
            syncBar()
          }
        }),
        deleteBtn
      )

      const list = el('div', { class: 'sched-manage-list' })
      for (const course of data.courses) {
        const box = el('input', {
          type: 'checkbox',
          class: 'manage-check',
          value: course.id,
          'aria-label': `选择 ${course.name}`
        })
        box.addEventListener('change', () => {
          if (box.checked) selected.add(course.id)
          else selected.delete(course.id)
          syncBar()
        })
        boxes.push(box)
        list.append(
          el(
            'div',
            { class: 'sched-manage-item' },
            box,
            el(
              'div',
              { class: 'sched-manage-main' },
              el('b', { text: course.name }),
              el('span', {
                class: 'sched-manage-meta',
                text: `${DAY_NAMES[course.weekday - 1]} · 第 ${periodsText(course.periods)} 节 · ${weeksText(
                  course.weeks
                )}${course.room ? ` · ${course.room}` : ''}`
              })
            ),
            button('编辑', {
              size: 's',
              variant: 'quiet',
              onclick: () => {
                close()
                openCoursePanel(course.id)
              }
            })
          )
        )
      }
      body.append(bar, list)
    }

    close = openPanel({
      title: '课程管理',
      subtitle: `共 ${data.courses.length} 门 · 勾选后批量删除`,
      body,
      size: 'l',
      footer: [button('关闭', { variant: 'ghost', onclick: () => close() })]
    })
  }

  function loadSamples(): void {
    const incoming: ScheduleData = { ...data, courses: sampleCourses(), practice: [] }
    const result = mergeSchedule(data, incoming)
    viewWeek = currentWeek()
    const next: ScheduleData = { ...result.data, semester: data.semester || '2026 秋季学期' }
    if (!persist(next)) return
    showToast(result.added ? `已载入 ${result.added} 门示例课程` : '示例课程已经在课表里了')
  }

  function applyImported(incoming: ScheduleData, label: string): void {
    if (!incoming.courses.length) {
      showToast(`${label}里没有课程`)
      return
    }
    const result = mergeSchedule(data, incoming, {
      periods: true,
      week1Monday: true,
      semester: incoming.semester !== '',
      weekOffset: true
    })
    viewWeek = Math.max(1, weekOf(new Date(), result.data))
    if (!persist(result.data)) return
    const updated = result.updated ? `，更新 ${result.updated} 门` : ''
    showToast(`已导入${label}：新增 ${result.added} 门${updated}`)
  }

  function openImportPanel(): void {
    const legacy = loadLegacySchedule()
    let close: () => void = () => undefined
    const body = el(
      'div',
      { class: 'sched-import' },
      el('p', {
        class: 'sched-hint',
        text: '支持旧版整包、{kySched_v1:"…"} 包装与课程数组；按 id 或 名称+星期+节次 去重。'
      }),
      el(
        'div',
        { class: 'sched-import-actions' },
        button(legacy ? '读取本机旧版课表' : '本机没有旧版课表', {
          variant: 'primary',
          disabled: !legacy,
          onclick: () => {
            if (!legacy) return
            close()
            applyImported(legacy, '旧版课表')
          }
        }),
        button('选择 JSON 文件', {
          variant: 'ghost',
          onclick: () => {
            close()
            fileInput.click()
          }
        })
      )
    )

    close = openPanel({
      title: '导入课表',
      subtitle: '旧版数据与课表 JSON 都从这里导入',
      body,
      footer: [button('取消', { variant: 'ghost', onclick: () => close() })]
    })
  }

  async function importFile(file: File): Promise<void> {
    let content = ''
    try {
      content = await file.text()
    } catch {
      showToast('读取文件失败')
      return
    }

    const result = importFromText(data, content)
    if (result.error) {
      showToast(result.error)
      return
    }

    viewWeek = Math.max(1, weekOf(new Date(), result.data))
    if (!persist(result.data)) return
    if (result.added) showToast(`已导入 ${result.added} 门课程`)
    else showToast(`已更新 ${result.updated} 门课程`)
  }

  function exportJson(): void {
    if (!data.courses.length) {
      showToast('课表是空的')
      return
    }
    downloadJson(`kynext-schedule-${new Date().toISOString().slice(0, 10)}.json`, exportSchedule(data))
    showToast('已导出课表 JSON')
  }

  return () => {
    clear(root)
  }
}
