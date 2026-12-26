type AttrValue = string | number | boolean | null | undefined | ((event: Event) => void)
type Attrs = Record<string, AttrValue>

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Attrs,
  ...children: Array<Node | string | null | undefined>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue
      if (typeof value === 'function') {
        if (key.startsWith('on')) {
          ;(node as unknown as Record<string, unknown>)[key] = value
        } else {
          throw new Error(`el: 函数属性必须以 on 开头（收到 ${key}）`)
        }
      } else if (key === 'class') node.className = String(value)
      else if (key === 'text') node.textContent = String(value)
      else node.setAttribute(key, value === true ? '' : String(value))
    }
  }
  for (const child of children) {
    if (child == null) continue
    node.append(child)
  }
  return node
}

export function clear(node: Element): void {
  node.replaceChildren()
}

/** 导出文本为 JSON 文件：桌面浏览器直接落盘，平板经 initNativeDownload 的回调走原生保存 */
export function downloadJson(name: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = el('a', { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

type NativeSaveBridge = {
  saveBase64?: (filename: string, mimeType: string, base64: string) => void
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(binary)
}

/**
 * 平板 WebView 拦截 <a download> 后在页面里找 __KY_nativeBlobDownload/__KY_nativeUrlDownload
 * 把 blob/http 内容交回页面读取，再经 KYNative.saveBase64 走原生保存对话框（DownloadBridge 的约定）。
 * 此前无人实现这两个回调，导出在平板上静默无反应。浏览器桌面端走 <a download> 自身落盘，不经此路。
 */
export function initNativeDownload(): void {
  const handler = async (url: string, mime: string, filename: string): Promise<void> => {
    const bridge = (window as unknown as { KYNative?: NativeSaveBridge }).KYNative
    if (!bridge?.saveBase64) {
      showToast('保存失败：当前环境不支持原生保存')
      return
    }
    try {
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer())
      bridge.saveBase64(
        filename || 'download.bin',
        mime || 'application/octet-stream',
        bytesToBase64(bytes)
      )
    } catch {
      showToast('保存失败：读取导出内容出错')
    }
  }
  const w = window as unknown as {
    __KY_nativeBlobDownload?: typeof handler
    __KY_nativeUrlDownload?: typeof handler
  }
  w.__KY_nativeBlobDownload = handler
  w.__KY_nativeUrlDownload = handler
}

let toastTimer = 0

export function showToast(message: string): void {
  let box = document.getElementById('kyToast')
  if (!box) {
    box = el('div', {
      id: 'kyToast',
      class: 'toast',
      role: 'status',
      'aria-live': 'polite',
      'aria-atomic': 'true'
    })
    document.body.append(box)
  }
  box.textContent = message
  box.classList.add('on')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => box?.classList.remove('on'), 2600)
}
