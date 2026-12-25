/**
 * VC-assistant MCP 客户端（Streamable HTTP，协议 2025-03-26）。
 * 端点与模型代理同源：{connectorBase}/mcp，仅允许回环地址，无状态、服务端不下发 session id。
 * VC 未启动时连接被拒即抛错——调用方提示用户先打开 VC-assistant，不做无限重试。
 */
import { connectorBase } from './connector'

const PROTOCOL_VERSION = '2025-03-26'
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])

let initialized = false
let initPromise: Promise<void> | null = null
let requestSeq = 0

type JsonRpcResponse = {
  result?: unknown
  error?: { code?: number; message?: string }
}
type JsonRpcFrame = JsonRpcResponse & { id?: unknown }

function mcpUrl(): string {
  const base = connectorBase()
  let url: URL
  try {
    url = new URL(base)
  } catch {
    throw new Error('VC 地址配置无效')
  }
  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    !LOOPBACK_HOSTS.has(url.hostname.toLowerCase())
  ) {
    throw new Error('VC 地址只允许本机回环地址（127.0.0.1 / localhost）')
  }
  return `${base}/mcp`
}

function parseSseResponse(text: string, wantedId: number | undefined): JsonRpcResponse {
  let found: JsonRpcResponse | null = null
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).replace(/^ /, ''))
      .join('\n')
    if (!data.trim()) continue
    let frame: JsonRpcFrame
    try {
      frame = JSON.parse(data) as JsonRpcFrame
    } catch {
      throw new Error('VC 返回的事件流不是合法 JSON')
    }
    if (wantedId === undefined || frame.id === wantedId) found = frame
    if (wantedId !== undefined && frame.id === wantedId) break
  }
  if (!found) throw new Error('VC 返回的事件流里没有本次响应')
  return found
}

async function fetchRpc(url: string, body: unknown, timeout: number): Promise<{ response: Response; text: string }> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        /* 必须带 charset=utf-8：VC 服务端按 Content-Type 的 charset 解码请求体，否则中文乱码 */
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json, text/event-stream'
      },
      body: JSON.stringify(body),
      signal: controller.signal
    })
    const text = await response.text()
    return { response, text }
  } finally {
    window.clearTimeout(timer)
  }
}

function vcNetworkError(error: unknown): Error {
  const aborted = error instanceof Error && error.name === 'AbortError'
  return new Error(
    aborted
      ? '连接 VC-assistant 超时，请先打开 VC-assistant 后重试'
      : '连接 VC-assistant 失败，请先打开 VC-assistant'
  )
}

async function postRpc(body: unknown, timeout: number): Promise<JsonRpcResponse | null> {
  const url = mcpUrl()
  let result: { response: Response; text: string }
  try {
    result = await fetchRpc(url, body, timeout)
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw vcNetworkError(error)
    /* VC 服务在 CORS 预检后的 keep-alive 连接上偶发断开：只对幂等握手请求最多重发一次，
       工具调用失败直接交给用户重试，避免重复入队/重复引用 */
    const method = (body as { method?: unknown }).method
    if (method !== 'initialize' && method !== 'notifications/initialized' && method !== 'tools/list') {
      throw vcNetworkError(error)
    }
    try {
      result = await fetchRpc(url, body, timeout)
    } catch (retryError) {
      throw vcNetworkError(retryError)
    }
  }
  const { response, text } = result
  if (!response.ok) {
    throw new Error(`VC-assistant 请求失败（HTTP ${response.status}）`)
  }
  if (response.status === 202 || !text.trim()) return null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('text/event-stream')) {
    return parseSseResponse(text, (body as { id?: number }).id)
  }
  try {
    return JSON.parse(text) as JsonRpcResponse
  } catch {
    throw new Error('VC 返回的不是合法 JSON')
  }
}

async function rpc(method: string, params: unknown, timeout: number): Promise<unknown> {
  const id = ++requestSeq
  const response = await postRpc({ jsonrpc: '2.0', id, method, params }, timeout)
  if (!response) throw new Error(`VC 对 ${method} 没有响应`)
  if (response.error) throw new Error(response.error.message || `VC 返回错误（${response.error.code ?? '?'}）`)
  return response.result
}

async function initialize(): Promise<void> {
  const result = (await rpc(
    'initialize',
    {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: 'ky', version: '1.0.0' }
    },
    10_000
  )) as { serverInfo?: { name?: unknown } } | null
  if (result?.serverInfo?.name !== 'vc-assistant') {
    throw new Error('连接到的不是 VC-assistant 服务（serverInfo 不符）')
  }
  const notified = await postRpc({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }, 10_000)
  if (notified?.error) {
    throw new Error(notified.error.message || `VC 初始化通知失败（${notified.error.code ?? '?'}）`)
  }
  /* 握手第 3 步：tools/list，支持 cursor 分页；只走完流程，工具调用仍按工具名 */
  const seenCursors = new Set<string>()
  let cursor: string | undefined
  do {
    const page = (await rpc('tools/list', cursor ? { cursor } : {}, 10_000)) as {
      nextCursor?: unknown
    } | null
    const next = page?.nextCursor
    cursor = typeof next === 'string' && next && !seenCursors.has(next) ? next : undefined
    if (cursor) seenCursors.add(cursor)
  } while (cursor)
  initialized = true
}

function ensureInitialized(): Promise<void> {
  if (initialized) return Promise.resolve()
  if (!initPromise) {
    initPromise = initialize().catch((error: unknown) => {
      initialized = false
      initPromise = null
      throw error
    })
  }
  return initPromise
}

/** 调一个 VC 工具，返回其中 text 内容；工具级错误（isError）抛 Error 由调用方处理，不在此重试 */
export async function mcpCallTool(name: string, args: Record<string, unknown>, timeout = 30_000): Promise<string> {
  await ensureInitialized()
  const result = (await rpc('tools/call', { name, arguments: args }, timeout)) as {
    content?: Array<{ text?: unknown }>
    isError?: unknown
  } | null
  const parts = Array.isArray(result?.content)
    ? result.content.map((item) => (typeof item?.text === 'string' ? item.text : '')).filter(Boolean)
    : []
  const text = parts.join('\n')
  if (result?.isError) throw new Error(text || `${name} 执行失败`)
  return text
}

/* 导入队列服务端落盘且上限 10：KY 侧串行发送，避免并发挤掉队列 */
let importChain: Promise<string> = Promise.resolve('')

/** 导入 KY 数据到 VC：只入队不等待导入完成，成功仅代表 VC 已接收 */
export function mcpImportBundle(json: string): Promise<string> {
  const run = importChain.then(() => mcpCallTool('ky_import_bundle', { json }, 60_000))
  importChain = run.catch(() => '')
  return run
}

/* 引用单槽后到覆盖先到：KY 侧串行排队保证发送顺序 */
let quoteChain: Promise<string> = Promise.resolve('')

export function mcpQuote(args: {
  markdown: string
  title?: string
  fullText?: string
  conversationId?: string
}): Promise<string> {
  const run = quoteChain.then(() => mcpCallTool('ky_quote', args, 15_000))
  quoteChain = run.catch(() => '')
  return run
}

export async function mcpInboxList(): Promise<unknown> {
  const text = await mcpCallTool('inbox_list', {}, 15_000)
  if (!text.trim()) throw new Error('VC 收件箱返回为空')
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new Error('VC 收件箱返回的不是合法 JSON')
  }
}

export type KyInboxReceipt = {
  id: string
  status: 'imported' | 'rejected'
  targetModule?: string
  itemId?: string
  summary?: string
  error?: string
}

export function mcpInboxAck(ids: string[], receipts?: KyInboxReceipt[]): Promise<string> {
  return mcpCallTool('inbox_ack', receipts?.length ? { ids, receipts } : { ids }, 15_000)
}

/**
 * MCP 2025-03-26 `GET /mcp` SSE 通知流：收到 notifications/inbox_updated 立即触发回调。
 * 断线指数退避重连（1s→15s 封顶），仅在页面可见时连接，不弹错误 Toast；返回停止函数。
 */
export function connectVcEventStream(onInboxUpdated: () => void): () => void {
  let stopped = false
  let controller: AbortController | null = null
  let retryTimer = 0
  let backoffMs = 1_000
  let wakeHidden: (() => void) | null = null

  const waitVisible = (): Promise<void> =>
    new Promise((resolve) => {
      if (stopped || !document.hidden) {
        resolve()
        return
      }
      const finish = () => {
        document.removeEventListener('visibilitychange', onVisibility)
        wakeHidden = null
        resolve()
      }
      const onVisibility = () => {
        if (!document.hidden) finish()
      }
      wakeHidden = finish
      document.addEventListener('visibilitychange', onVisibility)
    })

  const scheduleReconnect = () => {
    if (stopped) return
    window.clearTimeout(retryTimer)
    retryTimer = window.setTimeout(() => void run(), backoffMs)
    backoffMs = Math.min(backoffMs * 2, 15_000)
  }

  const run = async (): Promise<void> => {
    await waitVisible()
    if (stopped) return
    controller = new AbortController()
    const connectedAt = Date.now()
    try {
      const response = await fetch(mcpUrl(), {
        method: 'GET',
        headers: { Accept: 'text/event-stream' },
        signal: controller.signal
      })
      if (!response.ok || !response.body) {
        throw new Error(`SSE HTTP ${response.status}`)
      }
      const base = new URL(mcpUrl()).origin
      const pingVc = () => {
        fetch(`${base}/ky/ping`).catch(() => {})
      }
      pingVc()
      const pingTimer = window.setInterval(pingVc, 3_000)
      const reader = response.body.getReader()
      try {
        const decoder = new TextDecoder()
        let buffer = ''
        for (;;) {
          const { done, value } = await reader.read()
          if (done || stopped) break
          buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, '\n')
          const blocks = buffer.split('\n\n')
          buffer = blocks.pop() ?? ''
          for (const block of blocks) {
            const data = block
              .split('\n')
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).replace(/^ /, ''))
              .join('\n')
            if (!data.trim()) continue
            try {
              const frame = JSON.parse(data) as { method?: unknown }
              if (frame.method === 'notifications/inbox_updated') onInboxUpdated()
            } catch {
              /* 忽略非 JSON 帧 */
            }
          }
        }
      } finally {
        window.clearInterval(pingTimer)
      }
    } catch {
      /* VC 未启动或网络中断：静默重连，不打扰用户 */
    }
    if (stopped) return
    if (Date.now() - connectedAt > 30_000) backoffMs = 1_000
    scheduleReconnect()
  }

  void run()
  return () => {
    stopped = true
    window.clearTimeout(retryTimer)
    controller?.abort()
    wakeHidden?.()
  }
}
