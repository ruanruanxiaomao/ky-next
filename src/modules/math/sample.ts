import type { MathQuestion } from './model'
import { normalizeQuestion } from './model'

const RAW: unknown[] = [
  {
    id: 'sample-choice-1',
    subject: 'calc',
    papers: [1, 2, 3],
    chapter: '函数、极限与连续',
    topic: '两个重要极限',
    difficulty: 2,
    source: '示例题',
    type: 'choice',
    stem: '当 $x\\to 0$ 时，$\\dfrac{\\sin x}{x}$ 的极限为（　）',
    options: ['$0$', '$1$', '$+\\infty$', '不存在'],
    answer: 'B',
    explainSteps: [
      { h: '考点', md: '两个重要极限：$\\lim\\limits_{x\\to 0}\\dfrac{\\sin x}{x}=1$。' },
      { h: '解析', md: '由重要极限直接得到极限为 $1$；也可用等价无穷小 $\\sin x\\sim x\\ (x\\to 0)$。' },
      { h: '易错点', md: '别把 $\\dfrac{\\sin x}{x}$ 与 $\\dfrac{|\\sin x|}{x}$ 混为一谈，后者左右极限不相等。' }
    ],
    refCard: '两个重要极限'
  },
  {
    id: 'sample-blank-1',
    subject: 'linear',
    papers: [1, 2, 3],
    chapter: '行列式',
    topic: '行列式的性质',
    difficulty: 2,
    source: '示例题',
    type: 'blank',
    stem: '设 $A$ 为 3 阶方阵，$|A|=2$，则 $|2A|=$ ______。',
    answer: ['16'],
    explainSteps: [
      { h: '考点', md: '数乘行列式：$|kA|=k^{n}|A|$，其中 $n$ 为矩阵阶数。' },
      { h: '解析', md: '$|2A|=2^{3}|A|=8\\times 2=16$。' }
    ],
    refCard: '行列式的性质'
  },
  {
    id: 'sample-solve-1',
    subject: 'calc',
    papers: [1, 2, 3],
    chapter: '一元函数微分学',
    topic: '单调性与极值',
    difficulty: 3,
    source: '示例题',
    type: 'solve',
    stem: '求函数 $f(x)=x^{3}-3x^{2}+2$ 的单调区间与极值。',
    answer: [
      '递增区间 $(-\\infty,0)$、$(2,+\\infty)$；递减区间 $(0,2)$；极大值 $f(0)=2$，极小值 $f(2)=-2$。'
    ],
    explainSteps: [
      { h: '思路', md: '求导得 $f^{\\prime}(x)=3x^{2}-6x=3x(x-2)$，用导数的符号判断单调性。' },
      {
        h: '步骤',
        md: '令 $f^{\\prime}(x)=0$ 得 $x=0,2$；$x<0$ 时 $f^{\\prime}>0$，$0<x<2$ 时 $f^{\\prime}<0$，$x>2$ 时 $f^{\\prime}>0$。'
      },
      {
        h: '结论',
        md: '递增区间 $(-\\infty,0)$、$(2,+\\infty)$，递减区间 $(0,2)$；极大值 $f(0)=2$，极小值 $f(2)=-2$。'
      },
      { h: '易错点', md: '极值点要验证导数变号，不能只看 $f^{\\prime}(x)=0$。' }
    ],
    refCard: '单调性与极值'
  }
]

export function sampleQuestions(): MathQuestion[] {
  const out: MathQuestion[] = []
  for (const item of RAW) {
    const question = normalizeQuestion(item)
    if (question) out.push(question)
  }
  return out
}
