export type WordExample = {
  en: string
  zh: string
  src: string
}

type RawExampleTuple = [en: string, zh: string, src: string]
type ShardMap = Record<string, RawExampleTuple>

const shardCache = new Map<number, Promise<ShardMap>>()

export function getShardIndex(word: string): number {
  const ch = word.trim().toLowerCase().charCodeAt(0)
  if (ch >= 97 && ch <= 101) return 0
  if (ch >= 102 && ch <= 109) return 1
  if (ch >= 110 && ch <= 114) return 2
  return 3
}

function loadShard(idx: number): Promise<ShardMap> {
  const hit = shardCache.get(idx)
  if (hit) return hit
  const opts = { with: { type: 'json' as const } }
  const loader = (
    idx === 0
      ? import('./examples/shard-0.json', opts)
      : idx === 1
        ? import('./examples/shard-1.json', opts)
        : idx === 2
          ? import('./examples/shard-2.json', opts)
          : import('./examples/shard-3.json', opts)
  ).then((mod) => mod.default as unknown as ShardMap)
  shardCache.set(idx, loader)
  return loader
}

/** 异步按需读取单条例句；冷层异常时优雅降级返回 null，绝不阻断 UI 渲染。 */
export async function loadWordExample(word: string): Promise<WordExample | null> {
  try {
    const key = word.trim().toLowerCase()
    const shard = await loadShard(getShardIndex(key))
    const raw = shard[key] ?? shard[word.trim()]
    if (!raw) return null
    return { en: raw[0], zh: raw[1], src: raw[2] }
  } catch {
    return null
  }
}
