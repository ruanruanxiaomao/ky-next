import { el, showToast } from '../../core/dom'
import { button } from '../../core/ui'
import {
  addWordToVocab,
  loadVocabData,
  markWordMastered,
  markWordWrong,
  RELATION_WORD_MAP,
  toggleWordFav,
  WORD_MAP
} from '../vocab/model'
import {
  getVocabDetail,
  matchesArticleVocabSurface,
  MATCH_KIND_LABEL,
  VOCAB_TIER_LABEL,
  type ArticleVocab,
  type MatchKind,
  type RelatedTrackedHint,
  type TextMatchSpan,
  type VocabDetail,
  type VocabFilterMode
} from '../vocab/matcher'
import { loadWordExample } from '../vocab/data/exampleLoader'

export type VocabPopoverContext = {
  matchKind?: MatchKind
  altLemmas?: string[]
  relatedTracked?: RelatedTrackedHint[]
  articleVocab?: ArticleVocab
}

const trackableWord = (lemma: string): boolean =>
  WORD_MAP.has(lemma) || WORD_MAP.has(lemma.toLowerCase()) || RELATION_WORD_MAP.has(lemma.toLowerCase())

export function buildHighlightedSentence(
  text: string,
  spans: TextMatchSpan[],
  dismissed?: Set<string>
): DocumentFragment {
  const fragment = document.createDocumentFragment()
  let cursor = 0
  for (const span of spans) {
    if (span.start < cursor || span.end > text.length) continue
    if (span.start > cursor) fragment.append(document.createTextNode(text.slice(cursor, span.start)))
    const attrs: Record<string, string> = {
      class: 'ky-w',
      'data-lemma': span.lemma,
      'data-tier': span.tier,
      'data-first': String(span.isFirst),
      'data-kind': span.matchKind,
      'data-start': String(span.start),
      'data-end': String(span.end)
    }
    if (span.fromArticle) attrs['data-article'] = '1'
    if (dismissed?.has(span.lemma.toLowerCase())) attrs['data-dismissed'] = '1'
    if (span.relatedTracked?.length) attrs['data-related'] = 'true'
    if (span.altLemmas?.length) attrs['data-alt'] = span.altLemmas.join('|')
    fragment.append(el('mark', attrs, span.surface))
    cursor = span.end
  }
  if (cursor < text.length) fragment.append(document.createTextNode(text.slice(cursor)))
  return fragment
}

export function vocabStatusText(detail: VocabDetail): string {
  if (detail.tier === 'wrong') {
    return detail.lapses > 0
      ? `错词 · 遗忘 ${detail.lapses} 次`
      : VOCAB_TIER_LABEL.wrong
  }
  return VOCAB_TIER_LABEL[detail.tier]
}

function actionFeedback(message: string): void {
  showToast(message)
}

function runWordAction(action: () => void, fallback: string): void {
  try {
    action()
  } catch (error) {
    actionFeedback(error instanceof Error ? error.message : fallback)
  }
}

function renderRelationRows(words: Array<{ w: string; ipa?: string; pos: string; cn: string }>, current: string) {
  const list = el('ul', { class: 'vocab-rel-list' })
  for (const item of words) {
    const isCurrent = item.w.toLowerCase() === current.toLowerCase()
    list.append(
      el(
        'li',
        { class: isCurrent ? 'vocab-rel-row current' : 'vocab-rel-row' },
        el('b', { text: item.w }),
        item.ipa ? el('span', { class: 'ipa', text: item.ipa }) : null,
        el('span', { class: 'pos', text: item.pos }),
        el('span', { class: 'vocab-rel-cn', text: item.cn })
      )
    )
  }
  return list
}

function buildRelations(detail: VocabDetail): HTMLElement[] {
  const nodes: HTMLElement[] = []
  if (detail.sim) {
    nodes.push(
      el(
        'section',
        { class: 'vocab-pop-section' },
        el('h4', { text: '形近词对比' }),
        renderRelationRows(detail.sim.words, detail.lemma),
        el('p', { class: 'vocab-pop-tip', text: detail.sim.tip })
      )
    )
  }
  if (detail.syn) {
    nodes.push(
      el(
        'section',
        { class: 'vocab-pop-section' },
        el('h4', { text: '近义辨析' }),
        renderRelationRows(detail.syn.words, detail.lemma),
        el('p', { class: 'vocab-pop-tip', text: detail.syn.diff }),
        detail.syn.ex ? el('p', { class: 'vocab-pop-ex', text: detail.syn.ex }) : null
      )
    )
  }
  return nodes
}

function buildRelatedBanner(related: RelatedTrackedHint[]): HTMLElement | null {
  if (!related.length) return null
  const text = related
    .slice(0, 4)
    .map((item) => `${item.lemma}（${item.kind === 'syn' ? '近义' : '形近'}·${VOCAB_TIER_LABEL[item.tier]}）`)
    .join('、')
  return el('div', { class: 'vocab-pop-related', text: `🔗 关联你的错词/收藏：${text}` })
}

function buildAltSwitcher(
  originLemma: string,
  alts: string[],
  lemmaRef: { value: string },
  onSwitch: () => void
): HTMLElement | null {
  const list = [...new Set([originLemma, ...alts])].filter(
    (item) => item.toLowerCase() !== lemmaRef.value.toLowerCase()
  )
  if (!list.length) return null
  const row = el('div', { class: 'vocab-pop-alts' }, el('span', { class: 'vocab-pop-alts-label', text: '也可指：' }))
  for (const alt of list) {
    const detail = getVocabDetail(alt, loadVocabData())
    const desc = detail ? `${detail.pos || ''} ${detail.cn}`.trim() : ''
    row.append(
      button(`${alt}${desc ? `（${desc.slice(0, 24)}）` : ''}`, {
        variant: 'quiet',
        size: 's',
        className: 'vocab-pop-alt',
        onclick: () => {
          lemmaRef.value = alt
          onSwitch()
        }
      })
    )
  }
  return row
}

function buildPopoverActions(
  detail: VocabDetail,
  lemma: string,
  onChanged: (lemma: string) => void,
  rerender: () => void
): HTMLElement | null {
  if (!trackableWord(lemma)) return null
  const addLabel = detail.inVocab ? '标为不认识' : '+ 加入复习'
  const reviewBtn = button(addLabel, {
    variant: 'primary',
    size: 's',
    onclick: () =>
      runWordAction(() => {
        if (detail.inVocab) {
          markWordWrong(lemma)
          actionFeedback(`已标为不认识：${detail.lemma}`)
        } else {
          const result = addWordToVocab(lemma)
          actionFeedback(
            result === 'added'
              ? `已加入复习：${detail.lemma}`
              : result === 'exists'
                ? `已在词库：${detail.lemma}`
                : '词库暂未收录这个词'
          )
        }
        onChanged(lemma)
        rerender()
      }, '操作失败')
  })
  const favBtn = button(detail.fav ? '★ 已收藏' : '★ 收藏', {
    variant: 'quiet',
    size: 's',
    onclick: () =>
      runWordAction(() => {
        const liked = toggleWordFav(lemma)
        actionFeedback(liked ? `已收藏：${detail.lemma}` : `已取消收藏：${detail.lemma}`)
        onChanged(lemma)
        rerender()
      }, '收藏失败')
  })
  const masteredBtn = button('✓ 已掌握', {
    variant: 'quiet',
    size: 's',
    onclick: () =>
      runWordAction(() => {
        markWordMastered(lemma)
        actionFeedback(`已标为掌握：${detail.lemma}`)
        onChanged(lemma)
        rerender()
      }, '标记失败')
  })
  return el('div', { class: 'vocab-pop-actions' }, reviewBtn, favBtn, masteredBtn)
}

function highlightExampleSentence(en: string, target: string): DocumentFragment {
  const fragment = document.createDocumentFragment()
  const segmenter = new Intl.Segmenter('en', { granularity: 'word' })
  let cursor = 0
  for (const seg of segmenter.segment(en)) {
    if (!seg.isWordLike || !matchesArticleVocabSurface(seg.segment, target)) continue
    if (seg.index > cursor) fragment.append(document.createTextNode(en.slice(cursor, seg.index)))
    fragment.append(el('mark', { class: 'vocab-pop-ex-hl', text: seg.segment }))
    cursor = seg.index + seg.segment.length
  }
  if (cursor < en.length) fragment.append(document.createTextNode(en.slice(cursor)))
  return fragment
}

function buildPopoverExample(lemma: string): HTMLElement {
  const box = el('div', { class: 'vocab-pop-example' }, el('div', { class: 'vocab-pop-example-skeleton' }))
  void loadWordExample(lemma).then((example) => {
    if (!box.isConnected) return
    if (!example) {
      box.remove()
      return
    }
    box.replaceChildren(
      el('h4', { text: '真题语境' }),
      el('p', { class: 'vocab-pop-example-en' }, highlightExampleSentence(example.en, lemma)),
      ...(example.zh ? [el('p', { class: 'vocab-pop-example-zh', text: `参考译文：${example.zh}` })] : []),
      ...(example.src ? [el('p', { class: 'vocab-pop-example-src', text: example.src })] : [])
    )
  })
  return box
}

function buildPopoverBody(
  lemma: string,
  surface: string,
  originLemma: string,
  ctx: VocabPopoverContext,
  onChanged: (lemma: string) => void,
  rerender: () => void,
  lemmaRef: { value: string }
): HTMLElement {
  const detail = getVocabDetail(lemma, loadVocabData())
  const article = ctx.articleVocab
  if (!detail) {
    return el(
      'div',
      { class: 'vocab-pop-body' },
      el(
        'div',
        { class: 'vocab-pop-word' },
        el('strong', { text: surface }),
        el('span', { class: 'vocab-pop-badge', text: '本文精读词' })
      ),
      article?.pos ? el('span', { class: 'pos', text: article.pos }) : null,
      article?.ipa ? el('span', { class: 'ipa', text: article.ipa }) : null,
      article?.cn ? el('p', { class: 'vocab-pop-cn', text: article.cn }) : null,
      el('p', { class: 'vocab-pop-tip', text: '该词来自本文精读词汇，尚未收录进 KY 词库。' })
    )
  }
  const same = surface.toLowerCase() === detail.lemma.toLowerCase()
  const kind = ctx.matchKind ?? 'exact'
  const kindBadge = el('span', { class: 'vocab-pop-badge', text: MATCH_KIND_LABEL[kind] })
  const ipaBadge = detail.ipa ? el('span', { class: 'vocab-pop-badge vocab-pop-ipa', text: detail.ipa }) : null
  const coreBadge =
    detail.flags && detail.flags & 1
      ? el('span', { class: 'vocab-pop-badge vocab-pop-core', text: '真题核心' })
      : detail.flags && detail.flags & 4
        ? el('span', { class: 'vocab-pop-badge vocab-pop-core', text: '学术词汇' })
        : null
  const freq = detail.freq > 0 ? el('span', { class: 'vocab-pop-badge', text: `考频 ${detail.freq}` }) : null
  const status = el('span', {
    class: 'vocab-pop-badge',
    'data-tier': detail.tier,
    text: vocabStatusText(detail)
  })
  return el(
    'div',
    { class: 'vocab-pop-body' },
    el(
      'div',
      { class: 'vocab-pop-word' },
      el('strong', { text: surface }),
      same ? null : el('span', { class: 'vocab-pop-arrow', text: `→ ${detail.lemma}` })
    ),
    el('div', { class: 'vocab-pop-badges' }, kindBadge, ipaBadge, coreBadge, freq, status),
    article?.cn
      ? el(
          'div',
          { class: 'vocab-pop-article-cn' },
          el('h4', { text: '本文语境释义' }),
          el('p', { class: 'vocab-pop-cn', text: article.cn }),
          article.pos ? el('span', { class: 'pos', text: article.pos }) : null,
          article.ipa ? el('span', { class: 'ipa', text: article.ipa }) : null
        )
      : null,
    article?.cn
      ? el('div', { class: 'vocab-pop-dict-cn' }, el('h4', { text: 'KY 词库释义' }), el('p', { class: 'vocab-pop-cn', text: detail.cn }))
      : el('p', { class: 'vocab-pop-cn', text: detail.cn }),
    buildRelatedBanner(ctx.relatedTracked ?? []),
    buildPopoverExample(detail.lemma),
    buildAltSwitcher(
      originLemma,
      [...(ctx.altLemmas ?? []), ...(detail.altLemmas ?? [])],
      lemmaRef,
      rerender
    ),
    ...buildRelations(detail),
    buildPopoverActions(detail, detail.lemma, onChanged, rerender)
  )
}

let closeCurrentPopover: (() => void) | null = null

export function closeVocabPopover(): void {
  closeCurrentPopover?.()
}

export function openVocabPopover(
  anchor: HTMLElement,
  lemma: string,
  surface: string,
  onChanged: (lemma: string) => void,
  ctx: VocabPopoverContext = {}
): void {
  closeVocabPopover()
  let closed = false
  const narrow = window.matchMedia('(max-width: 980px)').matches
  const pop = el('div', {
    class: narrow ? 'vocab-pop vocab-sheet' : 'vocab-pop',
    role: 'dialog',
    'aria-label': `词库详情：${lemma}`
  })
  const backdrop = narrow ? el('div', { class: 'vocab-sheet-backdrop' }) : null
  const lemmaRef = { value: lemma }

  const cleanup = (): void => {
    if (closed) return
    closed = true
    pop.remove()
    backdrop?.remove()
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('click', onOutside, true)
    window.removeEventListener('resize', closeVocabPopover)
    if (closeCurrentPopover === cleanup) closeCurrentPopover = null
  }
  closeCurrentPopover = cleanup

  const bodyWrap = el('div', { class: 'vocab-pop-wrap' })
  const rerender = (): void => {
    bodyWrap.replaceChildren(
      buildPopoverBody(lemmaRef.value, surface, lemma, ctx, onChanged, rerender, lemmaRef)
    )
    pop.setAttribute('aria-label', `词库详情：${lemmaRef.value}`)
    if (!narrow) positionPopover(pop, anchor)
  }

  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') cleanup()
  }
  const onOutside = (event: MouseEvent): void => {
    const target = event.target
    if (target instanceof Node && !pop.contains(target) && !anchor.contains(target)) cleanup()
  }
  const closeBtn = button('×', {
    variant: 'ghost',
    size: 's',
    className: 'vocab-pop-close',
    title: '关闭词库详情',
    onclick: cleanup
  })
  pop.append(el('div', { class: 'vocab-pop-head' }, closeBtn), bodyWrap)
  rerender()
  backdrop?.addEventListener('click', cleanup)
  document.body.append(...(backdrop ? [backdrop, pop] : [pop]))
  if (narrow) {
    pop.style.left = ''
    pop.style.top = ''
  } else {
    positionPopover(pop, anchor)
  }
  document.addEventListener('keydown', onKey)
  document.addEventListener('click', onOutside, true)
  window.addEventListener('resize', closeVocabPopover)
}

function positionPopover(pop: HTMLElement, anchor: HTMLElement): void {
  const rect = anchor.getBoundingClientRect()
  const width = pop.offsetWidth
  const height = pop.offsetHeight
  const margin = 12
  const left = Math.max(margin, Math.min(window.innerWidth - width - margin, rect.left + rect.width / 2 - width / 2))
  const below = rect.bottom + 8
  const top = below + height <= window.innerHeight - margin ? below : Math.max(margin, rect.top - height - 8)
  pop.style.left = `${Math.round(left)}px`
  pop.style.top = `${Math.round(top)}px`
}

export type BuiltinVocabOptions = {
  mode: VocabFilterMode
  dismissed: Set<string>
  showHidden: boolean
  onHide: (lemma: string, detail: VocabDetail) => void
  onRestore: (lemma: string, detail: VocabDetail) => void
}

export function buildSentenceVocabSection(
  spans: TextMatchSpan[],
  existingWords: string[],
  onChanged: (lemma: string) => void,
  options: BuiltinVocabOptions
): { node: HTMLElement | null; hiddenCount: number } {
  if (options.mode === 'article' || options.mode === 'off') {
    return { node: null, hiddenCount: 0 }
  }
  const seen = new Set(existingWords.map((word) => word.toLowerCase()))
  const vocabData = loadVocabData()
  const visible: VocabDetail[] = []
  const hidden: VocabDetail[] = []
  for (const span of spans) {
    const lower = span.lemma.toLowerCase()
    if (seen.has(lower)) continue
    seen.add(lower)
    const detail = getVocabDetail(span.lemma, vocabData)
    if (!detail) continue
    if (options.mode === 'all') {
      visible.push(detail)
      continue
    }
    if (options.mode === 'weak') {
      const weak = detail.tier === 'wrong' || detail.tier === 'fav' || detail.tier === 'due' || detail.fav
      if (weak) visible.push(detail)
      continue
    }
    if (detail.tier === 'mastered' || options.dismissed.has(lower)) hidden.push(detail)
    else visible.push(detail)
  }
  if (!visible.length && !(options.showHidden && hidden.length)) {
    return { node: null, hiddenCount: hidden.length }
  }

  const buildItem = (detail: VocabDetail, isHidden: boolean): HTMLElement => {
    const actionBtn = button(detail.inVocab ? '错词' : '+ 词库', {
      variant: 'quiet',
      size: 's',
      className: 'reader-vocab-add',
      onclick: () =>
        runWordAction(() => {
          if (detail.inVocab) {
            markWordWrong(detail.lemma)
            actionFeedback(`已标为不认识：${detail.lemma}`)
          } else {
            const result = addWordToVocab(detail.lemma)
            actionFeedback(
              result === 'added'
                ? `已加入词库：${detail.lemma}`
                : result === 'exists'
                  ? `词库已在复习：${detail.lemma}`
                  : '词库暂未收录这个词'
            )
          }
          onChanged(detail.lemma)
        }, '加入词库失败')
    })
    const hideBtn = button(isHidden ? '取消隐藏' : '✓ 熟词', {
      variant: 'ghost',
      size: 's',
      className: 'reader-vocab-hide',
      title: isHidden ? '恢复显示这个词' : '标为已掌握并在精读中隐藏',
      onclick: () =>
        runWordAction(() => {
          if (isHidden) options.onRestore(detail.lemma, detail)
          else options.onHide(detail.lemma, detail)
        }, isHidden ? '恢复显示失败' : '隐藏熟词失败')
    })
    const favBtn =
      !isHidden && trackableWord(detail.lemma)
        ? button(detail.fav ? '★ 已收藏' : '★ 收藏', {
            variant: 'quiet',
            size: 's',
            className: 'reader-vocab-add',
            onclick: () =>
              runWordAction(() => {
                const liked = toggleWordFav(detail.lemma)
                actionFeedback(liked ? `已收藏：${detail.lemma}` : `已取消收藏：${detail.lemma}`)
                onChanged(detail.lemma)
              }, '收藏失败')
          })
        : null
    return el(
      'li',
      { class: isHidden ? 'reader-vocab-item reader-hidden-item' : 'reader-vocab-item' },
      el(
        'div',
        { class: 'reader-vocab-head' },
        el(
          'div',
          { class: 'reader-vocab-main' },
          el('b', { text: detail.lemma }),
          el('span', { class: 'gk', text: vocabStatusText(detail) }),
          el('span', { class: 'pos', text: detail.freq > 0 ? `考频 ${detail.freq}` : '辨析词' })
        ),
        el('div', { class: 'reader-vocab-actions' }, ...(isHidden ? [] : [actionBtn, favBtn].filter((b): b is HTMLButtonElement => !!b)), hideBtn)
      ),
      el('div', { class: 'reader-vocab-cn', text: detail.cn })
    )
  }

  const list = el('ul', { class: 'reader-vocab-list' })
  for (const detail of visible) list.append(buildItem(detail, false))
  if (options.showHidden) {
    for (const detail of hidden) list.append(buildItem(detail, true))
  }
  return {
    node: el('div', { class: 'reader-vocab-inner' }, el('h4', { text: '本句命中内置词库' }), list),
    hiddenCount: hidden.length
  }
}
