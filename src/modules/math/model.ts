import { djb2 as hash } from '../../core/hash'

export type MathSubject = 'calc' | 'linear' | 'prob'
export type MathType = 'choice' | 'blank' | 'solve'

export type ExplainStep = { h: string; md: string }

export type MathQuestion = {
  id: string
  subject: MathSubject
  papers: number[]
  chapter: string
  topic: string
  difficulty: number
  source: string
  type: MathType
  stem: string
  options: string[]
  answer: string | string[]
  explainSteps: ExplainStep[]
  explanation: string
  refCard: string
}

export type Picked = string | number

export type AnswerRecord = {
  n: number
  ok: boolean
  picked: Picked | null
  ts: number
}

export type MathState = { answers: Record<string, AnswerRecord> }

export type MathNote = { t: string; c: number; u: number }

export type MathNotes = Record<string, MathNote>

type Raw = Record<string, unknown>

const SUBJECT_LABEL: Record<MathSubject, string> = {
  calc: '高等数学',
  linear: '线性代数',
  prob: '概率论与数理统计'
}

const SUBJECT_SHORT: Record<MathSubject, string> = {
  calc: '高数',
  linear: '线代',
  prob: '概率'
}

const LINEAR_HINTS = [
  '线性代数',
  '行列式',
  '矩阵',
  '向量',
  '线性方程组',
  '特征值',
  '特征向量',
  '二次型'
]
const PROB_HINTS = [
  '概率',
  '随机',
  '分布',
  '期望',
  '方差',
  '协方差',
  '大数定律',
  '中心极限',
  '数理统计',
  '参数估计',
  '假设检验'
]

const str = (value: unknown): string => (value == null ? '' : String(value).trim())

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : value == null ? [] : [value])

function pick(source: Raw, keys: string[]): unknown {
  for (const key of keys) {
    const value = source[key]
    if (value != null && value !== '') return value
  }
  return undefined
}


export function subjectName(subject: MathSubject): string {
  return SUBJECT_LABEL[subject]
}

export function subjectShort(subject: MathSubject): string {
  return SUBJECT_SHORT[subject]
}

export function typeLabel(type: MathType): string {
  if (type === 'choice') return '选择题'
  if (type === 'blank') return '填空题'
  return '解答题'
}

export function answerAsText(question: MathQuestion): string {
  return Array.isArray(question.answer) ? question.answer.join('；') : question.answer
}

/** 去重用的题干指纹：只保留文字与符号，忽略空格和常见标点。 */
export function stemKey(text: string): string {
  return text
    .replace(/[\s\u3000，。！？、；：（）()［］\[\]【】"'“”‘’·,.;:!?]/g, '')
    .toLowerCase()
}

function inferSubject(rawSubject: string, chapter: string, topic: string): MathSubject {
  const value = rawSubject.trim()
  const lower = value.toLowerCase()
  if (lower === 'calc' || lower === 'linear' || lower === 'prob') return lower
  if (/linear/i.test(value) || value.includes('线性') || value.includes('线代')) return 'linear'
  if (/prob/i.test(value) || value.includes('概率')) return 'prob'
  if (/calc/i.test(value) || value.includes('高数') || value.includes('高等数学') || value.includes('微积分')) {
    return 'calc'
  }
  /* math1 / math2 / math3 是卷种，不能直接换算成科目：
     先看章节 / 考点关键词，判断不出时按旧约定归到高数。 */
  const seed = `${chapter} ${topic}`
  if (LINEAR_HINTS.some((hint) => seed.includes(hint))) return 'linear'
  if (PROB_HINTS.some((hint) => seed.includes(hint))) return 'prob'
  return 'calc'
}

function normalizePapers(value: unknown): number[] {
  const source = typeof value === 'string' ? value.split(/[,，;；\s]+/) : listOf(value)
  const out: number[] = []
  for (const item of source) {
    const number = typeof item === 'number' ? item : Number(String(item ?? '').trim())
    if (!Number.isFinite(number)) continue
    const paper = Math.round(number)
    if (paper >= 1 && paper <= 3 && !out.includes(paper)) out.push(paper)
  }
  return out.length ? out : [1, 2, 3]
}

function normalizeDifficulty(value: unknown): number {
  const text = str(value)
  if (!text) return 3
  const matched = text.match(/-?\d+(?:\.\d+)?/)
  if (!matched) return 3
  const number = Number(matched[0])
  if (!Number.isFinite(number)) return 3
  return Math.min(5, Math.max(1, Math.round(number)))
}

function normalizeOptions(value: unknown): string[] {
  const out: string[] = []
  listOf(value).forEach((item, index) => {
    let text = ''
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const source = item as Raw
      text = str(pick(source, ['text', 'value', 'label', 'content']))
    } else {
      text = str(item)
    }
    if (!text) return
    const lead = 'ABCDEFGH'.charAt(index)
    if (lead) text = text.replace(new RegExp(`^${lead}\\s*[.．、,，:：)）]\\s*`), '')
    out.push(text)
  })
  return out
}

function normalizeType(value: unknown, options: string[]): MathType {
  const text = str(value).toLowerCase()
  if (text === 'choice' || text === '选择' || text === '单选' || text === 'single') return 'choice'
  if (text === 'blank' || text === 'fill' || text === '填空') return 'blank'
  if (text === 'solve' || text === 'solution' || text === '解答' || text === '简答' || text === 'calculation') {
    return 'solve'
  }
  return options.length >= 2 ? 'choice' : 'blank'
}

function choiceLetter(value: string): string {
  const matched = value.trim().toUpperCase().match(/^([A-H])\s*[.．、,，:：)）]?$/)
  return matched ? matched[1] : value
}

function normalizeAnswer(value: unknown, type: MathType): string | string[] {
  if (Array.isArray(value)) {
    const values = value.map((item) => str(item)).filter(Boolean)
    if (type === 'choice' && values.length === 1) return choiceLetter(values[0])
    return values
  }
  const text = str(value)
  return type === 'choice' ? choiceLetter(text) : text
}

function stepFrom(item: unknown, index: number): ExplainStep | null {
  if (item && typeof item === 'object' && !Array.isArray(item)) {
    const source = item as Raw
    const md = str(pick(source, ['md', 'text', 'content']))
    if (!md) return null
    return { h: str(pick(source, ['h', 'title'])) || `步骤 ${index + 1}`, md }
  }
  const md = str(item)
  return md ? { h: `步骤 ${index + 1}`, md } : null
}

function normalizeSteps(source: Raw, explanation: string): ExplainStep[] {
  const out: ExplainStep[] = []
  listOf(source.explainSteps).forEach((item, index) => {
    const step = stepFrom(item, index)
    if (step) out.push(step)
  })

  if (!out.length) {
    const explain = source.explain
    if (explain && typeof explain === 'object' && !Array.isArray(explain)) {
      const detail = explain as Raw
      const strategy = str(detail.strategy)
      if (strategy) out.push({ h: '策略', md: strategy })
      listOf(detail.steps).forEach((item, index) => {
        const step = stepFrom(item, index)
        if (step) out.push(step)
      })
      const coach = str(detail.coach)
      if (coach) out.push({ h: '教练说', md: coach })
      const text = str(detail.text)
      if (!out.length && text) out.push({ h: '解析', md: text })
    } else if (typeof explain === 'string' && explain.trim()) {
      out.push({ h: '解析', md: explain.trim() })
    }
  }

  if (!out.length && explanation) out.push({ h: '解析', md: explanation })
  return out
}

/** 把旧题库 / 引擎 / 手工 JSON 的一条记录归一成新题库结构。 */
export function normalizeQuestion(input: unknown): MathQuestion | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const source = input as Raw
  const stem = str(pick(source, ['stem', 'title', 'question']))
  if (!stem) return null

  const chapter = str(pick(source, ['chapter', 'section'])) || '未分类'
  const topic = str(pick(source, ['topic', 'point']))
  const subject = inferSubject(str(source.subject), chapter, topic)
  const options = normalizeOptions(source.options)
  let type = normalizeType(source.type, options)
  if (type === 'choice' && options.length < 2) type = 'blank'

  const explanation = str(source.explanation)
  const explainSteps = normalizeSteps(source, explanation)

  return {
    id: str(source.id) || `m-${hash(stem)}`,
    subject,
    papers: normalizePapers(source.papers),
    chapter,
    topic,
    difficulty: normalizeDifficulty(source.difficulty),
    source: str(source.source),
    type,
    stem,
    options,
    answer: normalizeAnswer(source.answer, type),
    explainSteps,
    explanation,
    refCard: str(source.refCard)
  }
}

/** 兼容：裸数组 / {math:[…]} / {questions:[…]} / 整包 {kyMathBank_v1:'…'}。 */
export function extractQuestions(value: unknown): unknown[] {
  let current = value
  if (typeof current === 'string') {
    const text = current.trim()
    if (!text) return []
    try {
      current = JSON.parse(text) as unknown
    } catch {
      return []
    }
  }
  if (Array.isArray(current)) return current
  if (!current || typeof current !== 'object') return []
  const source = current as Raw

  if (source.kyMathBank_v1 != null) {
    const nested = extractQuestions(source.kyMathBank_v1)
    if (nested.length) return nested
  }

  for (const key of ['math', 'questions', '题目', 'list', 'items']) {
    const candidate = source[key]
    if (Array.isArray(candidate)) return candidate
    if (typeof candidate === 'string') {
      const nested = extractQuestions(candidate)
      if (nested.length) return nested
    }
  }

  for (const key of ['data', 'result']) {
    const nested = source[key]
    if (nested && typeof nested === 'object') {
      const found = extractQuestions(nested)
      if (found.length) return found
    }
  }

  return []
}
