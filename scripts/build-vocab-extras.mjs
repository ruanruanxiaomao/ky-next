#!/usr/bin/env node
/**
 * 生成 KY 英美拼写变体表与受控派生词表。
 *
 * 数据来源：
 *   - hyperreality/American-British-English-Translator (MIT) 的拼写词对表（可选参数 --us/--uk/--diff）
 *   - src/modules/vocab/data/words.ts + relations.ts 的目标词集合
 *   - 手工校对的必保核心映射与语义漂移黑名单（禁用 Porter/Snowball 盲目词干）
 *
 * 用法：node scripts/build-vocab-extras.mjs [--us <us.json> --uk <uk.json> --diff <diff.json>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(root, 'src/modules/vocab/data')

function readArrayExport(file, name) {
  const src = fs.readFileSync(path.join(dataDir, file), 'utf8')
  const header = src.match(new RegExp(`export const ${name}[^=]*=\\s*\\[`))
  if (!header || header.index === undefined) throw new Error(`无法解析 ${file} 的 ${name}`)
  let i = header.index + header[0].length - 1
  let depth = 0
  let quote = ''
  let escaped = false
  for (; i < src.length; i += 1) {
    const ch = src[i]
    if (quote) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === '[') depth += 1
    else if (ch === ']') {
      depth -= 1
      if (depth === 0) break
    }
  }
  return JSON.parse(src.slice(header.index + header[0].length - 1, i + 1))
}

const WORDS = readArrayExport('words.ts', 'WORDS')
const SIM_GROUPS = readArrayExport('relations.ts', 'SIM_GROUPS')
const SYN_GROUPS = readArrayExport('relations.ts', 'SYN_GROUPS')
const wordSet = new Set(WORDS.map(([w]) => w.toLowerCase()))
const relationSet = new Set()
for (const group of SIM_GROUPS) for (const item of group.g) relationSet.add(item.w.toLowerCase())
for (const group of SYN_GROUPS) for (const item of group.s) relationSet.add(item.w.toLowerCase())
const targetSet = new Set([...wordSet, ...relationSet])

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : ''
}
const readJson = (p) => (p && fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {})

/* ---------- 1. 英美拼写变体 ---------- */
const CORE_VARIANT_PAIRS = [
  ['labour', 'labor'], ['favour', 'favor'], ['colour', 'color'], ['behaviour', 'behavior'],
  ['honour', 'honor'], ['humour', 'humor'], ['neighbour', 'neighbor'], ['rumour', 'rumor'],
  ['flavour', 'flavor'], ['vapour', 'vapor'], ['vigour', 'vigor'],
  ['practice', 'practise'], ['license', 'licence'], ['defence', 'defense'],
  ['offence', 'offense'], ['pretence', 'pretense'],
  ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter'], ['litre', 'liter'],
  ['fibre', 'fiber'], ['sombre', 'somber'],
  ['analyse', 'analyze'], ['paralyse', 'paralyze'], ['catalyse', 'catalyze'],
  ['optimise', 'optimize'], ['organise', 'organize'], ['realise', 'realize'],
  ['recognise', 'recognize'], ['criticise', 'criticize'], ['emphasise', 'emphasize'],
  ['minimise', 'minimize'], ['maximise', 'maximize'], ['prioritise', 'prioritize'],
  ['specialise', 'specialize'], ['summarise', 'summarize'], ['characterise', 'characterize'],
  ['modernise', 'modernize'], ['utilize', 'utilise'], ['apologise', 'apologize'],
  ['civilise', 'civilize'], ['mobilise', 'mobilize'], ['normalise', 'normalize'],
  ['sympathise', 'sympathize'], ['generalise', 'generalize'], ['summarise', 'summarize'],
  ['programme', 'program'], ['catalogue', 'catalog'], ['dialogue', 'dialog'], ['analogue', 'analog'],
  ['grey', 'gray'], ['judgement', 'judgment'], ['acknowledgement', 'acknowledgment'],
  ['ageing', 'aging'], ['fulfil', 'fulfill'], ['enrol', 'enroll'], ['skilful', 'skillful'],
  ['marvellous', 'marvelous'], ['traveller', 'traveler'], ['cancelled', 'canceled'],
  ['modelling', 'modeling'], ['labelled', 'labeled'], ['counsellor', 'counselor'],
  ['cheque', 'check'], ['pyjamas', 'pajamas'], ['jewellery', 'jewelry'],
  ['aluminium', 'aluminum'], ['aeroplane', 'airplane'], ['authorise', 'authorize'],
]

const variants = new Map()
const addVariant = (surface, lemma, force = false) => {
  if (!targetSet.has(lemma) || (!force && targetSet.has(surface)) || wordSet.has(surface) || surface === lemma) return
  if (!variants.has(surface) || force) variants.set(surface, lemma)
}
const us = readJson(arg('us'))
const uk = readJson(arg('uk'))
const diff = readJson(arg('diff'))
const netemVariants = readJson(path.join(root, 'data-sources/netem/variants-raw.json'))
for (const [surface, lemma] of Object.entries(netemVariants)) {
  const a = String(surface).toLowerCase()
  const b = String(lemma).toLowerCase()
  if (!/^[a-z-]+$/.test(a) || !/^[a-z-]+$/.test(b)) continue
  addVariant(a, b)
  addVariant(b, a)
}
for (const dict of [us, uk]) {
  for (const [left, right] of Object.entries(dict)) {
    const a = left.toLowerCase()
    const b = String(right).toLowerCase()
    if (!/^[a-z-]+$/.test(a) || !/^[a-z-]+$/.test(b)) continue
    if (a in diff || b in diff) continue
    addVariant(a, b)
    addVariant(b, a)
  }
}
for (const [a, b] of CORE_VARIANT_PAIRS) {
  addVariant(a, b, true)
  addVariant(b, a, true)
}

/** 规则级双向拼写兜底：仅收录「变体不在 KY 目标词表」的高置信映射。 */
for (const root of targetSet) {
  if (root.length < 5 || root.includes(' ') || root.includes('-')) continue
  const candidates = []
  if (root.endsWith('our')) candidates.push(`${root.slice(0, -3)}or`)
  if (root.endsWith('or') && root.length >= 6) candidates.push(`${root.slice(0, -2)}our`)
  if (root.endsWith('ise')) candidates.push(`${root.slice(0, -3)}ize`)
  if (root.endsWith('ize')) candidates.push(`${root.slice(0, -3)}ise`)
  if (root.endsWith('isation')) candidates.push(`${root.slice(0, -7)}ization`)
  if (root.endsWith('ization')) candidates.push(`${root.slice(0, -7)}isation`)
  if (root.endsWith('yse')) candidates.push(`${root.slice(0, -3)}yze`)
  if (root.endsWith('yze')) candidates.push(`${root.slice(0, -3)}yse`)
  if (root.endsWith('ence') && root.length >= 6) candidates.push(`${root.slice(0, -4)}ense`)
  if (root.endsWith('ense') && root.length >= 6) candidates.push(`${root.slice(0, -4)}ence`)
  if (root.endsWith('re') && root.length >= 5) candidates.push(`${root.slice(0, -2)}er`)
  for (const suf of ['lled', 'lling', 'ller', 'lling']) {
    if (root.endsWith(suf)) candidates.push(`${root.slice(0, -suf.length)}${suf.slice(1)}`)
  }
  for (const suf of ['led', 'ling', 'ler']) {
    if (root.endsWith(suf) && root.length >= 6) candidates.push(`${root.slice(0, -suf.length)}l${suf}`)
  }
  for (const c of candidates) {
    if (c.length >= 4 && /^[a-z]+$/.test(c)) addVariant(c, root)
  }
}
const sortedVariants = Object.fromEntries([...variants.entries()].sort(([a], [b]) => a.localeCompare(b)))
const variantsOut = `// 由 scripts/build-vocab-extras.mjs 生成；拼写词对源自 hyperreality/American-British-English-Translator (MIT)
// 及 NETEMVocabulary「其他拼写」(CC BY-NC-SA 4.0)；仅保留一侧在 KY 词表、另一侧不在的映射。
export const SPELLING_VARIANTS: Record<string, string> = ${JSON.stringify(sortedVariants)}
`
fs.writeFileSync(path.join(dataDir, 'variants.ts'), variantsOut, 'utf8')

/* ---------- 2. 受控派生词表 ---------- */
const DERIVATION_BLOCKLIST = [
  'hardly', 'lately', 'nearly', 'shortly', 'scarcely', 'actually', 'presently',
  'directly', 'awfully', 'terribly', 'university', 'casualty', 'faculty',
  'apartment', 'department', 'secretary', 'country', 'number', 'corner',
  'butter', 'letter', 'matter', 'water', 'summer', 'winter', 'dinner', 'finger',
  'mother', 'father', 'brother', 'sister', 'other', 'another', 'either', 'neither',
  'master', 'cluster', 'register', 'administration', 'organization', 'organise',
  'morning', 'evening', 'building', 'meeting', 'feeling', 'meaning', 'thing',
  'something', 'anything', 'everything', 'nothing', 'willing', 'darling',
  'parker', 'baker', 'miller', 'carter', 'walker', 'hunter', 'turner', 'cooper',
  'foster', 'watson', 'flores', 'powell', 'brooks', 'bennett', 'ward', 'price',
  'sanders', 'hughes', 'james', 'clark', 'lewis', 'smith', 'brown', 'green',
  'white', 'black', 'young', 'hall', 'king', 'wright', 'hill', 'wood', 'field',
]
const blocklist = new Set(DERIVATION_BLOCKLIST)

const EXPLICIT_DERIVATIONS = {
  happiness: 'happy', happily: 'happy', unhappiness: 'happy', unhappy: 'happy',
  seriously: 'serious', seriousness: 'serious',
  carefully: 'careful', careless: 'careful', carelessly: 'careful',
  successfully: 'successful',
  economically: 'economic', economical: 'economic',
  physically: 'physical',
  protection: 'protect', protections: 'protect', protective: 'protect',
  researcher: 'research', researchers: 'research',
  investor: 'invest', investors: 'invest',
  ethical: 'ethic', ethically: 'ethic',
  worsen: 'worse', worsened: 'worse', worsening: 'worse',
  retiree: 'retire', retirees: 'retire', retirement: 'retire',
  consumer: 'consume', consumers: 'consume',
  publisher: 'publish', publishers: 'publish',
  development: 'develop', developments: 'develop',
  management: 'manage', manager: 'manage', managers: 'manage',
  payment: 'pay', payments: 'pay',
  agreement: 'agree', disagreement: 'agree',
  achievement: 'achieve', achievements: 'achieve',
  argument: 'argue', arguments: 'argue',
  improvement: 'improve', improvements: 'improve',
  advertisement: 'advertise', advertisements: 'advertise',
  announcement: 'announce', announcements: 'announce',
  employment: 'employ', employee: 'employ', employer: 'employ',
  interview: 'interview', interviewer: 'interview', interviewee: 'interview',
  possibility: 'possible', impossible: 'possible', possibly: 'possible',
  ability: 'able', inability: 'able', enable: 'able',
  reality: 'real', realize: 'real', realistic: 'real',
  activity: 'active', actively: 'active',
  security: 'secure', securely: 'secure', insecurity: 'secure',
  responsibility: 'responsible', responsibly: 'responsible', irresponsible: 'responsible',
  credibility: 'credible', incredible: 'credible',
  productivity: 'productive', productively: 'productive',
  creativity: 'creative', creatively: 'creative',
  effectiveness: 'effective', effectively: 'effective',
  efficiency: 'efficient', efficiently: 'efficient',
  responsibility: 'responsible',
  likelihood: 'likely', unlikely: 'likely',
  friendly: 'friend', friendship: 'friend', unfriendly: 'friend',
  leadership: 'lead', leader: 'lead', leaders: 'lead',
  ownership: 'own', owner: 'own', owners: 'own',
  membership: 'member',
  childhood: 'child', children: 'child',
  neighbourhood: 'neighbor', neighborhood: 'neighbor',
  probability: 'probable', probably: 'probable',
  authority: 'author', authorities: 'author',
  majority: 'major', minority: 'minor',
  equality: 'equal', equally: 'equal', inequality: 'equal',
  popularity: 'popular', popularly: 'popular',
  personality: 'personal', personally: 'personal',
  nationality: 'national', nationally: 'national',
  internationally: 'international',
  scientifically: 'scientific', scientist: 'science', scientists: 'science',
  historically: 'historical', politically: 'political', culturally: 'cultural',
  socially: 'social', globally: 'global', naturally: 'natural', generally: 'general',
  finally: 'final', fully: 'full', widely: 'wide', quickly: 'quick',
  frequently: 'frequent', consistently: 'consistent', closely: 'close',
  mainly: 'main', deeply: 'deep', highly: 'high', strongly: 'strong',
  largely: 'large', nearly: 'near', merely: 'mere', simply: 'simple',
  really: 'real', usually: 'usual', gradually: 'gradual',
  decision: 'decide', decisions: 'decide',
  conclusion: 'conclude', conclusions: 'conclude',
  expression: 'express', expressions: 'express',
  description: 'describe', descriptions: 'describe',
  discussion: 'discuss', discussions: 'discuss',
  expansion: 'expand', expansion: 'expand',
  extension: 'extend',
  transmission: 'transmit',
  admission: 'admit', permission: 'permit', submission: 'submit',
  commission: 'commission',
  decision: 'decide',
  combination: 'combine',
  explanation: 'explain',
  information: 'inform',
  transformation: 'transform',
  transportation: 'transport',
  invitation: 'invite',
  invitation: 'invite',
  celebration: 'celebrate',
  collection: 'collect', collections: 'collect',
  connection: 'connect', connections: 'connect',
  correction: 'correct',
  direction: 'direct', directions: 'direct',
  selection: 'select',
  solution: 'solve', solutions: 'solve',
  pollution: 'pollute',
  institution: 'institute',
  constitution: 'constitute',
  distribution: 'distribute',
  contribution: 'contribute', contributions: 'contribute',
  execution: 'execute',
  regulation: 'regulate', regulations: 'regulate',
  population: 'populate',
  communication: 'communicate',
  qualification: 'qualify',
  identification: 'identify',
  satisfaction: 'satisfy',
  application: 'apply', applications: 'apply', applicant: 'apply',
  situation: 'situate',
  limitation: 'limit', limitations: 'limit',
  determination: 'determine',
  examination: 'examine',
  examination: 'examine',
  consideration: 'consider',
  imagination: 'imagine',
  combination: 'combine',
  operation: 'operate', operations: 'operate',
  generation: 'generate', generations: 'generate',
  education: 'educate', educator: 'educate',
  translation: 'translate', translator: 'translate',
  calculation: 'calculate',
  speculation: 'speculate',
  concentration: 'concentrate',
  demonstration: 'demonstrate',
  investigation: 'investigate',
  investigation: 'investigate',
  motivation: 'motivate',
  participation: 'participate',
  celebration: 'celebrate',
  competition: 'compete', competitors: 'compete',
  completion: 'complete',
  complexity: 'complex',
  curiosity: 'curious', curiously: 'curious',
  generosity: 'generous',
  sincerity: 'sincere',
  majority: 'major',
  minority: 'minor',
  quality: 'qualify',
  quantity: 'quantify',
  ability: 'able',
  security: 'secure',
  priority: 'prior',
  majority: 'major',
  reality: 'real',
  equality: 'equal',
  creativity: 'create',
  positivity: 'positive',
  negativity: 'negative',
  sensitivity: 'sensitive',
  productivity: 'produce',
  activity: 'act',
  possibility: 'possible',
  visibility: 'visible', visibly: 'visible',
  accessibility: 'accessible',
  flexibility: 'flexible',
  capability: 'capable',
  reliability: 'reliable',
  availability: 'available',
  suitability: 'suitable',
  acceptability: 'acceptable',
  readability: 'readable',
  usability: 'usable',
  profitability: 'profitable',
  unavoidably: 'avoid',
}

const derivations = new Map()
const put = (surface, lemma, kind) => {
  if (blocklist.has(surface) || wordSet.has(surface) || surface === lemma) return
  if (!targetSet.has(lemma)) return
  if (kind === 'rule' && targetSet.has(surface)) return
  if (!derivations.has(surface) || kind === 'explicit') derivations.set(surface, lemma)
}
for (const [surface, lemma] of Object.entries(EXPLICIT_DERIVATIONS)) {
  put(surface, lemma, 'explicit')
}

/** 受控透明后缀生成：只在高词频目标词根上生成，且结果不在目标词表/黑名单中。 */
const freqByWord = new Map(WORDS.map(([w, , freq]) => [w.toLowerCase(), freq]))
const SUFFIX_RULES = [
  (w) => [`${w}ly`],
  (w) => (w.endsWith('y') ? [`${w.slice(0, -1)}ily`] : []),
  (w) => (w.endsWith('ic') ? [`${w}ally`] : []),
  (w) => (w.endsWith('le') ? [`${w.slice(0, -1)}ly`] : []),
  (w) => [`${w}ness`],
  (w) => (w.endsWith('y') ? [`${w.slice(0, -1)}iness`] : []),
  (w) => [`${w}ment`, `${w}ful`, `${w}less`, `${w}able`, `${w}ive`, `${w}ous`, `${w}en`],
]
for (const root of wordSet) {
  if (root.length < 5 || (freqByWord.get(root) ?? 0) < 200 || root.includes(' ')) continue
  for (const rule of SUFFIX_RULES) {
    for (const surface of rule(root)) {
      if (surface.length < 6 || surface.length > 18 || blocklist.has(surface)) continue
      put(surface, root, 'rule')
    }
  }
}

const sortedDerivations = Object.fromEntries(
  [...derivations.entries()].sort(([a], [b]) => a.localeCompare(b))
)
const derivationsOut = `// 由 scripts/build-vocab-extras.mjs 生成：受控派生映射与语义漂移黑名单（禁用盲目词干算法）
export const DERIVATION_BLOCKLIST: ReadonlySet<string> = new Set(${JSON.stringify(DERIVATION_BLOCKLIST)})

export const DERIVATION_TO_LEMMA: Record<string, string> = ${JSON.stringify(sortedDerivations)}
`
fs.writeFileSync(path.join(dataDir, 'derivations.ts'), derivationsOut, 'utf8')

console.log(
  `已生成 variants.ts ${Object.keys(sortedVariants).length} 条 (${Buffer.byteLength(variantsOut)} B)，` +
  `derivations.ts ${Object.keys(sortedDerivations).length} 条 (${Buffer.byteLength(derivationsOut)} B)`
)
