/* 文档精读的数据模型：只保留解析后的文本，不保留原文件。 */

export type DocKind = 'pdf' | 'epub'

export type DocSentence = {
  text: string
  /** PDF 页码；EPUB 为章节序号（从 1 开始） */
  page: number
  /** 章节序号（从 1 开始；PDF 与页码相同） */
  chapter: number
  /** 全文第几句（从 1 开始） */
  n: number
}

export type DocParagraph = {
  sentences: DocSentence[]
}

export type DocView = {
  page: number
  chapter: number
  /** 同一页 / 同一章内的片段序号（从 0 开始） */
  chunk: number
  chunkCount: number
  kicker: string
  title: string
  paragraphs: DocParagraph[]
}

export type DocTocItem = {
  label: string
  view: number
  level?: number
}

/** PDF 书签/大纲条目（页码从 1 开始） */
export type DocOutlineInput = {
  title: string
  page: number
  level?: number
}

export type DocBook = {
  kind: DocKind
  name: string
  /** PDF 总页数；EPUB 为 0 */
  pages: number
  /** PDF 实际解析页数；EPUB 为 0 */
  parsedPages: number
  /** EPUB 章节数；PDF 为 0 */
  chapters: number
  sentenceCount: number
  truncatedPages: boolean
  truncatedSentences: boolean
  views: DocView[]
  toc: DocTocItem[]
  /** 扫描版：无文本层，只能用原版面 Canvas 阅读 */
  scanOnly?: boolean
}

export type DocSectionInput = {
  page: number
  chapter: number
  kicker: string
  title: string
  /** 段落 -> 句子文本 */
  paragraphs: string[][]
}

export type BuildBookInput = {
  kind: DocKind
  name: string
  pages: number
  parsedPages: number
  chapters: number
  truncatedPages: boolean
  /** 解析阶段已经确定还有更多内容未读取 */
  truncatedSentences?: boolean
  sections: DocSectionInput[]
  /** PDF 自带的目录书签；有则用它作为目录标题 */
  outline?: DocOutlineInput[]
}

/** 句子数安全上限（不是页数上限）：超长书籍才会截断，常规 PDF/EPUB 全部解析。 */
export const MAX_SENTENCES = 50_000
/** 单个渲染片段最多包含的句子数，避免一次插入过多节点 */
const VIEW_SENTENCES = 180

export class ParseCancelled extends Error {
  constructor() {
    super('已取消解析')
    this.name = 'ParseCancelled'
  }
}

export type ParseContext = {
  cancelled: boolean
  register: (fn: () => void) => void
  cleanup: () => void
}

export function createParseContext(): ParseContext {
  const cleanups: Array<() => void> = []
  return {
    cancelled: false,
    register(fn) {
      cleanups.push(fn)
    },
    cleanup() {
      while (cleanups.length) {
        const fn = cleanups.pop()
        try {
          fn?.()
        } catch {
          /* 销毁失败不影响后续清理 */
        }
      }
    }
  }
}

/** 按英文句号 / 问号 / 感叹号（含中文全角）切句。 */
export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const parts = clean.match(/[^.!?。！？]+[.!?。！？]+["'”’)\]]*|[^.!?。！？]+$/g) || [clean]
  return parts.map((part) => part.trim()).filter(Boolean)
}

/** PDF 同一段落内的行合并；英文断词连字符直接拼接。 */
export function joinLines(lines: string[]): string {
  let out = ''
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    if (!out) {
      out = line
      continue
    }
    if (/[A-Za-z]-$/.test(out)) {
      out = out.slice(0, -1) + line
      continue
    }
    const noSpace = /[\u4e00-\u9fff]$/.test(out) && /^[\u4e00-\u9fff]/.test(line)
    out += (noSpace ? '' : ' ') + line
  }
  return out
}

export function buildBook(input: BuildBookInput): DocBook {
  const views: DocView[] = []
  let sentenceCount = 0
  let truncatedSentences = !!input.truncatedSentences

  outer: for (const section of input.sections) {
    let paragraphs: DocParagraph[] = []
    let inView = 0

    const flush = (): void => {
      if (!paragraphs.length) return
      views.push({
        page: section.page,
        chapter: section.chapter,
        chunk: 0,
        chunkCount: 1,
        kicker: section.kicker,
        title: section.title,
        paragraphs
      })
      paragraphs = []
      inView = 0
    }

    for (const source of section.paragraphs) {
      const sentences: DocSentence[] = []
      for (const text of source) {
        if (sentenceCount >= MAX_SENTENCES) {
          truncatedSentences = true
          flush()
          break outer
        }
        sentenceCount += 1
        sentences.push({ text, page: section.page, chapter: section.chapter, n: sentenceCount })
      }
      if (!sentences.length) continue
      paragraphs.push({ sentences })
      inView += sentences.length
      if (inView >= VIEW_SENTENCES) flush()
    }
    flush()
  }

  const totals = new Map<string, number>()
  for (const view of views) {
    const key = `${view.page}:${view.chapter}`
    totals.set(key, (totals.get(key) || 0) + 1)
  }
  const seen = new Map<string, number>()
  for (const view of views) {
    const key = `${view.page}:${view.chapter}`
    const chunk = seen.get(key) || 0
    seen.set(key, chunk + 1)
    view.chunk = chunk
    view.chunkCount = totals.get(key) || 1
  }

  const toc: DocTocItem[] = []
  if (input.kind === 'pdf' && input.outline?.length) {
    /* PDF 书签标题 → 对应页的首个正文视图；该页无文字（如广告/封面）时落到之后的最近一页 */
    for (const item of input.outline) {
      const title = item.title.replace(/\s+/g, ' ').trim()
      if (!title) continue
      let view = views.findIndex((entry) => entry.page === item.page)
      if (view < 0) view = views.findIndex((entry) => entry.page >= item.page)
      if (view < 0) continue
      toc.push({ label: title.slice(0, 160), view, level: item.level })
    }
  }
  if (!toc.length) {
    const tocSeen = new Set<string>()
    views.forEach((view, index) => {
      const key = `${view.page}:${view.chapter}`
      if (tocSeen.has(key)) return
      tocSeen.add(key)
      toc.push({
        label: input.kind === 'pdf' ? `第 ${view.page} 页` : view.title,
        view: index
      })
    })
  }

  return {
    kind: input.kind,
    name: input.name,
    pages: input.pages,
    parsedPages: input.parsedPages,
    chapters: input.chapters,
    sentenceCount,
    truncatedPages: input.truncatedPages,
    truncatedSentences,
    views,
    toc
  }
}
