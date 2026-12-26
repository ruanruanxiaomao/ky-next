#!/usr/bin/env node
/**
 * 从 ECDICT (https://github.com/skywind3000/ECDICT, MIT) 的 exchange 字段裁剪 KY 专属屈折反查表，
 * 并叠加核心不规则补丁与双身份同形词表。
 *
 * 用法：
 *   node scripts/build-inflections.mjs <path-to-ecdict.csv>
 *   node scripts/build-inflections.mjs            # 复用已生成的 ECDICT 屈折表增量升级
 *
 * 目标词集合：WORDS ∪ relations.ts 中的辨析词；双身份同形词不再静默丢弃。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const wordsSource = fs.readFileSync(
  path.join(root, 'src/modules/vocab/data/words.ts'),
  'utf8'
)
const wordsMatch = wordsSource.match(/export const WORDS[^=]*=\s*(\[[\s\S]*\])/)
if (!wordsMatch) throw new Error('无法解析 src/modules/vocab/data/words.ts 的 WORDS 数组')
const WORDS = JSON.parse(wordsMatch[1])
const wordSet = new Set(WORDS.map(([word]) => word.toLowerCase()))

const relationsSource = fs.readFileSync(
  path.join(root, 'src/modules/vocab/data/relations.ts'),
  'utf8'
)
const relationWords = new Set()
for (const match of relationsSource.matchAll(/"w"\s*:\s*"([^"]+)"/g)) {
  relationWords.add(match[1].toLowerCase())
}
const targetWordSet = new Set([...wordSet, ...relationWords])

/** 核心不规则补丁：ECDICT exchange 可能遗漏（如 are/am → be），构建期最高优先级合入。 */
const CORE_IRREGULAR_INFLECTIONS = {
  am: 'be', are: 'be', is: 'be', was: 'be', were: 'be', been: 'be', being: 'be',
  has: 'have', had: 'have', having: 'have',
  does: 'do', did: 'do', done: 'do', doing: 'do',
  goes: 'go', went: 'go', gone: 'go', going: 'go',
  children: 'child', men: 'man', women: 'woman', people: 'person',
  feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose', oxen: 'ox',
  indices: 'index', appendices: 'appendix', criteria: 'criterion',
  phenomena: 'phenomenon', crises: 'crisis', theses: 'thesis',
  analyses: 'analysis', hypotheses: 'hypothesis', bases: 'basis',
  diagnoses: 'diagnosis', media: 'medium', data: 'datum', curricula: 'curriculum',
  bacteria: 'bacterium', stimuli: 'stimulus', alumni: 'alumnus', fungi: 'fungus',
  further: 'far', furthest: 'far', farther: 'far', farthest: 'far',
  elder: 'old', eldest: 'old',
}

/** 高冲突双身份同形词：变形表面本身也是 KY 独立词条，保留备选原型供上下文消歧/浮卡切换。 */
const MANUAL_DUAL_ROLE = {
  found: ['find'],
  being: ['be'],
  saw: ['see'],
  left: ['leave'],
  rose: ['rise'],
  ground: ['grind'],
  wound: ['wind'],
  lay: ['lie'],
  felt: ['feel'],
  fell: ['fall'],
  bore: ['bear'],
  bound: ['bind'],
  better: ['good', 'well'],
  best: ['good', 'well'],
  worse: ['bad', 'ill'],
  worst: ['bad', 'ill'],
  less: ['little'],
  least: ['little'],
  more: ['much', 'many'],
  most: ['much', 'many'],
  might: ['may'],
  would: ['will'],
  could: ['can'],
  should: ['shall'],
  lies: ['lie'],
  thought: ['think'],
  building: ['build'],
  meeting: ['meet'],
}

const TYPE_PRIORITY = { '0': 10, s: 8, p: 7, d: 7, i: 6, '3': 5, r: 4, t: 4 }

function* parseCsv(text) {
  let field = ''
  let row = []
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        field += ch
      }
      continue
    }
    if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1
      row.push(field)
      if (row.length > 1 || row[0] !== '') yield row
      row = []
      field = ''
    } else field += ch
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    yield row
  }
}

const mapping = new Map()
const priority = new Map()
const dualRoleMap = new Map()
const csvPath = process.argv[2] || process.env.ECDICT_CSV || ''

const offer = (inflected, lemma, type) => {
  const score = TYPE_PRIORITY[type] ?? 0
  if ((priority.get(inflected) ?? -1) >= score) return
  mapping.set(inflected, lemma)
  priority.set(inflected, score)
}

if (csvPath) {
  const source = fs.readFileSync(csvPath, 'utf8')
  const rows = parseCsv(source)
  const header = rows.next().value
  if (!Array.isArray(header)) throw new Error('ECDICT CSV 为空')
  const wordIndex = header.indexOf('word')
  const exchangeIndex = header.indexOf('exchange')
  if (wordIndex < 0 || exchangeIndex < 0) {
    throw new Error('ECDICT CSV 缺少 word / exchange 字段')
  }
  for (const row of rows) {
    const rawWord = (row[wordIndex] || '').trim().toLowerCase()
    const exchange = row[exchangeIndex] || ''
    if (!rawWord || !exchange) continue
    const baseInTarget = targetWordSet.has(rawWord)
    for (const item of exchange.split('/')) {
      const colon = item.indexOf(':')
      if (colon <= 0) continue
      const type = item.slice(0, colon)
      const value = item.slice(colon + 1).trim().toLowerCase()
      if (!value || value === rawWord || /\s/.test(value)) continue
      if (type === '0') {
        if (baseInTarget || !targetWordSet.has(value)) continue
        offer(rawWord, value, type)
      } else if (type in TYPE_PRIORITY) {
        if (!targetWordSet.has(rawWord)) continue
        if (targetWordSet.has(value)) {
          if (value !== rawWord && wordSet.has(value)) {
            const alts = dualRoleMap.get(value) ?? new Set()
            alts.add(rawWord)
            dualRoleMap.set(value, alts)
          }
          continue
        }
        offer(value, rawWord, type)
      }
    }
  }
} else {
  const existing = fs.readFileSync(
    path.join(root, 'src/modules/vocab/data/inflections.ts'),
    'utf8'
  )
  const match = existing.match(/export const INFLECTION_TO_LEMMA[^=]*=\s*(\{[^}]*\})/)
  if (!match) throw new Error('无法读取既有 INFLECTION_TO_LEMMA，请传入 ECDICT CSV 路径')
  const base = JSON.parse(match[1])
  for (const [inflected, lemma] of Object.entries(base)) {
    if (targetWordSet.has(lemma) && !targetWordSet.has(inflected)) {
      offer(inflected, lemma, 's')
    }
  }
}

for (const [inflected, lemma] of Object.entries(CORE_IRREGULAR_INFLECTIONS)) {
  if (targetWordSet.has(lemma)) offer(inflected, lemma, '0')
}

/** 为 relations.ts 扩展词补齐常规屈折，确保 emigrants → emigrant、proscribed → proscribe 等。 */
function regularForms(base) {
  const out = []
  if (base.endsWith('y') && /[^aeiou]y$/.test(base)) {
    out.push(`${base.slice(0, -1)}ies`, `${base.slice(0, -1)}ied`)
  } else if (/(s|x|z|ch|sh)$/.test(base)) {
    out.push(`${base}es`)
  } else {
    out.push(`${base}s`)
  }
  if (base.endsWith('e')) {
    out.push(`${base}d`, `${base.slice(0, -1)}ing`)
  } else {
    out.push(`${base}ed`, `${base}ing`)
  }
  return out
}
for (const word of relationWords) {
  if (wordSet.has(word)) continue
  for (const form of regularForms(word)) {
    if (targetWordSet.has(form) || mapping.has(form)) continue
    offer(form, word, 's')
  }
}

for (const [surface, lemmas] of Object.entries(MANUAL_DUAL_ROLE)) {
  const set = dualRoleMap.get(surface) ?? new Set()
  for (const lemma of lemmas) {
    if (targetWordSet.has(lemma) && lemma !== surface) set.add(lemma)
  }
  if (set.size) dualRoleMap.set(surface, set)
}

const sorted = Object.fromEntries([...mapping.entries()].sort(([a], [b]) => a.localeCompare(b)))
const sortedDual = Object.fromEntries(
  [...dualRoleMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([surface, lemmas]) => [surface, [...lemmas].sort()])
)
const out = `// 由 scripts/build-inflections.mjs 从 ECDICT 裁剪生成 + 核心不规则补丁，请勿手改
// ECDICT: https://github.com/skywind3000/ECDICT (MIT License, Copyright (c) 2025 Linwei)
// 仅覆盖 KY 词库与辨析词原型的屈折反查；双身份同形词保存在 DUAL_ROLE_INFLECTIONS。
export const INFLECTION_TO_LEMMA: Record<string, string> = ${JSON.stringify(sorted)}

export const DUAL_ROLE_INFLECTIONS: Record<string, string[]> = ${JSON.stringify(sortedDual)}
`
const outPath = path.join(root, 'src/modules/vocab/data/inflections.ts')
fs.writeFileSync(outPath, out, 'utf8')
console.log(
  `已生成 ${outPath}：INFLECTION_TO_LEMMA ${Object.keys(sorted).length} 条，DUAL_ROLE_INFLECTIONS ${Object.keys(sortedDual).length} 条，${Buffer.byteLength(out)} 字节`
)
