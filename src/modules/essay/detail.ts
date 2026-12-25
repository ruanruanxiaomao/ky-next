import { el } from '../../core/dom'
import { button } from '../../core/ui'
import { Essay, sentenceCount, yearText } from './model'

export type EssayDetailHandlers = {
  back: () => void
  toggleOnlyEn: () => void
}

type PairView = {
  main: string
  zh: string
  note: string
}

function pairsSection(title: string, items: PairView[]): HTMLElement {
  const section = el(
    'section',
    { class: 'essay-section' },
    el('div', { class: 'essay-section-head' }, el('h2', { class: 'essay-section-title', text: title }))
  )
  if (!items.length) {
    section.append(el('p', { class: 'essay-pairs-empty', text: '暂无' }))
    return section
  }

  const list = el('ul', { class: 'essay-pair-list' })
  for (const item of items) {
    const row = el('li', { class: 'essay-pair' })
    if (item.main) row.append(el('b', { class: 'essay-pair-main', text: item.main }))
    if (item.zh) row.append(el('span', { class: 'essay-zh', text: item.zh }))
    if (item.note) row.append(el('span', { class: 'essay-note', text: item.note }))
    list.append(row)
  }
  section.append(list)
  return section
}

function renderEmpty(): HTMLElement {
  return el(
    'div',
    { class: 'essay-detail-empty' },
    el('strong', { text: '还没有可显示的作文' }),
    el('p', { text: '从左侧选择一篇作文；作文库为空时，可以在列表里载入示例或导入旧版 JSON。' })
  )
}

export function renderEssayDetail(
  essay: Essay | null,
  onlyEn: boolean,
  handlers: EssayDetailHandlers
): HTMLElement {
  if (!essay) return renderEmpty()

  const back = button('‹ 作文库', {
    variant: 'ghost',
    className: 'essay-back',
    onclick: handlers.back
  })

  const toggle = button('只看英文', {
    variant: 'quiet',
    size: 's',
    className: `essay-toggle${onlyEn ? ' on' : ''}`,
    title: '隐藏中文与注解，便于背诵',
    onclick: handlers.toggleOnlyEn
  })
  toggle.setAttribute('aria-pressed', String(onlyEn))

  const metaParts = [essay.type, yearText(essay), essay.paper].filter(Boolean)
  const meta = el('div', { class: 'essay-meta' })
  for (const part of metaParts) meta.append(el('span', { text: part }))
  if (essay.score !== '') meta.append(el('span', { class: 'essay-score', text: `参考 ${essay.score} 分` }))

  const head = el(
    'header',
    { class: 'essay-detail-head' },
    meta,
    el('h1', { text: essay.title })
  )

  const article = el(
    'article',
    { class: `essay-article${onlyEn ? ' only-en' : ''}` },
    el('div', { class: 'essay-detail-bar' }, back, el('span', { class: 'essay-detail-sp' }), toggle),
    head
  )

  if (essay.directions || essay.directionsZh) {
    const box = el('section', { class: 'essay-directions' })
    if (essay.directions) box.append(el('p', { class: 'essay-directions-en', text: essay.directions }))
    if (essay.directionsZh) box.append(el('p', { text: essay.directionsZh }))
    article.append(box)
  }

  if (essay.outline.length) {
    const outline = el('ol', { class: 'essay-outline' })
    for (const item of essay.outline) outline.append(el('li', { text: item }))
    article.append(
      el(
        'section',
        { class: 'essay-section' },
        el('div', { class: 'essay-section-head' }, el('h2', { class: 'essay-section-title', text: '提纲' })),
        outline
      )
    )
  }

  if (essay.comment) {
    article.append(
      el(
        'section',
        { class: 'essay-section' },
        el('div', { class: 'essay-section-head' }, el('h2', { class: 'essay-section-title', text: '点评' })),
        el('p', { class: 'essay-comment', text: essay.comment })
      )
    )
  }

  const modelSection = el(
    'section',
    { class: 'essay-section' },
    el(
      'div',
      { class: 'essay-section-head' },
      el('h2', { class: 'essay-section-title', text: '范文' }),
      el('span', { class: 'essay-section-meta', text: `${sentenceCount(essay)} 句` })
    )
  )
  if (essay.model.title) {
    modelSection.append(el('p', { class: 'essay-model-title', text: essay.model.title }))
  }

  const paragraphs = el('div', { class: 'essay-paras' })
  essay.model.paragraphs.forEach((group, index) => {
    const paragraph = el(
      'div',
      { class: 'essay-para' },
      el('div', { class: 'essay-para-label', text: `第 ${index + 1} 段` })
    )
    const sentences = el('ol', { class: 'essay-sents' })
    for (const sentence of group) {
      const row = el('li', { class: 'essay-sent' })
      if (sentence.en) row.append(el('p', { class: 'essay-en', text: sentence.en }))
      if (sentence.zh) row.append(el('p', { class: 'essay-zh', text: sentence.zh }))
      if (sentence.note) row.append(el('p', { class: 'essay-note', text: sentence.note }))
      sentences.append(row)
    }
    paragraph.append(sentences)
    paragraphs.append(paragraph)
  })
  modelSection.append(paragraphs)
  article.append(modelSection)

  article.append(
    el(
      'div',
      { class: 'essay-extras' },
      pairsSection(
        '好词',
        essay.words.map((word) => ({ main: word.w, zh: word.zh, note: word.note }))
      ),
      pairsSection(
        '句型',
        essay.patterns.map((pattern) => ({ main: pattern.en, zh: pattern.zh, note: pattern.note }))
      )
    )
  )

  return article
}
