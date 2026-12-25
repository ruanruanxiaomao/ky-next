import { savePrefs } from '../../core/store'
import { el, showToast } from '../../core/dom'
import { button, closePanel } from '../../core/ui'
import { setQuoteDoc } from '../../core/quoteDoc'
import { addWordToVocab } from '../vocab/model'
import { Article, Sentence } from './model'
import { createTTS, loadTTSSettings, openTtsSettingsPanel, ttsSupported } from './tts'
import { leaveFocusMode, onFocusChange, toggleFocusMode } from '../../core/focus'
import { mcpQuote } from '../../core/mcp'
import './style.css'

export type ReaderHandlers = {
  back: () => void
  open: (id: string) => void
}

type FlatSentence = { p: number; s: number; sent: Sentence; node: HTMLElement }

function richText(target: HTMLElement, html: string): void {
  target.innerHTML = html
  for (const bad of Array.from(target.querySelectorAll('script,style,iframe,object,embed'))) {
    bad.remove()
  }
  for (const node of Array.from(target.querySelectorAll('*'))) {
    for (const attr of Array.from(node.attributes)) {
      if (/^on/i.test(attr.name)) node.removeAttribute(attr.name)
    }
  }
}

function renderSentence(
  indexEl: HTMLElement,
  body: HTMLElement,
  item: FlatSentence | null
): void {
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
  body.append(
    el('p', { class: 'detail-en', text: sent.en }),
    el('p', { class: sent.cn ? 'detail-cn' : 'detail-cn muted', text: sent.cn || '暂无译文' })
  )

  if (sent.vocab.length) {
    const list = el('ul', { class: 'reader-vocab-list' })
    for (const v of sent.vocab) {
      const addBtn = button('+ 词库', {
        variant: 'quiet',
        size: 's',
        className: 'reader-vocab-add',
        onclick: () => {
          try {
            const result = addWordToVocab(v.w)
            if (result === 'added') {
              addBtn.textContent = '已加入'
              showToast(`已加入词库：${v.w}`)
            } else if (result === 'exists') {
              addBtn.textContent = '已在词库'
              showToast(`词库已在复习：${v.w}`)
            } else {
              showToast('词库暂未收录这个词')
            }
          } catch (error) {
            showToast(error instanceof Error ? error.message : '加入词库失败')
          }
        }
      })
      list.append(
        el(
          'li',
          { class: 'reader-vocab-item' },
          el(
            'div',
            { class: 'reader-vocab-head' },
            el(
              'div',
              { class: 'reader-vocab-main' },
              el('b', { text: v.w }),
              v.ipa ? el('span', { class: 'ipa', text: v.ipa }) : null,
              v.pos ? el('span', { class: 'pos', text: v.pos }) : null,
              v.gk ? el('span', { class: 'gk', text: '考纲' }) : null
            ),
            addBtn
          ),
          v.cn ? el('div', { class: 'reader-vocab-cn', text: v.cn }) : null
        )
      )
    }
    body.append(el('h4', { text: '词汇' }), list)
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
      const node = el('button', { class: 'sentence', type: 'button' }, sent.en)
      const item: FlatSentence = { p, s, sent, node }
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
  const speakSentenceBtn = supported
    ? button('朗读这句', {
        variant: 'quiet',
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
    sentenceIndex,
    el('div', { class: 'detail-head-actions' }, askVcBtn, speakSentenceBtn)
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

  const top = el(
    'div',
    { class: 'reader-top' },
    button('‹ 文章库', { variant: 'ghost', onclick: handlers.back }),
    el('span', {
      class: 'reader-meta',
      text: `${article.wordTotal} 词 · 约 ${article.readMin || Math.max(1, Math.round(article.wordTotal / 200))} 分钟`
    }),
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

  function select(i: number, scroll: boolean): void {
    if (!flat.length) return
    const idx = Math.max(0, Math.min(flat.length - 1, i))
    flat[current]?.node.classList.remove('on')
    current = idx
    const item = flat[idx]
    item.node.classList.add('on')
    renderSentence(sentenceIndex, sentenceBody, item)
    openRail('sentence')
    savePrefs({ lastArticleId: article.id, lastSentence: idx })
    thumbPrev.disabled = idx <= 0
    thumbNext.disabled = idx >= flat.length - 1
    if (scroll) item.node.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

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
