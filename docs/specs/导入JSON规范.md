# KY 各模块导入 JSON 规范

本文件是 app v2 所有「导入」入口的权威格式说明，供人工导入、旧版数据迁移和 voice-chat 连接器生成数据时使用。

通用约定：

- 文件必须是 UTF-8 JSON；单文件可以包含多个条目。
- 解析器会忽略未知字段，缺失必填字段的条目会被跳过，不会整包失败。
- 所有模块都接受「裸数组」或「该模块的整包对象」；具体兼容包装见各节。
- 同一文件里重复的数据会按各模块的去重键合并，不会重复插入。
- 日期统一用 `YYYY-MM-DD`；时间戳用毫秒。
- 数学和文档中的公式用 `$...$`（行内）或 `$$...$$`（块级）书写。

| 模块 | 导入入口 | 接受的文件 |
|---|---|---|
| 阅读精读 | 文章库 → 导入 JSON | 文章数组 / 旧备份 |
| 词库记忆 | 词库页 → 导入旧版数据 | SRS 整包 / 旧备份 |
| 数学 | 工具与资料 → 导入旧版题库 | 题目数组 / 旧题库 |
| 作文 | 作文页 → 导入 | 范文数组 / 旧范文库 |
| 错题本 | 错题本页 → 导入 | 错题数组 / 旧错题本 |
| 课表 | 课表页 → 导入旧版课表 | 课程数组 / 旧课表 |
| 文档精读 | 选择文件 | 仅 PDF / EPUB，不接受 JSON |

---

## 1. 阅读文章

### 顶层包装（任选其一）

```json
[ { "headline": "…", "paragraphs": [ … ] } ]
```

```json
{ "articles": [ … ] }
```

```json
{ "gr_reader_articles_v1": [ … ] }
```

也接受单个文章对象（含 `headline` 或 `paragraphs` 时按一篇文章处理）。`gr_reader_articles_v1` 的值可以是数组，也可以是 JSON 字符串。

### 推荐字段

```json
{
  "id": "art-2026-exam-1",
  "headline": "A City That Learned to Listen",
  "headlineEm": "",
  "deck": "文章导语",
  "tagline": "外刊",
  "vol": "2026 英语一 Text 1",
  "date": "2026-12-01",
  "readMin": "8",
  "category": "exam",
  "footer": "来源：The Economist",
  "year": "2026",
  "paper": "英语一",
  "paragraphs": [
    [
      {
        "en": "The city began to listen.",
        "cn": "这座城市开始倾听。",
        "vocab": [
          { "w": "listen", "ipa": "/ˈlɪsən/", "pos": "v.", "cn": "倾听", "gk": true }
        ],
        "syntax": ["begin to do：开始做某事"]
      }
    ]
  ],
  "quiz": {
    "type": "阅读选择",
    "sub": "主旨题",
    "intro": "根据文章回答。",
    "questions": [
      {
        "tag": "主旨",
        "stem": "What is the text mainly about?",
        "options": ["A. …", "B. …", "C. …", "D. …"],
        "correct": 1,
        "explanation": "第二段给出主旨。"
      }
    ]
  },
  "addedAt": 1790000000000
}
```

### 简化写法（也支持）

- 段落用字符串：`"paragraphs": ["第一段文字", "第二段文字"]`，会按句号/问号/感叹号自动切句。
- 正文用整段字符串：`"body"` / `"content"` / `"text"`，按空行分段。
- 句子用字符串：`"sentences": ["Sentence one.", "Sentence two."]`。
- 句子对象字段别名：`en` / `text` / `s` / `sentence`；中文 `cn` / `trans` / `translation`。

### 必填与默认

- 必填：至少一个英文句子（`en` 非空）。
- 缺 `id` 时按「标题 + 首句」生成。
- 缺 `headline` 时取首句前 8 个词。
- `category` 只接受 `exam` / `intensive` / `extensive`，其他值按默认处理。
- 去重键：`标题 | 首句`。
- 单次最多保留 200 篇文章。

---

## 2. 词库 SRS

词库只导入学习记录，不导入单词表；单词表是内置的 5530 词。未知单词的 SRS 记录可以写入，但不会显示在列表里。

### 顶层包装（任选其一）

```json
{
  "kynext_vocab_srs_v1": { "abandon": { … } },
  "kynext_vocab_revlog_v1": { "2026-12-07": 12 },
  "kynext_vocab_fav_v1": { "abandon": 1 },
  "kynext_vocab_newlog_v1": { "2026-12-07": { "abandon": 1 } }
}
```

```json
{
  "gr_srs_v1": { … },
  "gr_revlog_v1": { … },
  "gr_fav_v1": { … },
  "gr_newlog_v1": { … }
}
```

```json
{ "srs": { … }, "revlog": { … }, "fav": { … }, "newlog": { … } }
```

也接受直接是 SRS 对象：

```json
{ "abandon": { "s": 1, "r": 2, "i": 4, "e": 2.5, "due": "2026-12-11", "lapses": 0, "last": "2026-12-07", "g": 2 } }
```

### SRS 记录字段

| 字段 | 类型 | 含义 |
|---|---|---|
| `s` | 0 / 1 / 2 | 0 未学，1 学习中，2 已掌握 |
| `r` | number | 连续答对次数 |
| `i` | number | 下次复习间隔（天） |
| `e` | number | 易度，通常 1.3–2.8 |
| `due` | string | 下次到期日 `YYYY-MM-DD` |
| `lapses` | number | 答错次数 |
| `last` | string \| null | 最近复习日 |
| `g` | number | 累计答对次数 |

### 其它记录

- `revlog`：`{ "YYYY-MM-DD": 当天复习次数 }`
- `fav`：`{ "word": 1 }`，值只要非空即视为收藏。
- `newlog`：`{ "YYYY-MM-DD": { "word": 1 } }`，记录当天新学单词。

### 合并规则

- 单词不存在则新增；已存在时取 `last` 更新的一条，同一天再比较 `s` / `r` / `lapses`。
- `revlog` 同日取较大值。
- `fav` 取并集。
- `newlog` 取并集。

---

## 3. 数学题库

### 顶层包装（任选其一）

```json
[ { "stem": "…", "options": [ … ] } ]
```

```json
{ "math": [ … ] }
```

```json
{ "questions": [ … ] }
```

```json
{ "kyMathBank_v1": [ … ] }
```

还接受 `题目` / `list` / `items` 数组，以及 `{ "data": { "questions": [ … ] } }`、`{ "result": … }` 这类嵌套；`kyMathBank_v1` 的值可以是 JSON 字符串。

### 推荐字段

```json
{
  "id": "m-calc-001",
  "subject": "calc",
  "papers": [1, 2, 3],
  "chapter": "函数、极限与连续",
  "topic": "两个重要极限",
  "difficulty": 2,
  "source": "VC·高数极限专项 12-29",
  "type": "choice",
  "stem": "当 $x\\to 0$ 时，$\\dfrac{\\sin x}{x}$ 的极限为（　）",
  "options": ["$0$", "$1$", "$+\\infty$", "不存在"],
  "answer": "B",
  "explainSteps": [
    { "h": "考点", "md": "两个重要极限：$\\lim\\limits_{x\\to 0}\\dfrac{\\sin x}{x}=1$。" },
    { "h": "思路", "md": "识别 $\\frac{\\sin x}{x}$ 的结构。" },
    { "h": "步骤", "md": "由重要极限或等价无穷小 $\\sin x\\sim x$ 得到结果为 $1$。" },
    { "h": "易错点", "md": "注意 $x\\to 0$ 与 $x\\to\\infty$ 的结论不同。" }
  ],
  "refCard": "两个重要极限"
}
```

### 字段说明

| 字段 | 取值 |
|---|---|
| `subject` | `calc` / `linear` / `prob`，也接受「高数 / 线代 / 概率」 |
| `papers` | `[1,2,3]`，对应数学一 / 二 / 三；缺省为全部 |
| `type` | `choice` / `blank` / `solve`，也接受「选择 / 填空 / 解答」 |
| `stem` | 必填，也接受 `title` / `question` |
| `source` | 套卷 / 来源批次名；同一次 VC 出题建议所有题使用完全一致的名称，KY 会聚合成独立套卷并直达第 1 题 |
| `options` | 字符串数组，或 `[{ "text": "…" }]`；会自动去掉开头的 A. / B、 等标号 |
| `answer` | 选择题必须写单个大写字母（如 `"B"`）；填空/解答可写字符串或字符串数组 |
| `explainSteps` | `[{ "h": "步骤名", "md": "说明" }]`；也接受字符串数组，推荐 3–4 步（考点 / 思路 / 步骤 / 易错点）供渐进提示 |
| `explanation` | 纯文本解析，作为没有步骤时的兜底 |
| `explain` | 兼容旧版：字符串，或 `{ strategy, steps, coach, text }` |
| `difficulty` | 1–5，缺省 3 |

### 必填与去重

- 必填：`stem`。
- 去重键：`id` 或归一化后的题干；同题重推更丰富的 `explainSteps` / `explanation` 会原地刷新解析（不覆盖作答与笔记）。
- 新题会排在题库最前面。

---

## 4. 作文范文

### 顶层包装（任选其一）

```json
[ { "title": "…", "model": { "paragraphs": [ … ] } } ]
```

```json
{ "essays": [ … ] }
```

```json
{ "kyEssayBank_v1": [ … ] }
```

也接受单篇范文对象，或把 JSON 包在说明文字里（会截取第一个 `{` / `[` 到最后一个 `}` / `]`）。

### 推荐字段

```json
{
  "id": "essay-2026-big-1",
  "title": "2026 英语一大作文",
  "type": "大作文",
  "year": "2026",
  "paper": "英语一",
  "directions": "Write an essay based on the picture below.",
  "directionsZh": "根据图片写一篇作文。",
  "outline": ["描述图片", "分析原因", "给出建议"],
  "score": "20/20",
  "comment": "结构完整，衔接自然。",
  "words": [
    { "w": "sustainability", "zh": "可持续性", "note": "名词" }
  ],
  "patterns": [
    { "en": "What deserves our attention is that…", "zh": "值得关注的是……", "note": "主语从句" }
  ],
  "model": {
    "title": "参考范文",
    "paragraphs": [
      [
        { "en": "The picture vividly depicts…", "zh": "图片生动地描绘了……", "note": "" }
      ]
    ]
  }
}
```

### 简化写法

- `model.paragraphs` 也可以写在根级 `paragraphs`。
- 句子可以是字符串；对象字段别名：`en` / `text` / `s` / `sentence` / `english`，中文 `zh` / `cn` / `t` / `translation`。
- `sentences` 数组、`model` 字符串、`text` 长字符串都会被自动切成句子。
- `words` / `patterns` 可以是字符串数组。
- `outline` 可以是字符串数组或 `[{ "md": "…" }]`。

### 必填与去重

- 必填：至少一个段落或句子。
- 缺 `id` 时按「标题 + 首句」生成。
- 缺 `title` 时依次使用中文题目、英文题目前 40 字。
- 去重键：`id` 或「标题 + 首句」。

导出格式为 `{ "v": 1, "essays": [ … ] }`。

---

## 5. 错题本

### 顶层包装（任选其一）

```json
[ { "sub": "math", "snap": { "stem": "…" } } ]
```

```json
{ "items": [ … ] }
```

```json
{ "items": { "w-xxx": { … } } }
```

```json
{ "kyWrongBook_v1": { … } }
```

也接受 `wrongbook` / `wrongBook` / `list` / `data` / `result` 包装，以及「id → 错题对象」的普通对象。

### 推荐字段

```json
{
  "id": "w-math-001",
  "sub": "math",
  "created": 1790000000000,
  "ts": 1790000000000,
  "mastered": false,
  "tries": { "n": 2, "ok": 1 },
  "src": {
    "title": "2025 数学一 第 3 题",
    "articleId": "",
    "index": 3,
    "topic": "极限",
    "chapter": "函数、极限与连续",
    "tag": "",
    "gene": "",
    "from": "题库",
    "photo": ""
  },
  "snap": {
    "stem": "当 $x\\to 0$ 时，$\\dfrac{\\sin x}{x}$ 的极限为（　）",
    "options": ["$0$", "$1$", "$+\\infty$", "不存在"],
    "answer": "B",
    "explain": "重要极限。",
    "type": "choice",
    "raw": ""
  },
  "my": "A",
  "right": "B",
  "causes": ["概念不清", "计算粗心"],
  "due": "2026-12-08",
  "stage": 1
}
```

### 字段说明

- `sub`：`math` 或 `en`；缺省按数学处理。
- `stage`：0–4，对应复习阶段 0/1/3/7/15 天。
- `due`：合法日期则原样使用，否则按 `stage` 现算。
- `causes`：会自动映射到内置错因清单；认不出的原样保留。
- `snap` 可以省略，此时直接从根级读取 `stem` / `options` / `answer` / `explain`。
- `snap.options` 可以是字符串数组或 `[{ "text": "…" }]`。

### 必填与去重

- 必填：`stem` 或 `id`。
- 缺 `id` 时按「科目 + 题干」生成。
- 去重键：`id`；重复时合并 `tries`、`causes`、`my` / `right`、`mastered`、`stage`。

导出格式为 `{ "v": 1, "items": { … } }`。

---

## 6. 课表

### 顶层包装（任选其一）

```json
[ { "name": "高等数学", "weekday": 1, "periods": [1, 2] } ]
```

```json
{
  "semester": "2026-2027学年第1学期",
  "week1Monday": "2026-09-07",
  "weekOffset": 0,
  "periods": [ { "n": 1, "start": "08:00", "end": "08:45" } ],
  "courses": [ … ],
  "practice": []
}
```

```json
{ "kySched_v1": { "courses": [ … ] } }
```

也接受 `{ "data": { "courses": [ … ] } }`，以及 JSON 字符串。

### 课程字段

```json
{
  "id": "c01",
  "name": "国际物流学",
  "weekday": 1,
  "periods": [3, 4],
  "weeks": [[1, 11], [16, 16]],
  "room": "知行楼0317",
  "teacher": "汪岚",
  "type": "讲课"
}
```

| 字段 | 说明 |
|---|---|
| `name` | 必填；也接受 `course` / `title` |
| `weekday` | 1–7；也接受「周一 / 星期一 / Mon」；0 视为周日 |
| `periods` | 节次；支持 `[1,2]`、`[[1,2]]`、`"第1-2节"`、`"08:00-09:40"` |
| `weeks` | 周次；支持 `[[1,16]]`、`[[1,16,2]]`、`"1-16,18"`；缺省 1–16 周 |
| `room` | 教室；也接受 `location` / `place` |
| `teacher` | 教师；也接受 `instructor` |
| `type` | 讲课 / 实验 / 实践 / 上机 / 讨论；也接受 `kind` |

### 作息与学期

- `periods`：`[{ "n": 1, "start": "08:00", "end": "08:45" }]`；不传则用内置 11 节作息。
- `week1Monday`：第 1 周周一日期，必须是 `YYYY-MM-DD`。
- `weekOffset`：周次偏移，数字。
- `semester`：学期名称。

### 去重与合并

- 去重键：`id`，或「课程名 + 星期 + 节次」。
- 导入时如果整包含 `periods` / `week1Monday` / `semester`，会一并覆盖；只导入课程数组时保留现有作息。

导出格式就是完整课表对象（含 `courses` / `practice` / `periods` / `week1Monday` / `semester`）。

---

## 7. 文档精读

不支持 JSON 导入。入口只接受：

- `.pdf`（application/pdf）
- `.epub`（application/epub+zip）

解析后按页/章分视图，逐句点击；翻译与精析通过 voice-chat 连接器完成，不上传原文到第三方。

---

## 8. 给 voice-chat 连接器的建议包

如果连接器要一次生成多模块数据，建议每条记录独立成包，不要把不同模块混在一个顶层数组里：

```json
{
  "spec": "ky-next/import/v1",
  "module": "math",
  "generatedAt": "2026-12-07T12:00:00Z",
  "items": [ { "stem": "…", "options": [ … ], "answer": "B" } ]
}
```

`module` 取值：`reader` / `vocab` / `math` / `essay` / `wrongbook` / `schedule`。`items` 的内容严格遵守上文对应模块的推荐字段；连接器落盘时按模块拆成单独文件，避免一个文件混多种结构。

词库 SRS 建议单独使用 `module: "vocab"` 并直接给 `srs` / `revlog` / `fav` / `newlog` 四个键，不要塞进 `items` 数组。
