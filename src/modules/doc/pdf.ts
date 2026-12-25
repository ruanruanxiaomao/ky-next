/* PDF 文本提取：按文本项 y 坐标合并成行，识别双栏后按栏排序，按行距分段，再切句。 */

import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url'
import type { DocBook, DocOutlineInput, DocSectionInput, ParseContext } from './model'
import {
  MAX_SENTENCES,
  ParseCancelled,
  buildBook,
  joinLines,
  splitSentences
} from './model'

GlobalWorkerOptions.workerSrc = workerUrl

type TextToken = {
  str: string
  x: number
  y: number
  width: number
  size: number
}

type TextLine = {
  x: number
  y: number
  size: number
  text: string
}

function toTokens(items: unknown[]): TextToken[] {
  const tokens: TextToken[] = []
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as { str?: unknown; transform?: unknown; width?: unknown }
    if (typeof item.str !== 'string') continue
    const str = item.str.replace(/\s+/g, ' ').trim()
    if (!str) continue
    const transform = Array.isArray(item.transform) ? (item.transform as number[]) : null
    if (!transform || transform.length < 6) continue
    const size = Math.hypot(transform[2], transform[3]) || 10
    const width =
      typeof item.width === 'number' && item.width > 0 ? item.width : str.length * size * 0.5
    tokens.push({ str, x: transform[4], y: transform[5], width, size })
  }
  return tokens
}

function clusterLines(tokens: TextToken[]): TextLine[] {
  tokens.sort((a, b) => b.y - a.y || a.x - b.x)
  const groups: TextToken[][] = []
  for (const token of tokens) {
    const group = groups[groups.length - 1]
    if (group) {
      const anchor = group[0]
      const size = group.reduce((max, part) => Math.max(max, part.size), 0)
      if (Math.abs(anchor.y - token.y) <= Math.max(2, size * 0.45)) {
        group.push(token)
        continue
      }
    }
    groups.push([token])
  }

  const lines: TextLine[] = []
  for (const group of groups) {
    group.sort((a, b) => a.x - b.x)
    const anchor = group[0]
    let text = ''
    let end = Number.NEGATIVE_INFINITY
    for (const token of group) {
      if (text && token.x - end > token.size * 0.28) text += ' '
      text += token.str
      end = token.x + token.width
    }
    const clean = text.trim()
    if (!clean) continue
    lines.push({
      x: anchor.x,
      y: anchor.y,
      size: group.reduce((max, part) => Math.max(max, part.size), 0),
      text: clean
    })
  }
  return lines
}

/** 双栏检测：文本 token 在两半都密集、且横跨中缝的很少时，按左栏→右栏重排。 */
function detectColumnBoundary(tokens: TextToken[], pageWidth: number): number | null {
  if (pageWidth <= 0 || tokens.length < 6) return null
  const mid = pageWidth / 2
  const margin = pageWidth * 0.03
  let left = 0
  let right = 0
  for (const token of tokens) {
    const center = token.x + token.width / 2
    if (center < mid - margin) left += 1
    else if (center > mid + margin) right += 1
  }
  const crossing = tokens.length - left - right
  const minSide = Math.max(2, Math.floor(tokens.length * 0.15))
  if (left >= minSide && right >= minSide && crossing <= Math.max(1, tokens.length * 0.2)) return mid
  return null
}

function paragraphsFromLines(lines: TextLine[]): string[][] {
  const paragraphs: string[][] = []
  let current: string[] = []
  let previous: TextLine | null = null
  const flush = (): void => {
    if (!current.length) return
    const text = joinLines(current)
    const sentences = splitSentences(text)
    if (sentences.length) paragraphs.push(sentences)
    current = []
  }
  for (const line of lines) {
    if (previous) {
      const gap = previous.y - line.y
      const base = Math.max(previous.size, line.size)
      if (gap > base * 1.7 && current.length) flush()
    }
    current.push(line.text)
    previous = line
  }
  flush()
  return paragraphs
}

function pageParagraphs(items: unknown[], pageWidth: number): string[][] {
  const tokens = toTokens(items)
  const boundary = detectColumnBoundary(tokens, pageWidth)
  if (boundary === null) return paragraphsFromLines(clusterLines(tokens))
  const left = tokens.filter((token) => token.x + token.width / 2 < boundary)
  const right = tokens.filter((token) => token.x + token.width / 2 >= boundary)
  return [...paragraphsFromLines(clusterLines(left)), ...paragraphsFromLines(clusterLines(right))]
}

/** 读取 PDF 自带的书签/大纲（例如杂志的文章标题）；没有大纲时返回空数组。 */
async function readPdfOutline(doc: PDFDocumentProxy): Promise<DocOutlineInput[]> {
  let raw: unknown
  try {
    raw = await doc.getOutline()
  } catch {
    return []
  }
  if (!Array.isArray(raw)) return []
  const out: DocOutlineInput[] = []
  const seen = new Set<string>()
  const walk = async (items: unknown[], level: number): Promise<void> => {
    for (const item of items) {
      if (!item || typeof item !== 'object') continue
      const node = item as { title?: unknown; dest?: unknown; items?: unknown }
      const title = typeof node.title === 'string' ? node.title.replace(/\s+/g, ' ').trim() : ''
      if (title && node.dest != null) {
        let dest: unknown = node.dest
        if (typeof dest === 'string') {
          try {
            dest = await doc.getDestination(dest)
          } catch {
            dest = null
          }
        }
        let pageNo = 0
        if (Array.isArray(dest) && dest.length) {
          const ref = dest[0]
          if (typeof ref === 'number' && Number.isFinite(ref)) {
            pageNo = Math.floor(ref) + 1
          } else if (ref && typeof ref === 'object') {
            try {
              pageNo = (await doc.getPageIndex(ref as Parameters<PDFDocumentProxy['getPageIndex']>[0])) + 1
            } catch {
              pageNo = 0
            }
          }
        }
        const key = `${pageNo}|${title}`
        if (pageNo > 0 && !seen.has(key)) {
          seen.add(key)
          out.push({ title: title.slice(0, 160), page: pageNo, level })
        }
      }
      if (Array.isArray(node.items) && node.items.length) await walk(node.items, level + 1)
    }
  }
  await walk(raw, 1)
  return out
}

const FIRST_BATCH_PAGES = 5

export async function parsePdfFile(
  file: File,
  ctx: ParseContext,
  onProgress: (done: number, total: number) => void,
  onFirst?: (book: DocBook) => void
): Promise<DocBook> {
  const buffer = await file.arrayBuffer()
  if (ctx.cancelled) throw new ParseCancelled()

  const task = getDocument({ data: new Uint8Array(buffer) })
  ctx.register(() => {
    void task.destroy()
  })

  let doc: PDFDocumentProxy
  try {
    doc = await task.promise
  } catch (error) {
    if (ctx.cancelled) throw new ParseCancelled()
    throw error
  }

  /* 不再截断页数（原 300 页硬上限会让 307 页的书缺最后 7 页）；
     用 MAX_SENTENCES 做超大文档的兜底，常规 PDF 全部页都会解析。 */
  const totalPages = doc.numPages
  const parsedPages = totalPages
  const sections: DocSectionInput[] = []
  let collected = 0
  let stoppedEarly = false
  let outline: DocOutlineInput[] = []
  let firstEmitted = false

  try {
    for (let pageNo = 1; pageNo <= totalPages; pageNo += 1) {
      if (ctx.cancelled) throw new ParseCancelled()
      onProgress(pageNo, totalPages)

      const page = await doc.getPage(pageNo)
      if (ctx.cancelled) throw new ParseCancelled()
      const viewport = page.getViewport({ scale: 1 })
      const content = await page.getTextContent()
      if (ctx.cancelled) throw new ParseCancelled()

      const paragraphs = pageParagraphs(content.items as unknown[], viewport.width)
      if (!paragraphs.length) continue
      let count = 0
      for (const paragraph of paragraphs) count += paragraph.length
      sections.push({
        page: pageNo,
        chapter: pageNo,
        kicker: 'PDF',
        title: `第 ${pageNo} 页`,
        paragraphs
      })
      collected += count
      if (collected >= MAX_SENTENCES) {
        stoppedEarly = pageNo < totalPages
        break
      }

      if (!firstEmitted && onFirst && pageNo >= Math.min(FIRST_BATCH_PAGES, totalPages) && sections.length) {
        firstEmitted = true
        onFirst(
          buildBook({
            kind: 'pdf',
            name: file.name,
            pages: totalPages,
            parsedPages: pageNo,
            chapters: 0,
            truncatedPages: pageNo < totalPages,
            truncatedSentences: false,
            sections: [...sections],
            outline: []
          })
        )
      }
    }
    outline = await readPdfOutline(doc)
  } finally {
    void task.destroy()
  }

  return buildBook({
    kind: 'pdf',
    name: file.name,
    pages: totalPages,
    parsedPages,
    chapters: 0,
    truncatedPages: false,
    truncatedSentences: stoppedEarly,
    sections,
    outline
  })
}
