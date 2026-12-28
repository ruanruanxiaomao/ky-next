/**
 * KY -> voice-chat 数据连接器。
 *
 * 把所有可导入 JSON 的模块规范和当前数据打包成一个文件，
 * 让 voice-chat 里的 ky-next-connector 技能 / import_ky_bundle 工具一次读完。
 * 这里只复用各模块已有的导出函数，不修改任何模块数据。
 */
import { exportArticles, loadArticles } from './store'
import { exportItems, loadStore as loadWrongbook } from '../modules/wrongbook/store'
import { exportBank, loadBank } from '../modules/math/store'
import { exportEssays, loadEssays } from '../modules/essay/store'
import { exportSchedule, loadSchedule } from '../modules/schedule/store'
import { exportVocab, loadVocabData } from '../modules/vocab/model'

type ConnectorSpec = {
  id: string
  label: string
  module: string
  /** 该文件导入函数能识别的顶层形态 */
  importPaths: string[]
  /** 常见的顶层键名 */
  topLevelKeys: string[]
  /** 归一化后必须存在的字段 */
  required: string[]
  /** 字段别名（旧版整包 / 中英文键） */
  aliases: Record<string, string[]>
  /** 一个最小可用样例 */
  sample: unknown
  /** 对应的 localStorage 键 */
  storageKeys: string[]
  /** 在 voice-chat 中的落地目标 */
  targetInVoiceChat: string
}

/** 6 种 JSON 导入格式的事实规范，来自各模块 normalizeXxx() 的宽松归一化规则。 */
export const IMPORT_SPECS: ConnectorSpec[] = [
  {
    id: 'reader',
    label: '文章库',
    module: 'reader',
    importPaths: [
      'Article[]',
      '{ articles: Article[] }',
      '{ app, exportedAt, articles }',
      '{ kynext_articles_v1: JSON字符串 }',
      '{ gr_reader_articles_v1: JSON字符串/数组 }',
      '单个 Article（含 paragraphs/headline）'
    ],
    topLevelKeys: ['articles', 'kynext_articles_v1', 'gr_reader_articles_v1'],
    required: ['paragraphs'],
    aliases: {
      headline: ['title'],
      paragraphs: ['body', 'content', 'text'],
      deck: ['subtitle', 'summary', 'abstract'],
      readingTime: ['readMin'],
      tags: ['category', 'cat']
    },
    sample: {
      articles: [
        {
          headline: '示例文章',
          category: 'intensive',
          paragraphs: [[{ en: 'Hello world.', cn: '你好，世界。', vocab: [], syntax: [] }]]
        }
      ]
    },
    storageKeys: ['kynext_articles_v1', 'kynext_prefs_v1', 'kynext_reader_tts_v1'],
    targetInVoiceChat: 'workspace/imports/ky-next/<日期>/reader/*.md → studyNotes 索引'
  },
  {
    id: 'wrongbook',
    label: '错题本',
    module: 'wrongbook',
    importPaths: [
      'WrongItem[]',
      '{ items: WrongItem[] }',
      '{ items: { [id]: WrongItem } }',
      '{ v: 1, items }',
      '{ kyWrongBook_v1: JSON字符串 }',
      '{ kynext_wrongbook_v1: JSON字符串 }'
    ],
    topLevelKeys: ['items', 'kyWrongBook_v1', 'kynext_wrongbook_v1', 'wrongbook'],
    required: ['snap.stem 或 id'],
    aliases: {
      stem: ['question'],
      options: ['choices'],
      answer: ['right'],
      explain: ['explanation']
    },
    sample: {
      v: 1,
      items: {
        w1: {
          id: 'w1',
          sub: 'math',
          snap: { stem: '1+1=?', options: ['1', '2', '3'], answer: '2', explain: '基本加法' },
          causes: ['计算粗心'],
          stage: 1,
          due: '2026-12-08'
        }
      }
    },
    storageKeys: ['kynext_wrongbook_v1'],
    targetInVoiceChat: 'workspace/imports/ky-next/<日期>/*.md（供 VC 知识库检索；SRS 复习保留在 KY 本地）'
  },
  {
    id: 'math',
    label: '数学题库',
    module: 'math',
    importPaths: [
      'MathQuestion[]',
      '{ math: MathQuestion[] }',
      '{ questions: MathQuestion[] }',
      '{ 题目: MathQuestion[] }',
      '{ list | items | data: … }',
      '{ kyMathBank_v1: JSON字符串 }',
      'AI 返回文本中的 ```json 代码块'
    ],
    topLevelKeys: ['math', 'questions', '题目', 'list', 'items', 'kyMathBank_v1'],
    required: ['stem'],
    aliases: {
      stem: ['title', 'question'],
      chapter: ['section'],
      topic: ['point'],
      type: ['选择', '填空', '解答', 'single', 'fill', 'solution']
    },
    sample: {
      math: [
        {
          subject: 'calc',
          chapter: '函数',
          topic: '导数',
          type: 'choice',
          stem: 'f(x)=x^2 的导数是？',
          options: ['x', '2x', 'x^2'],
          answer: 'B',
          difficulty: 3,
          explainSteps: [{ h: '考点', md: '幂函数求导公式' }]
        }
      ]
    },
    storageKeys: ['kynext_math_bank_v1', 'kynext_math_state_v1', 'kynext_math_notes_v1'],
    targetInVoiceChat: 'workspace/imports/ky-next/<日期>/math/*.md（供 VC 知识库检索；SRS 复习保留在 KY 本地）'
  },
  {
    id: 'essay',
    label: '作文库',
    module: 'essay',
    importPaths: [
      'Essay[]',
      '{ essays: Essay[] }',
      '{ v: 1, essays }',
      '{ essay: Essay }',
      '{ kyEssayBank_v1: JSON字符串 }',
      '带说明文字的 JSON 片段（正则抠出）'
    ],
    topLevelKeys: ['essays', 'essay', 'kyEssayBank_v1'],
    required: ['model.paragraphs'],
    aliases: {
      title: ['name', 'topic'],
      directions: ['prompt', 'question', 'titleEn'],
      directionsZh: ['topicZh'],
      vocab: ['words', 'lexis'],
      patterns: ['sentenceTypes', 'models']
    },
    sample: {
      v: 1,
      essays: [
        {
          title: '示例作文',
          type: 'big',
          model: { paragraphs: [[{ en: 'Sample sentence.', zh: '示例句。' }]] },
          words: [{ w: 'sample', zh: '示例' }]
        }
      ]
    },
    storageKeys: ['kynext_essay_bank_v1'],
    targetInVoiceChat: 'workspace/imports/ky-next/<日期>/essay/*.md + prompts'
  },
  {
    id: 'schedule',
    label: '课表',
    module: 'schedule',
    importPaths: [
      'Course[]',
      '{ courses: Course[] }',
      '完整 ScheduleData',
      '{ kySched_v1: JSON字符串 }',
      '{ data: { courses: […] } }'
    ],
    topLevelKeys: ['courses', 'kySched_v1', 'data'],
    required: ['courses[0].name'],
    aliases: {
      name: ['course', 'title', 'subject'],
      weekday: ['day'],
      periods: ['节次'],
      weeks: ['周次']
    },
    sample: {
      v: 1,
      semester: '2026-2027学年第1学期',
      week1Monday: '2026-09-07',
      weekOffset: 0,
      periods: [{ n: 1, start: '08:00', end: '08:45' }],
      courses: [
        { id: 'c01', name: '高等数学', weekday: 1, periods: [1, 2], weeks: [[1, 18]], room: '教三201' }
      ],
      practice: []
    },
    storageKeys: ['kynext_schedule_v1', 'kySched_v1'],
    targetInVoiceChat: 'planner（PlannerSnapshot），定时任务需用户确认'
  },
  {
    id: 'vocab',
    label: '词库进度',
    module: 'vocab',
    importPaths: [
      '{ kynext_vocab_srs_v1, ... }',
      '{ gr_srs_v1, gr_revlog_v1, ... }',
      '{ srs, revlog, fav, newlog }',
      '根对象直接当作 SRS 表'
    ],
    topLevelKeys: [
      'kynext_vocab_srs_v1',
      'kynext_vocab_revlog_v1',
      'kynext_vocab_fav_v1',
      'kynext_vocab_newlog_v1',
      'kynext_vocab_plan_v1',
      'gr_srs_v1',
      'srs'
    ],
    required: ['SRS 记录至少一项'],
    aliases: {
      srs: ['gr_srs_v1', 'kynext_vocab_srs_v1'],
      revlog: ['gr_revlog_v1', 'kynext_vocab_revlog_v1'],
      fav: ['gr_fav_v1', 'kynext_vocab_fav_v1'],
      newlog: ['gr_newlog_v1', 'kynext_vocab_newlog_v1']
    },
    sample: {
      app: 'ky-next',
      kynext_vocab_srs_v1: {
        abandon: { s: 1, r: 2, i: 4, e: 2.3, due: '2026-12-10', lapses: 0, last: '2026-12-06', g: 1 }
      },
      kynext_vocab_revlog_v1: { '2026-12-06': 5 },
      kynext_vocab_fav_v1: { abandon: 1 },
      kynext_vocab_newlog_v1: { '2026-12-06': { abandon: 1 } }
    },
    storageKeys: [
      'kynext_vocab_srs_v1',
      'kynext_vocab_revlog_v1',
      'kynext_vocab_fav_v1',
      'kynext_vocab_newlog_v1',
      'kynext_vocab_plan_v1',
      'kynext_vocab_sent_v1'
    ],
    targetInVoiceChat: 'workspace/imports/ky-next/<日期>/*.md（供 VC 知识库检索；SRS 复习保留在 KY 本地）'
  }
]

const parseExported = (text: string): unknown => JSON.parse(text) as unknown

/** 生成一次完整导出；各模块用现成的 exportXxx，保证和自己的 importXxx 兼容。 */
function buildConnectorBundle(): Record<string, unknown> {
  return {
    format: 'ky-next-connector',
    version: 1,
    exportedAt: new Date().toISOString(),
    source: 'ky-next',
    specs: IMPORT_SPECS,
    data: {
      reader: parseExported(exportArticles(loadArticles())),
      wrongbook: parseExported(exportItems(loadWrongbook().items)),
      math: parseExported(exportBank(loadBank())),
      essay: parseExported(exportEssays(loadEssays())),
      schedule: parseExported(exportSchedule(loadSchedule())),
      vocab: parseExported(exportVocab(loadVocabData()))
    }
  }
}

export function exportConnectorBundle(): string {
  return JSON.stringify(buildConnectorBundle(), null, 2)
}
