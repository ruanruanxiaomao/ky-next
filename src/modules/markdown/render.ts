/**
 * 极简 Markdown 渲染：不引依赖，先转义再生成标签，链接只允许 http/https/mailto 与站内相对路径。
 * 支持：标题、段落、粗斜体、删除线、行内/块级公式占位、行内代码、围栏代码、引用、嵌套列表、任务列表、表格对齐、分割线、链接、图片。
 * 公式只输出带原始 TeX 的占位节点，真正排版由 markdown/math.ts 按需懒加载 MathJax。
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function safeUrl(raw: string): string {
  const url = raw.trim()
  if (!url || url.startsWith('//')) return ''
  if (/^(https?:|mailto:)/i.test(url)) return url
  if (/^(\/|\.\/|\.\.\/|#)/.test(url)) return url
  return ''
}

/**
 * Adapted from KaTeX contrib/auto-render/splitAtDelimiters.ts (MIT).
 * Added brace-level aware delimiter scanning so `\fbox{$x$}` 不会提前闭合。
 */
function findEndOfMath(delimiter: string, text: string, startIndex: number): number {
  let index = startIndex
  let braceLevel = 0
  const delimLength = delimiter.length
  while (index < text.length) {
    const character = text[index]
    if (braceLevel <= 0 && text.slice(index, index + delimLength) === delimiter) return index
    if (character === '\\') index += 1
    else if (character === '{') braceLevel += 1
    else if (character === '}') braceLevel -= 1
    index += 1
  }
  return -1
}

/** $...$：开启后不能紧跟空白，闭合前不能紧跟空白且后方不能紧跟数字；不用后行断言兼容旧 WebView。 */
function protectDollarMath(text: string, stash: (tex: string) => string): string {
  let out = ''
  for (let i = 0; i < text.length; ) {
    if (text[i] !== '$' || (i > 0 && text[i - 1] === '\\')) {
      out += text[i]
      i += 1
      continue
    }
    const next = text[i + 1]
    if (!next || /\s/.test(next)) {
      out += '$'
      i += 1
      continue
    }
    let close = findEndOfMath('$', text, i + 1)
    while (close >= 0) {
      if (text.slice(i, close).includes('\n')) {
        close = -1
        break
      }
      const prev = text[close - 1]
      const after = text[close + 1]
      if (!/\s/.test(prev) && !(after && /[0-9]/.test(after))) break
      close = findEndOfMath('$', text, close + 1)
    }
    if (close < 0) {
      out += '$'
      i += 1
      continue
    }
    out += stash(text.slice(i + 1, close))
    i = close + 1
  }
  return out
}

function inline(text: string): string {
  let out = escapeHtml(text)
  /* 行内代码先占位，避免里面的星号 / 美元符号被当成强调或公式 */
  const codes: string[] = []
  out = out.replace(/`([^`]+)`/g, (_all, code: string) => {
    codes.push(code)
    return `\u0000ic${codes.length - 1}\u0000`
  })

  /* 行内公式：$...$ 或 \(...\)，占位保护后再做链接/强调，避免 _ 与 * 被误解析 */
  const maths: string[] = []
  const stashMath = (tex: string): string => {
    maths.push(tex)
    return `\u0000mm${maths.length - 1}\u0000`
  }
  out = protectDollarMath(out, stashMath)
  out = out.replace(/\\\((.+?)\\\)/g, (_all, tex: string) => stashMath(tex))

  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (all, alt: string, src: string) => {
    const safe = safeUrl(src)
    return safe ? `<img src="${safe}" alt="${alt}" loading="lazy" />` : all
  })
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (all, label: string, href: string) => {
    const safe = safeUrl(href)
    if (!safe) return all
    const external = /^https?:/i.test(safe) ? ' target="_blank" rel="noreferrer"' : ''
    return `<a href="${safe}"${external}>${label}</a>`
  })

  out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
  out = out.replace(/~~([^~\n]+)~~/g, '<del>$1</del>')

  out = out.replace(/\u0000mm(\d+)\u0000/g, (_all, index: string) => `<span class="md-math">\\(${maths[Number(index)] ?? ''}\\)</span>`)
  out = out.replace(/\u0000ic(\d+)\u0000/g, (_all, index: string) => `<code>${codes[Number(index)] ?? ''}</code>`)
  return out
}

function splitRow(line: string): string[] {
  const text = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  const cells: string[] = []
  let current = ''
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (char === '|' && text[i - 1] !== '\\') {
      cells.push(current)
      current = ''
    } else {
      current += char
    }
  }
  cells.push(current)
  return cells.map((cell) => cell.replace(/\\\|/g, '|').trim())
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-') && line.includes('|')
}

type ListMatch = { indent: number; ordered: boolean; text: string }

function matchList(line: string): ListMatch | null {
  const bullet = /^(\s*)([-*+])\s+(.*)$/.exec(line)
  if (bullet) return { indent: bullet[1].replace(/\t/g, '  ').length, ordered: false, text: bullet[3] }
  const ordered = /^(\s*)(\d+)[.)]\s+(.*)$/.exec(line)
  if (ordered) return { indent: ordered[1].replace(/\t/g, '  ').length, ordered: true, text: ordered[3] }
  return null
}

function renderList(
  lines: string[],
  start: number,
  indent: number,
  ordered: boolean
): { html: string; next: number } {
  const items: string[] = []
  let i = start
  while (i < lines.length) {
    const match = matchList(lines[i])
    if (!match || match.indent !== indent || match.ordered !== ordered) break
    let text = match.text
    let prefix = ''
    const task = /^\[([ xX])\]\s+(.*)$/.exec(text)
    if (task) {
      const checked = task[1].toLowerCase() === 'x'
      prefix = `<input type="checkbox" disabled${checked ? ' checked' : ''} /> `
      text = task[2]
    }
    i += 1
    let nested = ''
    const child = i < lines.length ? matchList(lines[i]) : null
    if (child && child.indent > indent) {
      const sub = renderList(lines, i, child.indent, child.ordered)
      nested = sub.html
      i = sub.next
    }
    items.push(`<li${task ? ' class="md-task"' : ''}>${prefix}${inline(text)}${nested}</li>`)
  }
  const tag = ordered ? 'ol' : 'ul'
  return { html: `<${tag}>${items.join('')}</${tag}>`, next: i }
}

function alignClass(align: string | undefined): string {
  return align ? ` class="md-align-${align}"` : ''
}

export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const html: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    /* 块级公式：$$ ... $$（可跨多行） */
    const mathOpen = /^\s*\$\$(.*)$/.exec(line)
    if (mathOpen) {
      const first = mathOpen[1]
      const closeAt = first.indexOf('$$')
      let body = ''
      if (closeAt >= 0) {
        body = first.slice(0, closeAt)
        i += 1
      } else {
        const parts = first.trim() ? [first] : []
        i += 1
        while (i < lines.length) {
          const end = lines[i].indexOf('$$')
          if (end >= 0) {
            parts.push(lines[i].slice(0, end))
            i += 1
            break
          }
          parts.push(lines[i])
          i += 1
        }
        body = parts.join('\n')
      }
      const tex = body.trim()
      if (tex) html.push(`<div class="md-math-block">\\[${escapeHtml(tex)}\\]</div>`)
      continue
    }

    /* 围栏代码 */
    const fence = /^\s*```\s*([\w+-]*)\s*$/.exec(line)
    if (fence) {
      const lang = fence[1] || ''
      const body: string[] = []
      i += 1
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        body.push(lines[i])
        i += 1
      }
      i += 1
      html.push(
        `<pre class="md-code"><span class="md-code-lang">${escapeHtml(lang || 'code')}</span><code>${escapeHtml(
          body.join('\n')
        )}</code></pre>`
      )
      continue
    }

    if (!line.trim()) {
      i += 1
      continue
    }

    /* 分割线 */
    if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(line)) {
      html.push('<hr />')
      i += 1
      continue
    }

    /* 标题 */
    const heading = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`)
      i += 1
      continue
    }

    /* 引用 */
    if (/^\s*>/.test(line)) {
      const body: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ''))
        i += 1
      }
      html.push(`<blockquote>${renderMarkdown(body.join('\n'))}</blockquote>`)
      continue
    }

    /* 表格 */
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const head = splitRow(line)
      const aligns = splitRow(lines[i + 1]).map((cell) => {
        const left = cell.startsWith(':')
        const right = cell.endsWith(':')
        return left && right ? 'center' : right ? 'right' : left ? 'left' : ''
      })
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(splitRow(lines[i]))
        i += 1
      }
      const headCells = head.map((cell, index) => `<th${alignClass(aligns[index])}>${inline(cell)}</th>`).join('')
      const bodyRows = rows
        .map((row) => `<tr>${row.map((cell, index) => `<td${alignClass(aligns[index])}>${inline(cell)}</td>`).join('')}</tr>`)
        .join('')
      html.push(`<div class="md-table-wrap"><table><thead><tr>${headCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>`)
      continue
    }

    /* 列表（有序 / 无序 / 任务，支持按缩进嵌套） */
    const listStart = matchList(line)
    if (listStart) {
      const rendered = renderList(lines, i, listStart.indent, listStart.ordered)
      if (rendered.next > i) {
        html.push(rendered.html)
        i = rendered.next
        continue
      }
    }

    /* 段落：连续非空行，保留换行 */
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^\s*(#{1,6}\s|```|\$\$|>|[-*+]\s|\d+[.)]\s)/.test(lines[i])) {
      if (lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) break
      para.push(lines[i])
      i += 1
    }
    if (para.length) {
      html.push(`<p>${para.map((row) => inline(row)).join('<br />')}</p>`)
    } else {
      i += 1
    }
  }

  return html.join('\n')
}
