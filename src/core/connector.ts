/* voice-chat 本机连接器：OpenAI 兼容接口，默认 http://127.0.0.1:18343 */
const BASE_KEY = 'kynext_connector_v1'

const CONNECTOR_DEFAULT = 'http://127.0.0.1:18343'

type ConnectorHealth = {
  reachable: boolean
  configured: boolean
  model: string
  error: string
}

type ConnectorMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

function isLoopbackHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === '127.0.0.1' ||
        url.hostname === 'localhost' ||
        url.hostname === '[::1]')
    )
  } catch {
    return false
  }
}

export function connectorBase(): string {
  try {
    const value = localStorage.getItem(BASE_KEY)
    if (value && value.trim()) {
      const base = value.trim().replace(/\/+$/, '')
      if (!isLoopbackHttpUrl(base)) {
        throw new Error('VC 地址只允许本机回环地址（127.0.0.1 / localhost）')
      }
      return base
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('VC 地址')) throw error
    /* 无痕模式 localStorage 不可用时回退默认地址 */
  }
  return CONNECTOR_DEFAULT
}

/** 从原生桥取 VC 本次进程随机 Token（桥仅在 18344 主页面存在）；无桥或失败时返回空头由服务端 401 明确报错。 */
export function vcAuthHeaders(): Record<string, string> {
  try {
    const bridge = (window as unknown as { KYNative?: { getVcToken?: () => string } }).KYNative
    const token = bridge?.getVcToken ? bridge.getVcToken() : ''
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch (error) {
    console.warn('[connector] 获取 VC 访问令牌失败', error)
    return {}
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

function errorText(error: unknown): string {
  if (error instanceof DOMException && error.name === 'AbortError') return '连接超时'
  if (error instanceof Error) return error.message
  return String(error)
}

export async function probeConnector(timeout = 2500): Promise<ConnectorHealth> {
  try {
    const response = await fetchWithTimeout(
      `${connectorBase()}/health`,
      { cache: 'no-store', method: 'GET', headers: vcAuthHeaders() },
      timeout
    )
    if (!response.ok) throw new Error(`连接器返回 ${response.status}`)
    const data = (await response.json()) as { configured?: unknown; model?: unknown }
    return {
      reachable: true,
      configured: !!data.configured,
      model: typeof data.model === 'string' ? data.model : '',
      error: ''
    }
  } catch (error) {
    return { reachable: false, configured: false, model: '', error: errorText(error) }
  }
}

export async function connectorChat(
  messages: ConnectorMessage[],
  options: { temperature?: number; timeout?: number; maxTokens?: number } = {}
): Promise<string> {
  let response: Response
  try {
    response = await fetchWithTimeout(
      `${connectorBase()}/v1/chat/completions`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...vcAuthHeaders() },
        body: JSON.stringify({
          model: 'ky-connector',
          messages,
          stream: false,
          temperature: options.temperature ?? 0.3,
          max_tokens: options.maxTokens
        })
      },
      options.timeout ?? 90_000
    )
  } catch (error) {
    throw new Error(`连接器不可用：${errorText(error)}。请先打开 vc-assistant 并保持后台运行。`)
  }

  const text = await response.text()
  if (!response.ok) {
    let message = text
    try {
      const parsed = JSON.parse(text) as { error?: { message?: string } }
      message = parsed.error?.message || text
    } catch {
      /* 保留原文 */
    }
    throw new Error(message || `连接器返回 ${response.status}`)
  }

  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('连接器返回的不是合法 JSON')
  }
  const content = (data as { choices?: Array<{ message?: { content?: unknown } }> }).choices?.[0]
    ?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new Error('连接器没有返回内容')
  return content.trim()
}
