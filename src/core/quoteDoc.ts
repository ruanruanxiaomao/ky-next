/**
 * 当前正在阅读的文档上下文，供「引用到 AI」决定引用范围。
 * 由阅读器 / Markdown 模块在渲染时写入，离开页面时清空。
 */

export type QuoteDoc = {
  title: string
  /** 文档全文；非 VC 文档直接随引用发送 */
  text: string
  /** VC 生成的 Markdown 才有的来源会话 id */
  vcConversationId?: string
  /** 来源会话标题，仅用于展示与回填 */
  vcSessionTitle?: string
}

let current: QuoteDoc | null = null

export function setQuoteDoc(doc: QuoteDoc | null): void {
  current = doc
}

export function getQuoteDoc(): QuoteDoc | null {
  return current
}
