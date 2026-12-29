type Route =
  | { name: 'home' }
  | { name: 'library' }
  | { name: 'read'; id: string }
  | { name: 'vocab' }
  | { name: 'math' }
  | { name: 'essay' }
  | { name: 'wrongbook' }
  | { name: 'doc' }
  | { name: 'md' }
  | { name: 'schedule' }

type Listener = (route: Route) => void

const listeners: Listener[] = []

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '')
  const queryAt = raw.indexOf('?')
  const clean = queryAt >= 0 ? raw.slice(0, queryAt) : raw
  if (clean.startsWith('read/')) {
    /* 畸形百分号编码（如 #/read/%E0%A4%A）会抛 URIError 打断整个路由，失败按无 id 落回首页 */
    let id = ''
    try {
      id = decodeURIComponent(clean.slice(5))
    } catch {
      id = ''
    }
    if (id) return { name: 'read', id }
  }
  if (clean === 'library') return { name: 'library' }
  if (clean === 'vocab') return { name: 'vocab' }
  if (clean === 'math') return { name: 'math' }
  if (clean === 'essay') return { name: 'essay' }
  if (clean === 'wrongbook') return { name: 'wrongbook' }
  if (clean === 'doc') return { name: 'doc' }
  if (clean === 'md') return { name: 'md' }
  if (clean === 'schedule') return { name: 'schedule' }
  return { name: 'home' }
}

export function navigate(path: string): void {
  const next = path.startsWith('#') ? path : `#/${path.replace(/^\/+/, '')}`
  if (window.location.hash === next) {
    emit()
    return
  }
  window.location.hash = next
}

export function onRouteChange(listener: Listener): void {
  listeners.push(listener)
}

function emit(): void {
  const route = parseHash(window.location.hash)
  for (const listener of listeners) listener(route)
}

window.addEventListener('hashchange', emit)

export function startRouter(): void {
  emit()
}
