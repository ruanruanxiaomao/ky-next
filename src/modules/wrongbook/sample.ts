import type { WrongItem } from './model'
import { normalizeItem } from './model'

function build(now: number): unknown[] {
  return [
    {
      id: 'sample-wrong-math-1',
      sub: 'math',
      created: now,
      ts: now,
      mastered: false,
      tries: { n: 1, ok: 0 },
      src: {
        title: '函数、极限与连续',
        chapter: '函数、极限与连续',
        topic: '两个重要极限',
        tag: '高频易错'
      },
      snap: {
        stem: '求极限 lim(x→0) sin x / x，并说明为什么不能直接代入。',
        options: ['0', '1', '无穷大', '不存在'],
        answer: 'B',
        explain: '这是 0/0 型，不能直接代入；由两个重要极限可知 sin x / x 在 x→0 时趋于 1。',
        type: 'choice'
      },
      my: 'A',
      right: 'B',
      causes: ['概念不清'],
      stage: 0
    },
    {
      id: 'sample-wrong-en-1',
      sub: 'en',
      created: now,
      ts: now,
      mastered: false,
      tries: { n: 2, ok: 0 },
      src: {
        title: '2020 英语一 · Text 2',
        articleId: 'sample-en-2020-text2',
        index: 2,
        tag: '主旨题',
        gene: 'main-idea'
      },
      snap: {
        stem: "What is the author's main argument in the second paragraph?",
        options: [
          'Digital tools always improve reading efficiency.',
          'Slow reading is a sign of low intelligence.',
          'Reading speed should be balanced with comprehension.',
          'Printed books will soon replace digital devices.'
        ],
        answer: 'C',
        explain: '第二段先承认速度的价值，随后用转折句强调理解力，主旨落在速度与理解之间的平衡。',
        type: '主旨题'
      },
      my: 'B',
      right: 'C',
      causes: ['定位错'],
      stage: 0
    }
  ]
}

export function sampleWrongItems(): WrongItem[] {
  const now = Date.now()
  const out: WrongItem[] = []
  for (const entry of build(now)) {
    const item = normalizeItem(entry)
    if (item) out.push(item)
  }
  return out
}
