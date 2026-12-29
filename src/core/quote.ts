/**
 * 选中引用：
 * - 鼠标/触控笔：选区旁浮出「引用到 AI」；
 * - 触摸设备：底部居中动作条（避开系统选词气泡），提供引用 / 入词库 / 朗读。
 * 引用经 MCP ky_quote 填入 VC 对应会话输入框（不自动发送）；失败退回剪贴板。
 * 引用范围由 quoteDoc 决定：普通文档同时带全文；VC 生成的文档带标题 + 选区并回到原会话。
 */
import { el, showToast } from './dom'
import { button } from './ui'
import { getQuoteDoc } from './quoteDoc'
import { mcpQuote } from './mcp'
import { addWordToVocab } from '../modules/vocab/model'
import { createTTS, loadTTSSettings, ttsSupported, type TTSController } from '../modules/reader/tts'

let pill: HTMLElement | null = null
let currentQuote = ''
let barPointerDown = false
let quoteTts: TTSController | null = null

function coarsePointer(): boolean {
  return window.matchMedia('(hover: none), (pointer: coarse)').matches
}

function hide(): void {
  pill?.remove()
  pill = null
  currentQuote = ''
  document.body.classList.remove('quote-bar-open')
}

function selectionText(): string {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return ''
  const text = selection.toString().replace(/\s+\n/g, '\n').trim()
  if (text.length < 4 || text.length > 600) return ''
  const range = selection.getRangeAt(0)
  const node = range.commonAncestorContainer
  const host = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
  if (!host || !host.closest('#view')) return ''
  if (host.closest('input, textarea, .md-code')) return ''
  return text
}

function wordCandidate(text: string): string {
  const clean = text.trim().replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '')
  return /^[A-Za-z][A-Za-z'-]*$/.test(clean) ? clean : ''
}

function finishSelection(): void {
  window.getSelection()?.removeAllRanges()
  hide()
}

function positionPill(target: HTMLElement, rect: DOMRect): void {
  const width = 132
  const left = Math.min(window.innerWidth - width - 12, Math.max(12, rect.right - width))
  const top = Math.min(window.innerHeight - 56, rect.bottom + 8)
  target.style.left = `${left}px`
  target.style.top = `${top}px`
}

export type QuoteToVcOptions = {
  title?: string
  fullText?: string
  conversationId?: string
  successMessage?: string
}

/** 把一段 Markdown 引用填入 VC 输入框（不自动发送）；VC 不可用时回退剪贴板。 */
export async function quoteToVc(
  markdown: string,
  options: QuoteToVcOptions = {}
): Promise<boolean> {
  const conversationId = options.conversationId || ''
  try {
    await mcpQuote({
      markdown,
      title: options.title || undefined,
      fullText: options.fullText,
      conversationId: conversationId || undefined
    })
    showToast(
      options.successMessage ||
        (conversationId ? '已引用到 VC 原会话输入框' : '已引用到 VC 输入框（未自动发送）')
    )
    return true
  } catch (error) {
    /* VC 未打开或工具报错：保留原因并退回剪贴板，浏览器预览同样可用 */
    const reason = error instanceof Error ? error.message : '引用到 VC-assistant 失败'
    try {
      await navigator.clipboard.writeText(markdown)
      showToast(`${reason}；已复制引用到剪贴板`)
    } catch {
      showToast(`${reason}；请手动复制选中文本`)
    }
    return false
  }
}

function quoteText(text: string): void {
  const doc = getQuoteDoc()
  const conversationId = doc?.vcConversationId || ''
  const quoted = text
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n')
  const sourceLine = doc?.title ? `— 摘自《${doc.title}》· KY 学习台` : '— 摘自 KY 学习台'
  const head = `${quoted}\n\n${sourceLine}`
  /* 普通文档：markdown 带整篇全文（VC 新对话直接预填全文）；VC 文档只带选区，
     全文放 fullText 供 VC 原会话被删时兜底。 */
  const markdown =
    !conversationId && doc?.text?.trim() ? `${head}\n\n全文如下：\n\n${doc.text.trim()}` : head
  const fullText = conversationId && doc?.text ? doc.text : undefined
  finishSelection()
  void quoteToVc(markdown, {
    title: doc?.title || undefined,
    fullText,
    conversationId: conversationId || undefined
  })
}

function addWord(word: string): void {
  try {
    const result = addWordToVocab(word)
    if (result === 'added') showToast(`已加入词库：${word}`)
    else if (result === 'exists') showToast(`词库已在复习：${word}`)
    else showToast('词库暂未收录这个词')
  } catch (error) {
    showToast(error instanceof Error ? error.message : '加入词库失败')
  }
}

function speakText(text: string): void {
  if (!ttsSupported()) {
    showToast('当前环境不支持朗读')
    return
  }
  if (!quoteTts) {
    quoteTts = createTTS({
      getSettings: () => loadTTSSettings(),
      onSentence: () => undefined,
      onStop: () => undefined
    })
  }
  quoteTts.speak([{ text, index: 0 }], 0, true)
}

function preventSelectionLoss(node: HTMLElement): void {
  node.addEventListener('pointerdown', () => {
    barPointerDown = true
  })
  node.addEventListener('mousedown', (event) => event.preventDefault())
}

function show(text: string, rect: DOMRect): void {
  hide()
  currentQuote = text
  const word = wordCandidate(text)
  if (coarsePointer()) {
    const bar = el('div', { class: 'quote-bar', role: 'toolbar', 'aria-label': '选中文本操作' })
    preventSelectionLoss(bar)
    bar.append(
      button('引用到 AI', {
        variant: 'primary',
        size: 's',
        onclick: () => quoteText(currentQuote)
      })
    )
    if (word) {
      bar.append(
        button('入词库', {
          variant: 'quiet',
          size: 's',
          onclick: () => {
            addWord(word)
            finishSelection()
          }
        })
      )
    }
    if (ttsSupported()) {
      bar.append(
        button('朗读', {
          variant: 'quiet',
          size: 's',
          onclick: () => {
            const textToSpeak = currentQuote
            finishSelection()
            speakText(textToSpeak)
          }
        })
      )
    }
    document.body.append(bar)
    document.body.classList.add('quote-bar-open')
    pill = bar
    return
  }

  const node = el('button', { class: 'quote-pill', type: 'button', title: '把选中文本引用到 AI' })
  preventSelectionLoss(node)
  node.append(
    el('span', { class: 'quote-pill-icon', text: '❝' }),
    el('span', { text: '引用到 AI' })
  )
  node.addEventListener('click', () => quoteText(currentQuote))
  document.body.append(node)
  pill = node
  positionPill(node, rect)
}

function handlePointerUp(event?: Event): void {
  if (event?.target instanceof Element && event.target.closest('.quote-pill, .quote-bar')) return
  window.setTimeout(() => {
    const text = selectionText()
    const selection = window.getSelection()
    if (!text || !selection || selection.rangeCount === 0) {
      hide()
      return
    }
    const rect = selection.getRangeAt(0).getBoundingClientRect()
    if (!rect.width && !rect.height) {
      hide()
      return
    }
    show(text, rect)
  }, 10)
}

let quoteReady = false

/** 只初始化一次；重复调用无副作用。 */
export function initQuoteLayer(): void {
  if (quoteReady) return
  quoteReady = true

  document.addEventListener('mouseup', handlePointerUp)
  document.addEventListener('touchend', handlePointerUp)
  document.addEventListener(
    'scroll',
    () => {
      if (!coarsePointer()) hide()
    },
    true
  )
  document.addEventListener('pointerup', () => {
    window.setTimeout(() => {
      barPointerDown = false
    }, 0)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide()
  })
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) {
      if (!barPointerDown) hide()
    }
  })
  window.addEventListener('hashchange', hide)
}
