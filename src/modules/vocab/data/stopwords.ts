/**
 * 超高频基础功能词与基础词停用表：默认不主动标注，避免整页荧光笔。
 * 仅在用户明确加入错词（lapses > 0）或收藏时破格高亮。
 * 只收录原型（屈折变形会先归并到原型再查表，如 studied → study 不在表内）。
 */
const WORD_LIST = [
  'a', 'about', 'above', 'across', 'after', 'again', 'against', 'all', 'almost',
  'alone', 'along', 'already', 'also', 'although', 'always', 'am', 'among', 'an',
  'and', 'another', 'any', 'anyone', 'anything', 'are', 'around', 'as', 'at',
  'back', 'be', 'because', 'become', 'been', 'before', 'behind', 'being', 'below',
  'between', 'beyond', 'both', 'but', 'by', 'can', 'cannot', 'could', 'did',
  'do', 'does', 'doing', 'done', 'down', 'during', 'each', 'either', 'else',
  'enough', 'even', 'ever', 'every', 'everyone', 'everything', 'everywhere', 'except', 'few', 'for',
  'former', 'from', 'further', 'get', 'go', 'had', 'has', 'have', 'having', 'he',
  'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'however',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just',
  'keep', 'last', 'least', 'less', 'let', 'like', 'likely', 'little', 'many', 'may',
  'me', 'meanwhile', 'might', 'mine', 'more', 'most', 'much', 'must',
  'my', 'myself', 'neither', 'never', 'next', 'no', 'nobody', 'none',
  'nor', 'not', 'nothing', 'now', 'nowhere', 'of', 'off', 'often', 'on', 'once',
  'one', 'only', 'onto', 'or', 'other', 'others', 'otherwise', 'our', 'ours', 'ourselves',
  'out', 'over', 'own', 'perhaps', 'please', 'put', 'quite', 'rather', 'same',
  'say', 'see', 'seem', 'several', 'shall', 'she', 'should', 'since', 'so', 'some',
  'someone', 'something', 'sometimes', 'still', 'such', 'take', 'than',
  'that', 'the', 'their', 'them', 'themselves', 'then', 'there',
  'therefore', 'these', 'they', 'this', 'those', 'though', 'through', 'throughout',
  'thus', 'to', 'together', 'too', 'toward', 'turn', 'two', 'under',
  'unless', 'until', 'up', 'upon', 'us', 'use', 'used', 'using', 'usually', 'very',
  'was', 'we', 'well', 'were', 'what', 'whatever', 'when', 'whence', 'whenever',
  'where', 'wherever', 'whether', 'which', 'while', 'who',
  'whom', 'whose', 'why', 'will', 'with', 'within', 'without', 'would', 'yet',
  'you', 'your', 'yours', 'yourself', 'yourselves',
  'make', 'give', 'find', 'know', 'think', 'come', 'want', 'look', 'feel', 'tell',
  'ask', 'try', 'call', 'show', 'help', 'work', 'time', 'year', 'day', 'people',
  'person', 'man', 'woman', 'child', 'thing', 'way', 'place', 'home', 'three', 'four',
  'five', 'six', 'seven', 'eight', 'nine', 'ten', 'hundred', 'thousand', 'today', 'tomorrow',
  'yesterday'
]

export const STOPWORDS: ReadonlySet<string> = new Set(WORD_LIST)
