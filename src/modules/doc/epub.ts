/* EPUB 文本提取：container.xml -> OPF -> spine -> XHTML 段落，全部在本地完成。 */

import JSZip from 'jszip'
import type { DocBook, DocSectionInput, ParseContext } from './model'
import { MAX_SENTENCES, ParseCancelled, buildBook, splitSentences } from './model'
import { showToast } from '../../core/dom'

const BLOCK_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE', 'PRE', 'TD', 'FIGCAPTION'])
const BLOCK_SELECTOR = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,td,figcaption'

function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) {
    throw new Error('EPUB 的结构文件无法解析（XML 格式错误）')
  }
  return doc
}

function elementsByLocalName(doc: Document, name: string): Element[] {
  const out: Element[] = []
  const all = doc.getElementsByTagName('*')
  for (let i = 0; i < all.length; i += 1) {
    if (all[i].localName === name) out.push(all[i])
  }
  return out
}

function resolvePath(baseDir: string, href: string): string {
  /* 用 URL 解析处理绝对 href（/OEBPS/…）与 ../；失败（如坏 % 编码）回退原 href，readEntry 双查兜底 */
  try {
    return decodeURIComponent(new URL(href, `http://x/${baseDir}`).pathname).replace(/^\//, '')
  } catch {
    return href
  }
}

function decodePath(path: string): string {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

async function readEntry(zip: JSZip, path: string): Promise<string | null> {
  const entry = zip.file(path) || zip.file(decodePath(path))
  return entry ? entry.async('string') : null
}

function normalizeText(value: string | null | undefined): string {
  return (value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractChapter(html: string): { title: string; paragraphs: string[] } {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  for (const bad of Array.from(doc.querySelectorAll('script,style,noscript,svg'))) bad.remove()
  const body = doc.body
  if (!body) return { title: '', paragraphs: [] }

  const heading = body.querySelector('h1,h2,h3')
  const title = normalizeText(heading?.textContent || doc.title || '')
  const paragraphs: string[] = []

  const push = (node: Element): void => {
    const text = normalizeText(node.textContent)
    if (text && text !== title) paragraphs.push(text)
  }

  const walk = (node: Element): void => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toUpperCase()
      if (BLOCK_TAGS.has(tag)) {
        push(child)
        continue
      }
      if (!child.querySelector(BLOCK_SELECTOR)) {
        push(child)
        continue
      }
      walk(child)
    }
  }

  walk(body)
  return { title, paragraphs }
}

function fallbackTitle(path: string, index: number): string {
  const file = decodePath(path).split('/').pop() || ''
  const base = file.replace(/\.x?html?$/i, '').trim()
  return base || `第 ${index} 章`
}

export async function parseEpubFile(
  file: File,
  ctx: ParseContext,
  onProgress: (done: number, total: number) => void
): Promise<DocBook> {
  const buffer = await file.arrayBuffer()
  if (ctx.cancelled) throw new ParseCancelled()

  const zip = await JSZip.loadAsync(buffer)
  if (ctx.cancelled) throw new ParseCancelled()

  const containerText = await readEntry(zip, 'META-INF/container.xml')
  if (!containerText) throw new Error('EPUB 缺少 META-INF/container.xml，无法定位正文')

  const container = parseXml(containerText)
  const rootfile = elementsByLocalName(container, 'rootfile')[0]
  const opfPath = rootfile?.getAttribute('full-path')?.trim()
  if (!opfPath) throw new Error('EPUB 的 container.xml 里没有 OPF 路径')

  const opfText = await readEntry(zip, opfPath)
  if (!opfText) throw new Error('EPUB 的 OPF 文件读取失败')

  const opf = parseXml(opfText)
  const baseDir = opfPath.slice(0, opfPath.lastIndexOf('/') + 1)
  const manifest = new Map<string, string>()
  for (const item of elementsByLocalName(opf, 'item')) {
    const id = item.getAttribute('id')
    const href = item.getAttribute('href')
    const mediaType = (item.getAttribute('media-type') || '').toLowerCase()
    if (!id || !href) continue
    if (mediaType.includes('html') || /\.x?html?$/i.test(href)) {
      manifest.set(id, resolvePath(baseDir, href))
    }
  }

  const spine = elementsByLocalName(opf, 'itemref')
    .map((ref) => manifest.get(ref.getAttribute('idref') || ''))
    .filter((path): path is string => !!path)
  const paths = spine.length ? spine : Array.from(manifest.values())

  const sections: DocSectionInput[] = []
  let collected = 0
  let stoppedEarly = false
  let skipped = 0

  for (let i = 0; i < paths.length; i += 1) {
    if (ctx.cancelled) throw new ParseCancelled()
    onProgress(i + 1, paths.length)

    const html = await readEntry(zip, paths[i])
    if (!html) {
      skipped += 1
      continue
    }
    if (ctx.cancelled) throw new ParseCancelled()

    const chapter = sections.length + 1
    const extracted = extractChapter(html)
    const title = extracted.title || fallbackTitle(paths[i], chapter)
    const paragraphs = extracted.paragraphs
      .map((text) => splitSentences(text))
      .filter((sentences) => sentences.length)
    if (!paragraphs.length) continue

    let count = 0
    for (const sentences of paragraphs) count += sentences.length
    sections.push({
      page: chapter,
      chapter,
      kicker: `EPUB · 第 ${chapter} 章`,
      title,
      paragraphs
    })
    collected += count
    if (collected >= MAX_SENTENCES) {
      stoppedEarly = i < paths.length - 1
      break
    }
  }

  if (skipped) showToast(`有 ${skipped} 章未能读取（文件路径异常），其余章节已导入`)

  return buildBook({
    kind: 'epub',
    name: file.name,
    pages: 0,
    parsedPages: 0,
    chapters: sections.length,
    truncatedPages: false,
    truncatedSentences: stoppedEarly,
    sections
  })
}
