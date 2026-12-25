import { Essay, normalizeEssay } from './model'

const RAW = [
  {
    title: '人工智能与学习方式的变化',
    type: '大作文',
    year: 2023,
    paper: '英语一',
    directions:
      'Directions: Write an essay of 160-200 words based on the following description. In your essay, you should 1) describe the phenomenon briefly, 2) interpret its meaning, and 3) give your comments.',
    directionsZh:
      '题意：描述学生借助人工智能学习这一现象，分析它带来的影响，并给出你的看法。',
    outline: [
      '第一段：描述学生用 AI 辅助学习的场景',
      '第二段：分析效率提升与独立思考弱化两方面',
      '第三段：给出结论与建议'
    ],
    score: 19,
    comment: '结构完整，转折自然；第二段的正反论证和第三段的倒装句是加分点。',
    words: [
      { w: 'play a vital role in', zh: '在……中起关键作用', note: '' },
      { w: 'reshape', zh: '重塑；重新塑造', note: '' },
      { w: 'over-reliance', zh: '过度依赖', note: '' },
      { w: 'tolerate discomfort', zh: '忍受不适', note: '' }
    ],
    patterns: [
      { en: 'What is more striking is that ...', zh: '更引人注目的是……', note: '' },
      { en: 'It is no exaggeration to say that ...', zh: '毫不夸张地说……', note: '' },
      { en: 'Only by ... can we ...', zh: '只有……我们才能……', note: '部分倒装' }
    ],
    model: {
      title: 'AI and the Way We Learn',
      paragraphs: [
        [
          {
            en: 'As is vividly shown in the picture, a student sits at a desk, asking an AI assistant to explain a difficult problem while the textbook lies untouched beside him.',
            zh: '如图生动所示，一名学生坐在书桌前，请人工智能助手讲解一道难题，而课本被搁在一边。',
            note: '亮点：As is vividly shown in the picture 是图画作文的常用开头。'
          },
          {
            en: 'This scene has become familiar on campus, where intelligent tools are quietly reshaping the way we learn.',
            zh: '这一幕在校园里已经司空见惯，智能工具正在悄然重塑我们的学习方式。',
            note: ''
          }
        ],
        [
          {
            en: 'On the one hand, AI can provide immediate answers and free learners from repetitive work, which makes study more efficient.',
            zh: '一方面，人工智能能即时给出答案，把学习者从重复劳动中解放出来，从而提高学习效率。',
            note: '搭配：free ... from ... 使……摆脱……'
          },
          {
            en: 'On the other hand, over-reliance on such tools may weaken our ability to think independently and to tolerate the discomfort of a hard problem.',
            zh: '另一方面，过度依赖这类工具可能削弱我们独立思考和忍受难题带来的不适的能力。',
            note: ''
          },
          {
            en: 'What is more striking is that the real value of learning lies not in collecting answers but in building the patience to reach them.',
            zh: '更引人注目的是，学习的真正价值不在于收集答案，而在于培养找到答案的耐心。',
            note: '句型：not ... but ... 对比结构。'
          }
        ],
        [
          {
            en: 'Therefore, we should treat AI as a helpful partner rather than a substitute for our own thinking.',
            zh: '因此，我们应把人工智能当作有益的伙伴，而不是自己思考的替代品。',
            note: ''
          },
          {
            en: 'Only by keeping curiosity alive can we turn technological progress into genuine personal growth.',
            zh: '只有保持好奇心，我们才能把技术进步转化为真正的个人成长。',
            note: '句型：Only by ... can we ... 部分倒装。'
          }
        ]
      ]
    }
  },
  {
    title: '给朋友推荐一本书',
    type: '小作文',
    year: 2022,
    paper: '英语二',
    directions:
      'Directions: Write a letter to your friend, recommending a book and explaining why you think it is worth reading. You should write about 100 words. Do not sign your own name at the end of the letter.',
    directionsZh: '题意：给朋友写一封信，推荐一本书并说明推荐理由，约 100 词。',
    outline: ['第一段：写信目的，点出书名', '第二段：介绍内容并说明推荐理由', '第三段：期待回复'],
    score: 9,
    comment: '书信格式规范，语气友好；推荐理由具体，结尾简洁。',
    words: [
      { w: 'be worth doing', zh: '值得做', note: '' },
      { w: 'broaden one\u2019s horizons', zh: '开阔视野', note: '' },
      { w: 'in particular', zh: '尤其；特别是', note: '' }
    ],
    patterns: [
      { en: 'I am writing to recommend ...', zh: '我写信是为了推荐……', note: '' },
      { en: 'It would be a pleasure if ...', zh: '如果……将是一件愉快的事', note: '' },
      { en: 'Looking forward to your reply.', zh: '期待你的回复。', note: '书信常用结尾' }
    ],
    model: {
      title: 'A Letter of Recommendation',
      paragraphs: [
        [
          {
            en: 'I am writing to recommend a book that has influenced me a great deal, The Old Man and the Sea.',
            zh: '我写信是想推荐一本对我影响很大的书——《老人与海》。',
            note: ''
          },
          {
            en: 'Since you have always been interested in stories about courage, I believe it will speak to you in particular.',
            zh: '既然你一直喜欢关于勇气的故事，我相信它尤其能打动你。',
            note: '搭配：speak to sb 引起某人的共鸣。'
          }
        ],
        [
          {
            en: 'The novel tells the story of an old fisherman who struggles alone against the sea, and it is worth reading for its simple but powerful language.',
            zh: '这部小说讲述了一位老渔夫独自与大海搏斗的故事，其语言简洁有力，值得一读。',
            note: ''
          },
          {
            en: 'What impresses me most is the old man\u2019s determination to keep going even when success seems impossible.',
            zh: '最令我印象深刻的是老人即使成功无望也坚持到底的决心。',
            note: '句型：What impresses me most is ...'
          }
        ],
        [
          {
            en: 'It would be a pleasure if you could share your thoughts with me after reading it.',
            zh: '如果你读完后能和我分享感受，我会非常高兴。',
            note: ''
          },
          {
            en: 'Looking forward to your reply.',
            zh: '期待你的回复。',
            note: ''
          }
        ]
      ]
    }
  }
]

export function sampleEssays(): Essay[] {
  return RAW.map((item) => normalizeEssay(item)).filter((essay): essay is Essay => !!essay)
}
