import { Article, normalizeArticle } from './model'

const RAW = [
  {
    headline: 'The Quiet Power of Reading',
    headlineEm: 'Why slow reading still matters',
    deck: '在信息越来越快的时代，慢读反而成了一种稀缺能力。',
    tagline: '精读 · 生活方式',
    vol: 'KY · SAMPLE',
    date: '2026',
    readMin: '3',
    category: 'intensive',
    footer: '精读 · 长难句 · 写作素材',
    paragraphs: [
      [
        {
          en: 'Reading slowly is not a sign of laziness; it is a way of giving an idea enough room to become your own.',
          cn: '慢读并不是懒惰的表现，而是给一个想法足够的空间，让它真正成为你自己的东西。',
          vocab: [
            { w: 'laziness', ipa: '/ˈleɪzinəs/', pos: 'n.', cn: '懒惰', gk: true },
            { w: 'give room to', ipa: '', pos: 'phr.', cn: '给……留出空间', gk: false }
          ],
          syntax: [
            '<strong>主干</strong>：Reading slowly is not a sign … ; it is a way …（两个分句用分号连接）。',
            '<strong>不定式作定语</strong>：enough room <em>to become your own</em> 修饰 room。'
          ]
        },
        {
          en: 'When we rush through a page, we often mistake the feeling of progress for understanding.',
          cn: '当我们匆匆翻过一页时，常常把“有进展”的感觉误当成真正的理解。',
          vocab: [
            { w: 'rush through', ipa: '', pos: 'phr.', cn: '匆匆完成', gk: true },
            { w: 'mistake A for B', ipa: '', pos: 'phr.', cn: '把 A 误认为 B', gk: true }
          ],
          syntax: [
            '<strong>时间状语从句</strong>：When we rush through a page 修饰主句。',
            '<strong>mistake … for …</strong> 是固定搭配，for 后接被误认的对象。'
          ]
        }
      ],
      [
        {
          en: 'A difficult sentence is not an obstacle to be removed but a door that rewards patience.',
          cn: '一个难句不是需要被清除的障碍，而是一扇会奖励耐心的门。',
          vocab: [
            { w: 'obstacle', ipa: '/ˈɒbstəkl/', pos: 'n.', cn: '障碍', gk: true },
            { w: 'reward', ipa: '/rɪˈwɔːd/', pos: 'v.', cn: '奖励；回报', gk: true }
          ],
          syntax: [
            '<strong>not … but …</strong> 并列结构：an obstacle … but a door …。',
            '<strong>定语从句</strong>：that rewards patience 修饰 a door。'
          ]
        },
        {
          en: 'The reward is not only the meaning of the sentence, but also the habit of attention it leaves behind.',
          cn: '回报不仅是这句话的意思，还有它留下的专注习惯。',
          vocab: [{ w: 'leave behind', ipa: '', pos: 'phr.', cn: '留下', gk: false }],
          syntax: [
            '<strong>not only … but also …</strong> 连接两个名词短语。',
            '<strong>省略关系代词</strong>：the habit of attention (that) it leaves behind。'
          ]
        }
      ],
      [
        {
          en: 'Over time, these small acts of attention shape the way we think, speak, and write.',
          cn: '久而久之，这些微小的专注行为塑造了我们思考、表达和写作的方式。',
          vocab: [
            { w: 'shape', ipa: '/ʃeɪp/', pos: 'v.', cn: '塑造', gk: true },
            { w: 'the way', ipa: '', pos: 'n.', cn: '方式', gk: true }
          ],
          syntax: [
            '<strong>the way (that) we think</strong>：way 后接定语从句时常省略 that。',
            '<strong>三个并列动词</strong>：think, speak, and write 共用 we。'
          ]
        }
      ]
    ]
  },
  {
    headline: 'A City That Learned to Listen',
    headlineEm: '2024 英语一 · 阅读',
    deck: '当一座城市开始认真听取居民的意见，改变并不来自更大的预算，而是更慢的讨论。',
    tagline: '真题精读 · 阅读理解',
    vol: 'KY · SAMPLE',
    date: '2024',
    readMin: '4',
    category: 'exam',
    year: '2024',
    paper: '英语一',
    footer: '真题 · 长难句 · 命题意图',
    paragraphs: [
      [
        {
          en: 'For years, the city council treated public meetings as a formality, a box to be ticked before decisions were announced.',
          cn: '多年来，市议会把公开会议当成一种形式，一个在宣布决定前必须勾掉的选项。',
          vocab: [
            { w: 'council', ipa: '/ˈkaʊnsl/', pos: 'n.', cn: '委员会；议会', gk: true },
            { w: 'formality', ipa: '/fɔːˈmæləti/', pos: 'n.', cn: '形式；例行公事', gk: true }
          ],
          syntax: [
            '<strong>treat A as B</strong>：把 A 当作 B。',
            '<strong>a box to be ticked</strong>：不定式被动作后置定语，比喻“走流程”。'
          ]
        },
        {
          en: 'Then a new mayor changed the order of the agenda: residents spoke first, and officials listened before they proposed anything.',
          cn: '后来，一位新市长改变了议程顺序：居民先发言，官员在提出任何方案之前先倾听。',
          vocab: [
            { w: 'agenda', ipa: '/əˈdʒendə/', pos: 'n.', cn: '议程', gk: true },
            { w: 'propose', ipa: '/prəˈpəʊz/', pos: 'v.', cn: '提议', gk: true }
          ],
          syntax: [
            '<strong>冒号</strong>后解释前面的“改变顺序”。',
            '<strong>before they proposed</strong>：时间状语从句，强调先后关系。'
          ]
        }
      ],
      [
        {
          en: 'The change was small, but it altered the tone of the conversation.',
          cn: '这个改变很小，却改变了对话的基调。',
          vocab: [{ w: 'alter', ipa: '/ˈɔːltə/', pos: 'v.', cn: '改变', gk: true }],
          syntax: ['<strong>but</strong> 连接两个并列分句，形成转折。']
        },
        {
          en: 'People who had once shouted from the back of the room began to arrive early, carrying notes instead of complaints.',
          cn: '曾经在房间后排喊叫的人开始提前到场，带着笔记而不是抱怨。',
          vocab: [
            { w: 'carry', ipa: '/ˈkæri/', pos: 'v.', cn: '携带', gk: false },
            { w: 'complaint', ipa: '/kəmˈpleɪnt/', pos: 'n.', cn: '抱怨', gk: true }
          ],
          syntax: [
            '<strong>定语从句</strong>：who had once shouted … 修饰 People。',
            '<strong>instead of</strong> 对比 notes 与 complaints。'
          ]
        }
      ]
    ],
    quiz: {
      type: '阅读理解',
      sub: '2 道题',
      intro: '读下面短文，回答后面的问题。',
      questions: [
        {
          tag: '细节题',
          stem: 'What did the new mayor change first?',
          options: ['The city budget', 'The order of the agenda', 'The meeting room', 'The voting system'],
          correct: 1,
          explanation: '原文明确说 changed the order of the agenda：居民先发言，官员后回应。'
        },
        {
          tag: '推断题',
          stem: 'What can be inferred about the residents?',
          options: [
            'They lost interest in the meetings.',
            'They became more prepared and constructive.',
            'They demanded a larger budget.',
            'They stopped attending altogether.'
          ],
          correct: 1,
          explanation: 'arrive early, carrying notes instead of complaints 说明他们更有准备、更具建设性。'
        }
      ]
    }
  }
]

export function sampleArticles(): Article[] {
  return RAW.map((item) => normalizeArticle(item)).filter((a): a is Article => !!a)
}
