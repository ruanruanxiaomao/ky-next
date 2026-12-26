#!/usr/bin/env node
/**
 * 单向上游编译脚本：从 exam-data/NETEMVocabulary 生成 KY 词库热层与冷层例句。
 *
 * 用法：node scripts/sync-netem-vocab.mjs [--src data-sources/netem/upstream]
 *
 * 生成物：
 *   src/modules/vocab/data/words.ts           热层紧凑元组
 *   src/modules/vocab/data/meta.ts            位掩码 / CEFR / 分类 / 迁移表
 *   src/modules/vocab/data/examples/shard-*.json  冷层例句分片
 *   data-sources/netem/variants-raw.json      上游其他拼写（供 build-vocab-extras 消费）
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const srcArg = args.indexOf('--src')
const SRC = path.resolve(
  srcArg >= 0 && args[srcArg + 1] ? args[srcArg + 1] : path.join(root, 'data-sources/netem/upstream')
)
const DATA = path.join(root, 'src/modules/vocab/data')
const OVERRIDES_PATH = path.join(root, 'data-sources/netem/vocab-overrides.json')
const META_PATH = path.join(root, 'data-sources/netem/.source-meta.json')
const VARIANTS_RAW_PATH = path.join(root, 'data-sources/netem/variants-raw.json')

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
if (!fs.existsSync(path.join(SRC, 'data/catalog.json'))) {
  throw new Error(`未找到上游 data/catalog.json：${SRC}（请先拉取 NETEMVocabulary 或传 --src）`)
}
const catalog = readJson(path.join(SRC, 'data/catalog.json'))
const datasetById = new Map(catalog.datasets.map((item) => [item.id, item]))
const loadDataset = (id) => {
  const dataset = datasetById.get(id)
  if (!dataset) throw new Error(`catalog.json 缺少数据集 ${id}`)
  const file = path.join(SRC, dataset.json)
  const raw = readJson(file)
  const list = raw[dataset.list_key]
  if (!Array.isArray(list)) throw new Error(`${dataset.json} 缺少列表键 ${dataset.list_key}`)
  return list
}

const fullList = loadDataset('full')
const rerankedList = loadDataset('reranked')
const coreList = loadDataset('core')
const beyondList = loadDataset('beyond')
const overrides = fs.existsSync(OVERRIDES_PATH) ? readJson(OVERRIDES_PATH) : {}

const coreSet = new Set(coreList.map((item) => String(item['单词']).toLowerCase()))
const beyondSet = new Set(beyondList.map((item) => String(item['单词']).toLowerCase()))
const rerankMap = new Map()
rerankedList.forEach((item, index) => {
  const w = String(item['单词'])
  if (!rerankMap.has(w)) rerankMap.set(w, index + 1)
  if (!rerankMap.has(w.toLowerCase())) rerankMap.set(w.toLowerCase(), index + 1)
})

const CEFR_LABEL_TO_INT = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 }
const FLAG = { CORE: 1, BEYOND_KS3000: 2, NAWL: 4, ADVANCED: 8 }

const categories = []
const categoryId = new Map()
const catIdOf = (name) => {
  const key = name || '未分类'
  if (!categoryId.has(key)) {
    categoryId.set(key, categories.length)
    categories.push(key)
  }
  return categoryId.get(key)
}

const wordOverrides = overrides.words || {}
const seen = new Set()
const tuples = []
const examples = { 0: {}, 1: {}, 2: {}, 3: {} }
const shardOf = (word) => {
  const code = word.trim().toLowerCase().charCodeAt(0)
  if (code >= 97 && code <= 101) return 0
  if (code >= 102 && code <= 109) return 1
  if (code >= 110 && code <= 114) return 2
  return 3
}

for (const item of fullList) {
  const word = String(item['单词'] || '').trim()
  if (!word) continue
  const lower = word.toLowerCase()
  if (seen.has(word)) continue
  seen.add(word)
  const override = wordOverrides[word] || wordOverrides[lower] || {}
  const cn = String(override.cn ?? item['释义'] ?? '').trim()
  const freq = Number.isFinite(Number(item['词频'])) ? Number(item['词频']) : 0
  const ipa = String(override.ipa ?? item['英式音标'] ?? '').trim()
  let flags = 0
  if (coreSet.has(lower)) flags |= FLAG.CORE
  if (beyondSet.has(lower)) flags |= FLAG.BEYOND_KS3000
  if (item['学术词汇'] === true) flags |= FLAG.NAWL
  if (item['高级词汇'] === true) flags |= FLAG.ADVANCED
  const rerank = rerankMap.get(word) ?? rerankMap.get(lower) ?? tuples.length + 1
  const cefr = CEFR_LABEL_TO_INT[item['CEFR等级']] ?? 0
  const catId = catIdOf(String(item['分类名称'] || '').trim())
  tuples.push([word, cn, freq, ipa, flags, rerank, cefr, catId])
  const en = String(item['例句'] || '').trim()
  const zh = String(item['例句翻译'] || '').trim()
  const src = String(item['例句来源'] || '').trim()
  if (en) examples[shardOf(lower)][lower] = [en, zh, src]
}

const escapeJson = (value) => JSON.stringify(value)

const oldArgIndex = args.indexOf('--old')
const oldWordsPath =
  oldArgIndex >= 0 && args[oldArgIndex + 1]
    ? path.resolve(args[oldArgIndex + 1])
    : path.join(DATA, 'words.ts')
const oldSource = fs.existsSync(oldWordsPath) ? fs.readFileSync(oldWordsPath, 'utf8') : ''
const oldMatch = oldSource.match(/export const WORDS[^=]*=\s*(\[[\s\S]*\])/)

const wordsOut = `// 由 scripts/sync-netem-vocab.mjs 从 exam-data/NETEMVocabulary 单向生成，请勿手改。
// Data: NETEMVocabulary (https://github.com/exam-data/NETEMVocabulary), CC BY-NC-SA 4.0
// 元组：[word, cn, freq, ipa, flags, rerank, cefr, catId]
export type RawWordTuple = [
  word: string,
  cn: string,
  freq: number,
  ipa: string,
  flags: number,
  rerank: number,
  cefr: number,
  catId: number
]

export const WORDS: RawWordTuple[] = ${escapeJson(tuples)}
`
fs.writeFileSync(path.join(DATA, 'words.ts'), wordsOut, 'utf8')

const migration = overrides.migration || {}
const metaOut = `// 由 scripts/sync-netem-vocab.mjs 生成，请勿手改。
export const VOCAB_FLAG = ${escapeJson(FLAG)} as const

export const CEFR_LABELS = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

export const VOCAB_CATEGORIES: readonly string[] = ${escapeJson(categories)}

export const LEMMA_MIGRATION_MAP: Readonly<Record<string, string>> = ${escapeJson(migration)}
`
fs.writeFileSync(path.join(DATA, 'meta.ts'), metaOut, 'utf8')

fs.mkdirSync(path.join(DATA, 'examples'), { recursive: true })
for (const shard of [0, 1, 2, 3]) {
  fs.writeFileSync(
    path.join(DATA, `examples/shard-${shard}.json`),
    JSON.stringify(examples[shard]),
    'utf8'
  )
}

const variantPairs = {}
for (const item of fullList) {
  const base = String(item['单词'] || '').trim()
  const others = String(item['其他拼写'] || '').trim()
  if (!base || !others) continue
  for (const raw of others.split(/[,，;；/、]+/)) {
    const alt = raw.trim().toLowerCase()
    if (!alt || /\s/.test(alt) || alt === base.toLowerCase()) continue
    if (!variantPairs[alt]) variantPairs[alt] = base.toLowerCase()
  }
}
fs.writeFileSync(VARIANTS_RAW_PATH, JSON.stringify(variantPairs, null, 2) + '\n', 'utf8')

/* ── 新旧 Diff 审计报告 ── */
let oldList = []
if (oldMatch) {
  try {
    oldList = JSON.parse(oldMatch[1])
  } catch {
    oldList = []
  }
}
const oldMap = new Map(oldList.map((row) => [String(row[0]).toLowerCase(), row]))
const newMap = new Map(tuples.map((row) => [row[0].toLowerCase(), row]))
const added = [...newMap.keys()].filter((w) => !oldMap.has(w))
const removed = [...oldMap.keys()].filter((w) => !newMap.has(w))
if (oldList.length) {
  console.log(`[netem] 词条 ${oldList.length} -> ${tuples.length}（新增 ${added.length}，移除 ${removed.length}）`)
  if (added.length) console.log('[netem] 新增词：' + added.join(', '))
  if (removed.length) {
    console.log('[netem] 移除词：' + removed.join(', '))
    const unmapped = removed.filter((w) => !(w in migration))
    if (unmapped.length) console.warn('[netem] 警告：以下旧词未在 LEMMA_MIGRATION_MAP 中，请核对老用户 SRS：' + unmapped.join(', '))
  }
  const changedDefs = []
  for (const [w, row] of oldMap) {
    const next = newMap.get(w)
    if (next && row[1] !== next[1]) changedDefs.push(`${w}: ${row[1]} -> ${next[1]}`)
  }
  console.log(`[netem] 释义变动 ${changedDefs.length} 条` + (changedDefs.length ? '：' + changedDefs.slice(0, 8).join(' | ') : ''))
}
const exampleCount = Object.values(examples).reduce((sum, shard) => sum + Object.keys(shard).length, 0)
console.log(`[netem] 场景例句覆盖 ${exampleCount}/${tuples.length}；hot words.ts ${(Buffer.byteLength(wordsOut) / 1024).toFixed(1)} KB`)
console.log(`[netem] 冷层分片大小 KB：` + [0, 1, 2, 3].map((i) => (fs.statSync(path.join(DATA, `examples/shard-${i}.json`)).size / 1024).toFixed(1)).join(' / '))

/* 更新上游来源元信息 */
let commit = 'unknown'
try {
  commit = execFileSync('git', ['-C', SRC, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
} catch {
  commit = 'unknown'
}
fs.writeFileSync(
  META_PATH,
  JSON.stringify(
    {
      upstream: 'https://github.com/exam-data/NETEMVocabulary',
      commit,
      syncedAt: new Date().toISOString(),
      license: 'CC BY-NC-SA 4.0',
      attribution: 'NETEMVocabulary by exam-data (https://github.com/exam-data/NETEMVocabulary)',
      datasets: { full: tuples.length, core: coreSet.size, beyond_ks3000: beyondSet.size },
    },
    null,
    2
  ) + '\n',
  'utf8'
)

/* 联动重算变体/派生表 */
const runExtras = spawnSync(process.execPath, [path.join(root, 'scripts/build-vocab-extras.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
if (runExtras.status !== 0) throw new Error('build-vocab-extras.mjs 执行失败')
console.log('[netem] 完成')
