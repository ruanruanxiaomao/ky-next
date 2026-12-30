import {
  dismissReaderWord,
  loadDismissedReaderWords,
  loadPrefs,
  savePrefs,
  undismissReaderWord
} from '../../core/store'
import { el, showToast } from '../../core/dom'
import { button, closePanel } from '../../core/ui'
import { setQuoteDoc } from '../../core/quoteDoc'
import { addWordToVocab, loadVocabData, markWordMastered, markWordWrong, unmarkWordMastered } from '../vocab/model'
import {
  getVocabDetail,
  matchArticleVocab,
  matchesArticleVocabSurface,
  type ArticleVocab,
  type MatchKind,
  type RelatedTrackedHint,
  type TextMatchSpan,
  type VocabFilterMode,
  type VocabTier
} from '../vocab/matcher'
import { Article, Sentence } from './model'
import {
  buildHighlightedSentence,
  buildSentenceVocabSection,
  closeVocabPopover,
  openVocabPopover,
  vocabStatusText
} from './vocabUi'
import { createTTS, loadTTSSettings, openTtsSettingsPanel, ttsSupported } from './tts'
import { leaveFocusMode, onFocusChange, toggleFocusMode } from '../../core/focus'
import { mcpQuote } from '../../core/mcp'
import './style.css'

export type ReaderHandlers = {
  back: () => void
  open: (id: string) => void
}

type FlatSentence = {
  p: number
  s: number
  sent: Sentence
  node: HTMLElement
  spans: TextMatchSpan[]
}

const VOCAB_MODES: Array<{ mode: VocabFilterMode; label: string; desc: string }> = [
  { mode: 'article', label: '仅精标词', desc: '只看 VC/本文标注的重难点词' },
  { mode: 'smart', label: '未掌握词', desc: '未掌握词库词 + 本文精标词' },
  { mode: 'weak', label: '薄弱/收藏', desc: '错词、收藏与今日待复习' },
  { mode: 'all', label: '全部词库', desc: '含已掌握与已隐藏词' },
  { mode: 'off', label: '纯净阅读', desc: '关闭所有高亮与右侧词汇' }
]

const ARTICLE_SEGMENTER = new Intl.Segmenter('en', { granularity: 'word' })

/** 将文章自带 sent.vocab 与内置词库命中合并，消除右侧有词、左侧无高亮的割裂。 */
export function mergeSentenceArticleVocab(
  sentText: string,
  builtinSpans: TextMatchSpan[],
  sentVocab: Array<{ w: string; ipa?: string; pos?: string; cn?: string }>
): TextMatchSpan[] {
  const spans: TextMatchSpan[] = builtinSpans.map((span) => ({ ...span }))
  const tokens = [...ARTICLE_SEGMENTER.segment(sentText)].filter((seg) => seg.isWordLike)
  const seenArticle = new Set<string>()
  for (const v of sentVocab) {
    if (!v.w) continue
    const info: ArticleVocab = {
      ...(v.ipa ? { ipa: v.ipa } : {}),
      ...(v.pos ? { pos: v.pos } : {}),
      ...(v.cn ? { cn: v.cn } : {})
    }
    for (const seg of tokens) {
      const surface = seg.segment
      if (!matchesArticleVocabSurface(surface, v.w)) continue
      const start = seg.index
      const end = seg.index + surface.length
      const overlap = spans.find((span) => start < span.end && end > span.start)
      if (overlap) {
        overlap.articleVocab = { ...info, ...overlap.articleVocab }
        overlap.fromArticle = true
        continue
      }
      const key = v.w.toLowerCase()
      const isFirst = !seenArticle.has(key)
      seenArticle.add(key)
      spans.push({
        start,
        end,
        surface,
        lemma: v.w,
        tier: 'article',
        matchKind: 'article',
        isFirst,
        fromArticle: true,
        articleVocab: info
      })
    }
  }
  return spans.sort((a, b) => a.start - b.start || a.end - b.end)
}

function tierVisible(
  mode: VocabFilterMode,
  tier: string,
  hasRelated = false,
  fromArticle = false,
  isDismissed = false
): boolean {
  if (mode === 'off') return false
  if (mode === 'all') return true
  if (isDismissed || tier === 'mastered') return false
  if (mode === 'article') return fromArticle || tier === 'article'
  if (mode === 'weak') return tier === 'wrong' || tier === 'fav' || tier === 'due' || hasRelated
  return true
}

const RICH_ALLOWED_TAGS = new Set([
  'b', 'i', 'em', 'strong', 'u', 's', 'code', 'mark', 'span', 'br', 'sub', 'sup'
])
const RICH_DROP_WITH_CONTENT = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'form', 'svg', 'math', 'template'
])

function appendSanitized(target: HTMLElement | DocumentFragment, source: Node, depth: number): void {
  if (depth > 12) {
    if (source.textContent) target.append(document.createTextNode(source.textContent))
    return
  }
  for (const node of Array.from(source.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      target.append(document.createTextNode(node.textContent || ''))
      continue
    }
    if (node.nodeType !== Node.ELEMENT_NODE || !(node instanceof Element)) continue
    const tag = node.tagName.toLowerCase()
    if (RICH_DROP_WITH_CONTENT.has(tag)) continue
    if (!RICH_ALLOWED_TAGS.has(tag)) {
      appendSanitized(target, node, depth + 1)
      continue
    }
    const clean = document.createElement(tag)
    const cls = node.getAttribute('class') || ''
    if (/^[a-zA-Z0-9 _-]{1,80}$/.test(cls)) clean.setAttribute('class', cls)
    appendSanitized(clean, node, depth + 1)
    target.append(clean)
  }
}

/** 白名单重建 DOM：先用禁脚本的 DOMParser 解析，再只克隆安全行内标签与纯文本，杜绝 javascript: 与事件属性。 */
function richText(target: HTMLElement, html: string): void {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const fragment = document.createDocumentFragment()
  appendSanitized(fragment, parsed.body, 0)
  target.replaceChildren(fragment)
}

function buildQuiz(article: Article): HTMLElement | null {
  if (!article.quiz) return null
  const quiz = article.quiz
  const total = quiz.questions.length
  const answered = new Set<number>()
  let correct = 0

  const score = el('div', { class: 'quiz-score', text: `共 ${total} 题 · 作答后显示解析` })
  const box = el('div', { class: 'quiz' }, score)

  quiz.questions.forEach((q, qi) => {
    const options = el('div', { class: 'quiz-options' })
    const explain = el('p', { class: 'quiz-explain', text: q.explanation || '暂无解析' })
    explain.hidden = true

    q.options.forEach((opt, oi) => {
      const option = el(
        'button',
        { class: 'quiz-option', type: 'button' },
        el('b', { text: 'ABCD'[oi] || String(oi + 1) }),
        el('span', { text: opt })
      )
      option.addEventListener('click', () => {
        const first = !answered.has(qi)
        if (first) {
          answered.add(qi)
          if (oi === q.correct) correct += 1
          score.textContent = `已答 ${answered.size}/${total} · 正确 ${correct}`
        }
        Array.from(options.children).forEach((child, ci) => {
          child.classList.toggle('right', ci === q.correct)
          child.classList.toggle('wrong', ci === oi && oi !== q.correct)
        })
        explain.hidden = false
      })
      options.append(option)
    })

    box.append(
      el(
        'div',
        { class: 'quiz-q' },
        el(
          'div',
          { class: 'quiz-stem' },
          el('span', { class: 'quiz-tag', text: q.tag || `第 ${qi + 1} 题` }),
          el('span', { text: q.stem })
        ),
        options,
        explain
      )
    )
  })

  return box
}

export function renderReader(
  root: HTMLElement,
  article: Article,
  articles: Article[],
  startSentence: number,
  handlers: ReaderHandlers
): () => void {
  const flat: FlatSentence[] = []
  const paper = el('article', { class: 'reader-paper' })
  const hasQuiz = !!article.quiz
  let vocabData = loadVocabData()
  let dismissed = loadDismissedReaderWords()
  let vocabMode: VocabFilterMode = article.vocabMode || loadPrefs().readerVocabHighlight
  let hideCn = loadPrefs().readerHideCn
  let revealCnOnce = false
  let showHiddenInSentence = false
  paper.dataset.vocabFilter = vocabMode
  const articleMatch = matchArticleVocab(article.paragraphs, vocabData, 'all')

  /* 引用到 AI 时附带整篇文章；标题单独给出 */
  const quoteTitle = article.headlineEm ? `${article.headline} ${article.headlineEm}` : article.headline
  const quoteBody = [
    article.deck || '',
    ...article.paragraphs.map((group) => group.map((sent) => sent.en).join(' ').trim())
  ]
    .filter(Boolean)
    .join('\n\n')
  setQuoteDoc({
    title: quoteTitle,
    text: quoteBody,
    ...(article.vcConversationId ? { vcConversationId: article.vcConversationId } : {}),
    ...(article.vcSessionTitle ? { vcSessionTitle: article.vcSessionTitle } : {})
  })

  const plainNote = (html: string): string =>
    html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

  let quoteBusy = false
  async function pushToVc(markdown: string): Promise<void> {
    if (quoteBusy) return
    quoteBusy = true
    try {
      await mcpQuote({
        markdown,
        title: quoteTitle,
        ...(article.vcConversationId
          ? { fullText: quoteBody, conversationId: article.vcConversationId }
          : {})
      })
      showToast(
        article.vcConversationId ? '已引用到 VC 原会话输入框（未自动发送）' : '已引用到 VC 输入框'
      )
    } catch (error) {
      const reason = error instanceof Error ? error.message : '引用到 VC 失败'
      try {
        await navigator.clipboard.writeText(markdown)
        showToast(`${reason}；已复制引用到剪贴板`)
      } catch {
        showToast(`${reason}；请手动复制`)
      }
    } finally {
      quoteBusy = false
    }
  }

  const askOriginToVc = (): void => {
    void pushToVc(`> 我正在读这篇 KY 精读：《${quoteTitle}》。\n\n想就这篇精读继续向你提问：`)
  }

  const originChip =
    article.vcConversationId || article.vcSessionTitle
      ? button(
          `❝ 来自 VC：${article.vcSessionTitle || '原会话'}`,
          {
            variant: 'quiet',
            size: 's',
            className: 'paper-origin-chip',
            title: '点按切回 VC 原会话并把本篇上下文带入输入框',
            onclick: askOriginToVc
          }
        )
      : null

  paper.append(
    el(
      'header',
      { class: 'paper-head' },
      el(
        'div',
        { class: 'paper-eyebrow-row' },
        el(
          'div',
          { class: 'paper-eyebrow' },
          el('span', { text: article.vol || 'KY · 阅读' }),
          el('span', { text: article.date || '' })
        ),
        originChip
      ),
      el(
        'h1',
        { class: 'paper-title' },
        article.headline,
        article.headlineEm ? el('em', { text: article.headlineEm }) : null
      ),
      article.deck ? el('p', { class: 'paper-deck', text: article.deck }) : null
    )
  )

  article.paragraphs.forEach((group, p) => {
    const para = el('p', { class: 'para' })
    group.forEach((sent, s) => {
      const spans = mergeSentenceArticleVocab(
        sent.en,
        articleMatch.sentences[p]?.[s] ?? [],
        sent.vocab
      )
      const node = el('button', { class: 'sentence', type: 'button' })
      node.append(buildHighlightedSentence(sent.en, spans, dismissed))
      const item: FlatSentence = { p, s, sent, node, spans }
      flat.push(item)
      node.addEventListener('click', () => select(flat.indexOf(item), true))
      para.append(node, ' ')
    })
    paper.append(para)
  })

  /* ── 朗读：浏览器原生 Web Speech API ───────────────── */
  const supported = ttsSupported()
  let settings = loadTTSSettings()
  let speakingNode: HTMLElement | null = null
  let detachVoices: (() => void) | null = null

  function clearSpeaking(): void {
    speakingNode?.classList.remove('speaking')
    speakingNode = null
  }

  function markSpeaking(index: number): void {
    clearSpeaking()
    const node = flat[index]?.node
    if (!node) return
    node.classList.add('speaking')
    speakingNode = node
    node.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  const tts = createTTS({
    getSettings: () => settings,
    onSentence: (index) => {
      markSpeaking(index)
      syncReadButton()
    },
    onStop: () => {
      clearSpeaking()
      syncReadButton()
    }
  })

  const readBtn = supported
    ? button('朗读本页', { variant: 'quiet', size: 's', onclick: () => toggleReadPage() })
    : null
  const ttsBtn = supported
    ? button('朗读设置', { variant: 'quiet', size: 's', onclick: () => openTtsSettings() })
    : null
  let thumbSpeakBtn: HTMLButtonElement | null = null

  function syncReadButton(): void {
    if (readBtn) readBtn.textContent = tts.isSpeaking() ? '停止朗读' : '朗读本页'
    if (thumbSpeakBtn) thumbSpeakBtn.textContent = tts.isSpeaking() ? '停止' : '朗读'
  }

  function toggleReadPage(): void {
    if (!supported) return
    if (tts.isSpeaking()) {
      tts.stop()
      return
    }
    const items = flat.map((item, index) => ({ text: item.sent.en, index }))
    tts.speak(items, 0, !settings.continuous)
  }

  function speakSelected(): void {
    if (!supported || current < 0) return
    const items = flat.map((item, index) => ({ text: item.sent.en, index }))
    tts.speak(items, current, true)
  }

  function toggleSpeakSelected(): void {
    if (!supported || current < 0) return
    if (tts.isSpeaking()) {
      tts.stop()
      return
    }
    speakSelected()
  }

  function openTtsSettings(): void {
    if (!supported) return
    openTtsSettingsPanel({
      tts,
      getSettings: () => settings,
      setSettings: (next) => {
        settings = next
      },
      onVoicesChange: (detach) => {
        detachVoices?.()
        detachVoices = detach
      }
    })
  }

  /* ── 右侧精读 / 练习栏（宽屏停靠，窄屏底部面板） ── */
  const tabSentence = button('句子精读', { size: 's', className: 'rail-tab' })
  const tabQuiz = hasQuiz ? button('本篇练习', { size: 's', className: 'rail-tab' }) : null
  const tabs = el('div', { class: 'rail-tabs' }, tabSentence, tabQuiz)
  const sentenceIndex = el('div', { class: 'detail-index' })
  const sentenceBody = el('div', { class: 'detail-body' })
  const detailPrevBtn = button('‹', {
    variant: 'ghost',
    size: 's',
    className: 'detail-step',
    title: '上一句',
    onclick: () => select(current - 1, true)
  })
  detailPrevBtn.setAttribute('aria-label', '上一句')
  const detailNextBtn = button('›', {
    variant: 'ghost',
    size: 's',
    className: 'detail-step',
    title: '下一句',
    onclick: () => select(current + 1, true)
  })
  detailNextBtn.setAttribute('aria-label', '下一句')
  const hideCnBtn = button(hideCn ? '显译文' : '遮译文', {
    variant: 'ghost',
    size: 's',
    className: 'detail-hide-cn',
    title: hideCn ? '显示当前文章译文' : '遮住译文练盲读',
    onclick: () => {
      hideCn = !hideCn
      revealCnOnce = !hideCn
      hideCnBtn.textContent = hideCn ? '显译文' : '遮译文'
      hideCnBtn.title = hideCn ? '显示当前文章译文' : '遮住译文练盲读'
      savePrefs({ readerHideCn: hideCn })
      if (current >= 0) renderSentence(sentenceIndex, sentenceBody, flat[current])
    }
  })
  const speakSentenceBtn = supported
    ? button('朗读', {
        variant: 'ghost',
        size: 's',
        className: 'detail-speak',
        onclick: () => speakSelected()
      })
    : null
  const askVcBtn = button('问 VC', {
    variant: 'quiet',
    size: 's',
    className: 'detail-ask-vc',
    title: '把当前句英文、译文与词汇/长难句注释一键带回 VC 会话输入框（不用再划词）',
    onclick: () => {
      const item = flat[current]
      if (!item) {
        showToast('先点正文里的一句，再点「问 VC」')
        return
      }
      const { p, s, sent } = item
      const lines = [`> ${sent.en}`, '', `译文：${sent.cn || '（暂无）'}`]
      const vocab = sent.vocab
        .slice(0, 8)
        .map((v) => `${v.w}${v.cn ? `（${v.cn}）` : ''}`)
        .join('、')
      const syntax = sent.syntax.map(plainNote).filter(Boolean).join('；')
      if (vocab) lines.push('', `重点词汇：${vocab}`)
      if (syntax) lines.push('', `长难句注释：${syntax}`)
      lines.push('', `— 摘自《${quoteTitle}》第 ${p + 1} 段第 ${s + 1} 句`)
      void pushToVc(lines.join('\n'))
    }
  })
  const detailHead = el(
    'div',
    { class: 'detail-head' },
    el(
      'div',
      { class: 'detail-head-nav' },
      detailPrevBtn,
      sentenceIndex,
      detailNextBtn
    ),
    el(
      'div',
      { class: 'detail-head-actions' },
      hideCnBtn,
      askVcBtn,
      speakSentenceBtn
    )
  )
  const sentencePane = el('section', { class: 'rail-pane' }, detailHead, sentenceBody)
  const quizNode = buildQuiz(article)
  const quizPane = el('section', { class: 'rail-pane' }, quizNode)
  quizPane.hidden = true

  const closeBtn = el('button', {
    class: 'panel-close rail-close',
    type: 'button',
    text: '×',
    'aria-label': '收起',
    onclick: () => closeRail()
  })
  const rail = el(
    'div',
    { class: 'panel flush rail-panel' },
    el('div', { class: 'panel-head rail-head' }, tabs, closeBtn),
    el('div', { class: 'panel-body rail-body' }, sentencePane, quizPane)
  )
  const side = el('aside', { class: 'reader-side' }, rail)

  const index = articles.findIndex((a) => a.id === article.id)
  const prev = index > 0 ? articles[index - 1] : null
  const next = index >= 0 && index < articles.length - 1 ? articles[index + 1] : null
  paper.append(
    el(
      'nav',
      { class: 'reader-nav' },
      prev
        ? button(`‹ ${prev.headline}`, { onclick: () => handlers.open(prev.id) })
        : el('span', { class: 'nav-sp' }),
      next
        ? button(`${next.headline} ›`, { onclick: () => handlers.open(next.id) })
        : el('span', { class: 'nav-sp' })
    )
  )

  const focusBtn = button('专注', {
    variant: 'quiet',
    size: 's',
    className: 'focus-toggle',
    onclick: () => toggleFocusMode()
  })
  const offFocus = onFocusChange((on) => {
    focusBtn.textContent = on ? '退出专注' : '专注'
    focusBtn.setAttribute('aria-pressed', String(on))
  })

  const vocabMenu = el('div', {
    class: 'reader-vocab-menu',
    role: 'menu',
    'aria-label': '词标模式',
    hidden: true
  })
  const menuEntries = new Map<VocabFilterMode, { btn: HTMLButtonElement; count: HTMLElement }>()
  for (const def of VOCAB_MODES) {
    const count = el('span', { class: 'reader-vocab-menu-count', text: '' })
    const btn = button('', {
      variant: 'plain',
      className: 'reader-vocab-menu-item',
      onclick: () => setVocabMode(def.mode)
    })
    btn.dataset.mode = def.mode
    btn.append(
      el('span', { class: 'reader-vocab-menu-label', text: def.label }),
      count,
      el('small', { class: 'reader-vocab-menu-desc', text: def.desc })
    )
    menuEntries.set(def.mode, { btn, count })
    vocabMenu.append(btn)
  }
  const vocabPickerBtn = button('', {
    variant: 'quiet',
    size: 's',
    className: 'reader-vocab-picker',
    onclick: () => {
      vocabMenu.hidden = !vocabMenu.hidden
      vocabPickerBtn.setAttribute('aria-expanded', String(!vocabMenu.hidden))
    }
  })
  vocabPickerBtn.setAttribute('aria-expanded', 'false')
  const pickerWrap = el('div', { class: 'reader-vocab-picker-wrap' }, vocabPickerBtn, vocabMenu)

  function closeVocabMenu(): void {
    vocabMenu.hidden = true
    vocabPickerBtn.setAttribute('aria-expanded', 'false')
  }

  const onMenuKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') closeVocabMenu()
  }
  const onMenuOutside = (event: MouseEvent): void => {
    if (!(event.target instanceof Node) || !pickerWrap.contains(event.target)) closeVocabMenu()
  }
  document.addEventListener('keydown', onMenuKey)
  document.addEventListener('click', onMenuOutside, true)

  function refreshVocabCounts(): void {
    let article = 0
    let smart = 0
    let weak = 0
    let all = 0
    for (const mark of paper.querySelectorAll<HTMLElement>('mark.ky-w')) {
      const lemma = mark.dataset.lemma
      if (!lemma) continue
      const tier = (mark.dataset.tier as VocabTier) || 'new'
      const dismissedWord = mark.dataset.dismissed === '1'
      const fromArticle = mark.dataset.article === '1'
      all += 1
      if (!dismissedWord && tier !== 'mastered') {
        smart += 1
        if (fromArticle || tier === 'article') article += 1
      }
      if (tier === 'wrong' || tier === 'fav' || tier === 'due') weak += 1
    }
    const counts: Record<VocabFilterMode, number> = {
      article,
      smart,
      weak,
      unmastered: smart,
      all,
      off: 0
    }
    for (const def of VOCAB_MODES) {
      const entry = menuEntries.get(def.mode)
      if (!entry) continue
      const active = def.mode === vocabMode
      entry.btn.classList.toggle('on', active)
      entry.btn.setAttribute('aria-pressed', String(active))
      entry.count.textContent = def.mode === 'off' ? '' : `(${counts[def.mode]})`
    }
    const currentLabel = VOCAB_MODES.find((def) => def.mode === vocabMode)?.label || '词标'
    vocabPickerBtn.textContent =
      vocabMode === 'off' ? '词标 · 关 ▾' : `词标 · ${currentLabel} (${counts[vocabMode]}) ▾`
  }

  function setVocabMode(next: VocabFilterMode): void {
    vocabMode = next
    paper.dataset.vocabFilter = next
    closeVocabMenu()
    closeVocabPopover()
    savePrefs({ readerVocabHighlight: next })
    showHiddenInSentence = false
    refreshVocabCounts()
    if (current >= 0) renderSentence(sentenceIndex, sentenceBody, flat[current])
  }

  refreshVocabCounts()

  const top = el(
    'div',
    { class: 'reader-top' },
    button('‹ 文章库', { variant: 'ghost', onclick: handlers.back }),
    el('span', {
      class: 'reader-meta',
      text: `${article.wordTotal} 词 · 约 ${article.readMin || Math.max(1, Math.round(article.wordTotal / 200))} 分钟`
    }),
    pickerWrap,
    el('span', { class: 'reader-top-sp' }),
    readBtn,
    ttsBtn,
    focusBtn
  )

  const thumbPrev = button('上一句', {
    variant: 'quiet',
    size: 's',
    className: 'reader-thumb-btn',
    onclick: () => select(current - 1, true)
  })
  thumbSpeakBtn = supported
    ? button('朗读', {
        variant: 'primary',
        size: 's',
        className: 'reader-thumb-btn',
        onclick: () => toggleSpeakSelected()
      })
    : null
  const thumbNext = button('下一句', {
    variant: 'quiet',
    size: 's',
    className: 'reader-thumb-btn',
    onclick: () => select(current + 1, true)
  })
  const thumb = el(
    'div',
    { class: 'reader-thumb', role: 'group', 'aria-label': '句子快捷操作' },
    thumbPrev,
    thumbSpeakBtn,
    thumbNext
  )

  root.append(top, el('div', { class: 'reader-layout' }, paper, side), thumb)

  let current = -1
  let tab: 'sentence' | 'quiz' = 'sentence'

  function isNarrow(): boolean {
    return window.matchMedia('(max-width: 980px)').matches
  }

  function setTab(nextTab: 'sentence' | 'quiz'): void {
    tab = nextTab
    tabSentence.classList.toggle('on', tab === 'sentence')
    tabQuiz?.classList.toggle('on', tab === 'quiz')
    sentencePane.hidden = tab !== 'sentence'
    quizPane.hidden = tab !== 'quiz'
  }

  function openRail(nextTab: 'sentence' | 'quiz'): void {
    setTab(nextTab)
    side.classList.add('side-open')
  }

  function closeRail(): void {
    side.classList.remove('side-open')
  }

  function syncMarkStates(): void {
    for (const mark of paper.querySelectorAll<HTMLElement>('mark.ky-w')) {
      const lower = (mark.dataset.lemma || '').toLowerCase()
      if (!lower) continue
      const detail = getVocabDetail(lower, vocabData)
      if (detail) mark.dataset.tier = detail.tier
      if (dismissed.has(lower)) mark.dataset.dismissed = '1'
      else mark.removeAttribute('data-dismissed')
    }
    refreshVocabCounts()
  }

  function hideWord(word: string): void {
    try {
      if (!markWordMastered(word)) dismissReaderWord(word)
    } catch (error) {
      showToast(error instanceof Error ? error.message : '隐藏熟词失败')
      return
    }
    vocabData = loadVocabData()
    dismissed = loadDismissedReaderWords()
    syncMarkStates()
    showToast(`已隐藏熟词：${word}`)
    if (current >= 0) renderSentence(sentenceIndex, sentenceBody, flat[current])
  }

  function restoreWord(word: string, detail?: { tier?: string; inVocab?: boolean; lemma?: string }): void {
    const lower = word.toLowerCase()
    try {
      if (dismissed.has(lower)) undismissReaderWord(word)
      else if (detail?.tier === 'mastered' && detail.inVocab) unmarkWordMastered(detail.lemma || word)
      else undismissReaderWord(word)
    } catch (error) {
      showToast(error instanceof Error ? error.message : '恢复显示失败')
      return
    }
    vocabData = loadVocabData()
    dismissed = loadDismissedReaderWords()
    syncMarkStates()
    showToast(`已恢复显示：${word}`)
    if (current >= 0) renderSentence(sentenceIndex, sentenceBody, flat[current])
  }

  function renderSentence(indexEl: HTMLElement, body: HTMLElement, item: FlatSentence | null): void {
    body.replaceChildren()
    if (!item) {
      indexEl.textContent = '精读'
      body.append(
        el(
          'div',
          { class: 'detail-empty' },
          el('strong', { text: '点正文里的任意一句' }),
          el('p', { text: '译文、考纲词汇与长难句会显示在这里，文章始终留在左侧。' })
        )
      )
      return
    }
    const { p, s, sent } = item
    indexEl.textContent = `第 ${p + 1} 段 · 第 ${s + 1} 句`
    body.append(el('p', { class: 'detail-en', text: sent.en }))

    if (hideCn && !revealCnOnce && sent.cn) {
      const masked = el('button', {
        class: 'detail-cn-masked',
        type: 'button',
        text: '点击显示本句译文'
      })
      masked.addEventListener('click', () => {
        revealCnOnce = true
        renderSentence(indexEl, body, item)
      })
      body.append(masked)
    } else {
      body.append(
        el('p', { class: sent.cn ? 'detail-cn' : 'detail-cn muted', text: sent.cn || '暂无译文' })
      )
    }

    type VocabEntry = { w: string; ipa: string; pos: string; cn: string; gk: boolean; detail: ReturnType<typeof getVocabDetail> }
    const entries: VocabEntry[] = sent.vocab.map((v) => ({
      ...v,
      detail: getVocabDetail(v.w, vocabData)
    }))
    const articleVisible: VocabEntry[] = []
    const articleHidden: VocabEntry[] = []
    for (const entry of entries) {
      const lower = entry.w.toLowerCase()
      const isDismissed = dismissed.has(lower)
      const isMastered = entry.detail?.tier === 'mastered'
      const weak =
        entry.detail &&
        (entry.detail.tier === 'wrong' ||
          entry.detail.tier === 'fav' ||
          entry.detail.tier === 'due' ||
          entry.detail.fav)
      if (vocabMode === 'article' || vocabMode === 'smart') {
        if (isDismissed || isMastered) articleHidden.push(entry)
        else articleVisible.push(entry)
      } else if (vocabMode === 'weak') {
        if (weak) articleVisible.push(entry)
      } else if (vocabMode !== 'off') {
        articleVisible.push(entry)
      }
    }

    const buildArticleItem = (entry: VocabEntry, isHidden: boolean): HTMLElement => {
      const detail = entry.detail
      const actionBtn = button(detail?.inVocab ? '错词' : '+ 词库', {
        variant: 'quiet',
        size: 's',
        className: 'reader-vocab-add',
        onclick: () => {
          try {
            if (detail?.inVocab) {
              markWordWrong(detail.lemma)
              showToast(`已标为不认识：${detail.lemma}`)
            } else {
              const result = addWordToVocab(entry.w)
              showToast(
                result === 'added'
                  ? `已加入词库：${entry.w}`
                  : result === 'exists'
                    ? `词库已在复习：${entry.w}`
                    : '词库暂未收录这个词'
              )
            }
            handleVocabChanged(entry.w)
          } catch (error) {
            showToast(error instanceof Error ? error.message : '加入词库失败')
          }
        }
      })
      const hideBtn = button(isHidden ? '取消隐藏' : '✓ 熟词', {
        variant: 'ghost',
        size: 's',
        className: 'reader-vocab-hide',
        title: isHidden ? '恢复显示这个词' : '标为已掌握并在精读中隐藏',
        onclick: () => (isHidden ? restoreWord(entry.w, detail || undefined) : hideWord(entry.w))
      })
      return el(
        'li',
        { class: isHidden ? 'reader-vocab-item reader-hidden-item' : 'reader-vocab-item' },
        el(
          'div',
          { class: 'reader-vocab-head' },
          el(
            'div',
            { class: 'reader-vocab-main' },
            el('b', { text: entry.w }),
            entry.ipa ? el('span', { class: 'ipa', text: entry.ipa }) : null,
            entry.pos ? el('span', { class: 'pos', text: entry.pos }) : null,
            entry.gk ? el('span', { class: 'gk', text: '考纲' }) : null,
            detail && detail.tier !== 'new' && detail.tier !== 'article'
              ? el('span', { class: 'gk', text: vocabStatusText(detail) })
              : null
          ),
          el(
            'div',
            { class: 'reader-vocab-actions' },
            ...(isHidden ? [] : [actionBtn]),
            hideBtn
          )
        ),
        entry.cn ? el('div', { class: 'reader-vocab-cn', text: entry.cn }) : null
      )
    }

    if (articleVisible.length || (showHiddenInSentence && articleHidden.length)) {
      const list = el('ul', { class: 'reader-vocab-list' })
      for (const entry of articleVisible) list.append(buildArticleItem(entry, false))
      if (showHiddenInSentence) {
        for (const entry of articleHidden) list.append(buildArticleItem(entry, true))
      }
      body.append(el('h4', { text: '词汇' }), list)
    }

    const builtin = buildSentenceVocabSection(
      item.spans,
      sent.vocab.map((v) => v.w),
      handleVocabChanged,
      {
        mode: vocabMode,
        dismissed,
        showHidden: showHiddenInSentence,
        onHide: (lemma) => hideWord(lemma),
        onRestore: (lemma, detail) => restoreWord(lemma, detail)
      }
    )
    if (builtin.node) body.append(builtin.node)

    const hiddenCount = articleHidden.length + builtin.hiddenCount
    if (hiddenCount > 0) {
      body.append(
        button(
          showHiddenInSentence
            ? `收起已隐藏词 (${hiddenCount})`
            : `已隐藏 ${hiddenCount} 个已掌握词 · 点击查看`,
          {
            variant: 'ghost',
            size: 's',
            className: 'reader-hidden-bar',
            onclick: () => {
              showHiddenInSentence = !showHiddenInSentence
              renderSentence(indexEl, body, item)
            }
          }
        )
      )
    }

    if (sent.syntax.length) {
      const list = el('ul', { class: 'syntax-list' })
      for (const note of sent.syntax) {
        const li = el('li', { class: 'syntax-item' })
        richText(li, note)
        list.append(li)
      }
      body.append(el('h4', { text: '长难句' }), list)
    }
  }

  function select(i: number, scroll: boolean, openSide = true): void {
    if (!flat.length) return
    const idx = Math.max(0, Math.min(flat.length - 1, i))
    flat[current]?.node.classList.remove('on')
    current = idx
    revealCnOnce = false
    showHiddenInSentence = false
    const item = flat[idx]
    item.node.classList.add('on')
    renderSentence(sentenceIndex, sentenceBody, item)
    if (openSide) openRail('sentence')
    savePrefs({ lastArticleId: article.id, lastSentence: idx })
    thumbPrev.disabled = idx <= 0
    thumbNext.disabled = idx >= flat.length - 1
    detailPrevBtn.disabled = idx <= 0
    detailNextBtn.disabled = idx >= flat.length - 1
    if (scroll) item.node.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  function handleVocabChanged(lemma: string): void {
    vocabData = loadVocabData()
    dismissed = loadDismissedReaderWords()
    const detail = getVocabDetail(lemma, vocabData)
    if (detail) {
      for (const mark of paper.querySelectorAll<HTMLElement>('mark.ky-w')) {
        if ((mark.dataset.lemma || '').toLowerCase() === lemma.toLowerCase()) {
          mark.dataset.tier = detail.tier
        }
      }
    }
    refreshVocabCounts()
    if (current >= 0) renderSentence(sentenceIndex, sentenceBody, flat[current])
  }

  function onPaperClick(event: MouseEvent): void {
    if (!(event.target instanceof Element)) return
    const mark = event.target.closest<HTMLElement>('mark.ky-w')
    if (!mark) return
    const sentence = mark.closest<HTMLElement>('.sentence')
    const idx = flat.findIndex((item) => item.node === sentence)
    const start = Number(mark.dataset.start)
    const end = Number(mark.dataset.end)
    const span = idx >= 0 ? flat[idx].spans.find((s) => s.start === start && s.end === end) : undefined
    const hasRelated = Boolean(span?.relatedTracked?.length)
    if (
      idx < 0 ||
      !tierVisible(
        vocabMode,
        mark.dataset.tier || 'new',
        hasRelated,
        mark.dataset.article === '1',
        mark.dataset.dismissed === '1'
      )
    ) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    select(idx, false, false)
    const surface = mark.textContent || ''
    const altLemmas = mark.dataset.alt ? mark.dataset.alt.split('|') : undefined
    openVocabPopover(mark, mark.dataset.lemma || surface, surface, handleVocabChanged, {
      ...(span?.matchKind ? { matchKind: span.matchKind as MatchKind } : {}),
      ...(altLemmas ? { altLemmas } : {}),
      ...(span?.relatedTracked ? { relatedTracked: span.relatedTracked as RelatedTrackedHint[] } : {}),
      ...(span?.articleVocab ? { articleVocab: span.articleVocab } : {})
    })
  }
  paper.addEventListener('click', onPaperClick, true)

  tabSentence.addEventListener('click', () => openRail('sentence'))
  tabQuiz?.addEventListener('click', () => openRail('quiz'))

  const start = Math.max(0, Math.min(flat.length - 1, startSentence || 0))
  select(start, false)
  setTab('sentence')
  /* 窄屏首次进入只保留正文，不自动弹面板；点句子或「练习」再打开 */
  if (isNarrow()) closeRail()

  const onKey = (event: KeyboardEvent): void => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
    if (tab !== 'sentence') return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      select(current + 1, true)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      select(current - 1, true)
    } else if ((event.key === ' ' || event.code === 'Space') && !event.repeat) {
      const target = event.target
      if (
        target instanceof HTMLButtonElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      toggleSpeakSelected()
    }
  }
  document.addEventListener('keydown', onKey)

  return () => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('keydown', onMenuKey)
    document.removeEventListener('click', onMenuOutside, true)
    paper.removeEventListener('click', onPaperClick, true)
    closeVocabPopover()
    offFocus()
    leaveFocusMode()
    closePanel()
    detachVoices?.()
    detachVoices = null
    tts.destroy()
    clearSpeaking()
    setQuoteDoc(null)
    savePrefs({ lastArticleId: article.id, lastSentence: Math.max(0, current) })
  }
}
