import { el } from '../../core/dom'
import { openPanel } from '../../core/ui'
import type { Article } from '../reader/model'
import { WORDS } from '../vocab/data/words'
import { VOCAB_FLAG } from '../vocab/data/meta'
import { loadBank } from '../math/store'
import { subjectName } from '../math/model'
import { loadEssays } from '../essay/store'
import { loadStore } from '../wrongbook/store'
import { loadSchedule } from '../schedule/store'
import { DAY_NAMES } from '../schedule/model'
import './style.css'

const GROUP_LIMIT = 8

/** 打开搜索时一次性快照各模块数据，输入过程只查快照（此前每敲一字全量解析四份 localStorage） */
type Snapshot = {
  bank: ReturnType<typeof loadBank>
  essays: ReturnType<typeof loadEssays>
  wrongItems: ReturnType<typeof loadStore>['items'][string][]
  courses: ReturnType<typeof loadSchedule>['courses']
}

/** 单词表小写并行索引，逐键搜索免重复 toLowerCase */
const WORD_INDEX = WORDS.map(([word, cn, , ipa, flags]) => ({
  word,
  cn,
  ipa,
  flags,
  lowerWord: word.toLowerCase(),
  lowerCn: cn.toLowerCase()
}))

type SearchHit = {
  title: string
  meta: string
  path: string
}

type SearchGroup = {
  title: string
  hits: SearchHit[]
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

function articleHit(article: Article, query: string): SearchHit | null {
  const headline = article.headline.toLowerCase()
  if (headline.includes(query)) {
    return {
      title: article.headline,
      meta: `${article.vol || '阅读'} · ${article.wordTotal} 词`,
      path: `read/${encodeURIComponent(article.id)}`
    }
  }
  for (const paragraph of article.paragraphs) {
    for (const sentence of paragraph) {
      if (sentence.en.toLowerCase().includes(query) || sentence.cn.toLowerCase().includes(query)) {
        return {
          title: clip(sentence.en, 56),
          meta: `${article.headline} · ${clip(sentence.cn, 36)}`,
          path: `read/${encodeURIComponent(article.id)}`
        }
      }
    }
  }
  return null
}

function collectGroups(articles: Article[], snapshot: Snapshot, query: string): SearchGroup[] {
  const groups: SearchGroup[] = []

  const articleHits: SearchHit[] = []
  for (const article of articles) {
    if (articleHits.length >= GROUP_LIMIT) break
    const hit = articleHit(article, query)
    if (hit) articleHits.push(hit)
  }
  if (articleHits.length) groups.push({ title: '文章', hits: articleHits })

  const wordHits: SearchHit[] = []
  for (const entry of WORD_INDEX) {
    if (wordHits.length >= GROUP_LIMIT) break
    if (entry.lowerWord.includes(query) || entry.lowerCn.includes(query)) {
      const tags = [
        entry.ipa,
        entry.flags & VOCAB_FLAG.CORE ? '真题核心' : '',
        entry.flags & VOCAB_FLAG.NAWL ? '学术' : ''
      ].filter(Boolean)
      wordHits.push({
        title: entry.word,
        meta: `${tags.length ? `${tags.join(' · ')} · ` : ''}${entry.cn}`,
        path: 'vocab'
      })
    }
  }
  if (wordHits.length) groups.push({ title: '单词', hits: wordHits })

  const mathHits: SearchHit[] = []
  for (const question of snapshot.bank) {
    if (mathHits.length >= GROUP_LIMIT) break
    const haystack = `${question.stem} ${question.chapter} ${question.topic} ${subjectName(question.subject)}`.toLowerCase()
    if (haystack.includes(query)) {
      mathHits.push({
        title: clip(question.stem.replace(/\$/g, ''), 56),
        meta: `${question.chapter || '未分类'} · ${question.topic || '数学'}`,
        path: 'math'
      })
    }
  }
  if (mathHits.length) groups.push({ title: '数学题', hits: mathHits })

  const essayHits: SearchHit[] = []
  for (const essay of snapshot.essays) {
    if (essayHits.length >= GROUP_LIMIT) break
    if (`${essay.title} ${essay.type} ${essay.year} ${essay.paper}`.toLowerCase().includes(query)) {
      essayHits.push({
        title: essay.title,
        meta: `${essay.type || '范文'} · ${essay.year} ${essay.paper}`.trim(),
        path: 'essay'
      })
    }
  }
  if (essayHits.length) groups.push({ title: '作文范文', hits: essayHits })

  const wrongHits: SearchHit[] = []
  for (const item of snapshot.wrongItems) {
    if (wrongHits.length >= GROUP_LIMIT) break
    const stem = item.snap.stem || item.src.title
    if (`${stem} ${item.src.topic} ${item.src.chapter}`.toLowerCase().includes(query)) {
      wrongHits.push({
        title: clip(stem.replace(/\$/g, ''), 56),
        meta: item.sub === 'math' ? '数学错题' : '英语错题',
        path: 'wrongbook'
      })
    }
  }
  if (wrongHits.length) groups.push({ title: '错题', hits: wrongHits })

  const courseHits: SearchHit[] = []
  for (const course of snapshot.courses) {
    if (courseHits.length >= GROUP_LIMIT) break
    if (`${course.name} ${course.room || ''} ${course.teacher || ''}`.toLowerCase().includes(query)) {
      courseHits.push({
        title: course.name,
        meta: `${DAY_NAMES[course.weekday - 1] || ''} · 第 ${course.periods.join('、')} 节${course.room ? ` · ${course.room}` : ''}`,
        path: 'schedule'
      })
    }
  }
  if (courseHits.length) groups.push({ title: '课程', hits: courseHits })

  return groups
}

export function openSearch(options: {
  articles: Article[]
  navigate: (path: string) => void
}): void {
  let close: () => void = () => undefined
  const snapshot: Snapshot = {
    bank: loadBank(),
    essays: loadEssays(),
    wrongItems: Object.values(loadStore().items),
    courses: loadSchedule().courses
  }
  let searchTimer = 0

  const input = el('input', {
    class: 'search-input',
    type: 'search',
    placeholder: '搜索文章、单词、题目、范文、错题、课程…',
    'aria-label': '全局搜索'
  })
  const results = el('div', { class: 'search-results' })

  function render(): void {
    const query = input.value.trim().toLowerCase()
    results.replaceChildren()
    if (!query) {
      results.append(el('p', { class: 'search-hint', text: '输入关键词，跨模块查找本机内容。' }))
      return
    }
    const groups = collectGroups(options.articles, snapshot, query)
    if (!groups.length) {
      results.append(el('p', { class: 'search-hint', text: `没有找到与「${input.value.trim()}」相关的内容。` }))
      return
    }
    for (const group of groups) {
      const box = el('div', { class: 'search-group' }, el('h4', { text: group.title }))
      for (const hit of group.hits) {
        const row = el(
          'button',
          { class: 'search-hit', type: 'button' },
          el('span', { class: 'search-hit-title', text: hit.title }),
          el('span', { class: 'search-hit-meta', text: hit.meta })
        )
        row.addEventListener('click', () => {
          close()
          options.navigate(hit.path)
        })
        box.append(row)
      }
      results.append(box)
    }
  }

  input.addEventListener('input', () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(render, 120)
  })

  const body = el('div', { class: 'search-body' }, input, results)
  close = openPanel({
    title: '全局搜索',
    subtitle: '文章 · 单词 · 题目 · 范文 · 错题 · 课程',
    body,
    size: 'l'
  })
  render()
  window.setTimeout(() => input.focus(), 30)
}
