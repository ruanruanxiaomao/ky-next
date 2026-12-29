import katex from 'katex'

/* 把带 $…$ / $$…$$ / \(...\) / \[...\] 的文本渲染成公式。
   解析失败时原样回退为文本，不影响阅读。 */
const SPLIT_RE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g

type MathOptions = {
  /** 没有分隔符、但整段看起来是 LaTeX 时，尝试整段渲染（答案/选项用） */
  assumeMath?: boolean
}

function renderTex(tex: string, display: boolean): HTMLElement | null {
  const span = document.createElement('span')
  span.className = display ? 'math-tex math-tex-block' : 'math-tex'
  try {
    katex.render(tex, span, {
      throwOnError: false,
      displayMode: display,
      strict: 'ignore'
    })
    return span
  } catch {
    return null
  }
}

export function setMathText(target: HTMLElement, text: string, options: MathOptions = {}): void {
  target.replaceChildren()
  const source = String(text == null ? '' : text)
  if (!source) return

  const parts = source.split(SPLIT_RE)
  const hasDelimited = parts.length > 1

  if (!hasDelimited && options.assumeMath) {
    const trimmed = source.trim()
    const hasCjk = /[\u3400-\u9fff]/.test(trimmed)
    const looksLikeTex =
      !hasCjk &&
      trimmed.length <= 80 &&
      (/[\\^_{}]/.test(trimmed) ||
        /[A-Za-z]\s*\([^)]*\)/.test(trimmed) ||
        /\|[^|\n]+\|/.test(trimmed) ||
        /[=<>≤≥≠±×÷→⇒⇔]/.test(trimmed) ||
        /[∞∪∩∈∉⊂⊆⊇∅]/.test(trimmed) ||
        /[([]\s*[^()[\]\n]+\s*,\s*[^()[\]\n]+\s*[)\]]/.test(trimmed) ||
        /[A-Za-z0-9]\s*[+\-*/]\s*[A-Za-z0-9]/.test(trimmed))
    if (looksLikeTex) {
      const rendered = renderTex(source, false)
      if (rendered) {
        target.append(rendered)
        return
      }
    }
  }

  for (const part of parts) {
    if (!part) continue
    let tex = ''
    let display = false
    if (part.startsWith('$$') && part.endsWith('$$')) {
      tex = part.slice(2, -2)
      display = true
    } else if (part.startsWith('$') && part.endsWith('$')) {
      tex = part.slice(1, -1)
    } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
      tex = part.slice(2, -2)
    } else if (part.startsWith('\\[') && part.endsWith('\\]')) {
      tex = part.slice(2, -2)
      display = true
    }

    if (tex.trim()) {
      const rendered = renderTex(tex, display)
      if (rendered) {
        target.append(rendered)
        continue
      }
    }
    target.append(document.createTextNode(part))
  }
}

export function mathNode(text: string, className?: string, options: MathOptions = {}): HTMLElement {
  const span = document.createElement('span')
  if (className) span.className = className
  setMathText(span, text, options)
  return span
}
