/**
 * Markdown 公式排版：仅当正文存在 .md-math / .md-math-block 占位节点时，
 * 懒加载 public/math/vendor/mathjax/tex-svg.js（本地离线资源，不联网）。
 */
const MATHJAX_SRC = '/math/vendor/mathjax/tex-svg.js'

type MathJaxApi = {
  startup?: { promise?: Promise<unknown> }
  typesetPromise?: (elements?: HTMLElement[]) => Promise<void>
}

type MathJaxWindow = Window & { MathJax?: MathJaxApi }

let loader: Promise<MathJaxApi | null> | null = null

function loadMathJax(): Promise<MathJaxApi | null> {
  if (loader) return loader
  loader = new Promise((resolve) => {
    const win = window as unknown as MathJaxWindow
    if (win.MathJax?.typesetPromise) {
      void Promise.resolve(win.MathJax.startup?.promise).then(() => resolve(win.MathJax ?? null))
      return
    }
    win.MathJax = {
      tex: { inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']] },
      svg: { fontCache: 'global' },
      startup: { typeset: false }
    } as MathJaxApi
    const script = document.createElement('script')
    script.src = MATHJAX_SRC
    script.async = true
    script.onload = () => {
      const current = win.MathJax
      if (!current?.typesetPromise) {
        resolve(null)
        return
      }
      Promise.resolve(current.startup?.promise).then(
        () => resolve(current),
        () => resolve(null)
      )
    }
    script.onerror = () => {
      loader = null
      script.remove()
      resolve(null)
    }
    document.head.append(script)
  })
  return loader
}

/** 对 root 内的公式占位节点做排版；加载或解析失败时静默保留原始 TeX 文本。 */
export async function typesetMath(root: HTMLElement): Promise<void> {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('.md-math, .md-math-block'))
  if (!nodes.length) return
  const mathJax = await loadMathJax()
  if (!mathJax?.typesetPromise) return
  try {
    await mathJax.typesetPromise(nodes)
  } catch {
    /* 公式排版失败不阻断正文阅读 */
  }
}
