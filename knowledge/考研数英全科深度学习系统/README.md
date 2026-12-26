**考研数英全科深度学习系统 · Skill Pack v1.2**

本目录是 KY-Toolkit 安卓 App「考研引擎」的知识库源文件，也是可直接导入 App 的技能包。覆盖考研英语一、英语二（部分题型支持，以英语一为主）、考研数学一/二/三与英语听力生成（六级及以上难度，题型含六级三型与学术问答）：常驻层负责路由、铁律与输出契约，按需层（`knowledge/`）按查询检索注入具体方法论。

**v1.2 起本目录同时是一份 VC 通用技能**：根目录的 `SKILL.md` 以 `name: kaoyan-study-engine` 声明，可直接安装到 VC 的 `skills/kaoyan-study-engine/`。VC 侧不受 KY 技能包常驻层字数 / 1200 字切块约束；`SKILL.md` 只放决策规则，详细资料通过 `read_file` 按需读取同目录 `core/`、`knowledge/` 文件。`manifest.json`、`INDEX.md` 与字数是 KY 包的历史产物，VC 导入不需要它们参与。

## 目录树

```
考研数英全科深度学习系统/
├── core/                    常驻层，进 system prompt
│   ├── 00-route.md          科目识别、模式路由、参数默认值、引擎人格
│   ├── 10-rules.md          输出骨架、禁止项、长度与编号约束
│   └── 20-contract.md       question/explain/essayReview/plan/listening 契约与降级链
├── knowledge/               按需层，按 ## 切块后检索注入
│   ├── eng1/                英语一（18 篇）
│   ├── listening/           英语听力·六级+（12 篇）
│   ├── math-shared/         三卷通用（24 篇）
│   ├── math1/               数一专属（1 篇）
│   ├── math2/               数二专属（1 篇）
│   ├── math3/               数三专属（3 篇）
│   └── shared/              跨科产物、输出护栏与教练手册（3 篇）
├── persona/
│   ├── coach.md             常驻人格层（精简版，拼装后进 system prompt）
│   └── _src/                原始人格素材，仅编辑参考，不参与打包
├── schemas/                 六份输出契约：question / explain / essay-review / plan / listening / doc
├── tools/dev/
│   └── pack_skill.py        自包含打包与校验脚本（--manifest / --check）
├── manifest.json            生成物：文件清单 + sha1 + 字数 + 预算
├── INDEX.md                 生成物：全部篇目索引（人读 + AI 检索用）
└── README.md                本文件，不参与打包
```

## 常驻层

`core/` 三篇合计软警告线 **7,000 字**、硬上限 **8,500 字**，当前 **6,123 字**。改动前先想清楚是否值得占常驻预算；能放 `knowledge/` 的别放这里。

| 文件 | 职责 |
|---|---|
| `core/00-route.md` | 一句话判科目（英/数/听）与卷种、落到哪个模式、没说出口的参数取什么默认值 |
| `core/10-rules.md` | 出题/解析/批改/规划/听力各自必须有哪些段落、按什么顺序、哪些话不许说 |
| `core/20-contract.md` | 什么时候吐 JSON、首层字段叫什么、解析失败怎么退、查不到怎么声明 |

`persona/coach.md` 同为 `mode: constant`，打包时与 core 三篇一起进 system prompt。已精简为 891 字（建议 ≤2000 字），详细情绪应对表、心智模型与话术规范下沉到 `knowledge/shared/coach-playbooks.md` 按需读取；改动时一并核算上下文。

## 知识篇（一篇一句话）

**eng1（英语）**

| 文件 | 职责 |
|---|---|
| `exam-overview.md` | 英语一/二卷面结构、题型与分值底表 |
| `exam-analysis-framework.md` | 解析八段式、批改评分标准、推理题三层证据链 |
| `question-generation.md` | 各题型出题规范、选项与干扰项模板 |
| `reading-structure.md` | 阅读六大行文结构、60 秒识别法、写作结构迁移 |
| `sentence-dissection.md` | 长难句五步解剖法完整 7 部分规范 |
| `sentence-patterns.md` | 五大句式模板库，含实例与语法拆解 |
| `connector-library.md` | 10 类 250+ 连接词分级，与句式变换工具箱 |
| `lexicon-rare-meanings.md` | 大纲高频熟词僻义 300+ 条及真题溯源 |
| `topic-corpus.md` | 选题语料库：外刊题源、话题与素材 |
| `topic-taxonomy.md` | 命题话题分类体系与占比 |
| `quality-rubric.md` | 输出质量评估量表，自检与打分用 |
| `learning-science.md` | 学习科学五个补丁：背景补给、基因单、24h 卡、费曼反转、答题仪表盘 |
| `mastery-variants.md` | 错题三级变体与免疫接种判定 |
| `mode-doc-processing.md` | 文献深度加工：六步流水线与六板块输出 |
| `mode-essay-review.md` | 写作评估模式：三稿进化、逐句批注与扣分明细 |
| `mode-method-coach.md` | 方法教练模式：病灶诊断、训练计划与每周复盘 |
| `mode-article-gen.md` | 分级文章生成模式：难度参数、论证组织与生成后自检 |
| `_open-source.md` | 英语真题语料与题源索引，按需触发 |

**listening（英语听力·六级+，12 篇）**

| 文件 | 职责 |
|---|---|
| `_exam-structure.md` | 六级听力卷面结构、分值、语速基准、难度三档与场景配比 |
| `mode-listening-gen.md` | 听力生成模式：五步流程、单篇/整卷交付骨架与生成后自检 |
| `script-writing.md` | 音频稿写作规范：口语语法、讲座/对话结构模板、干扰信息埋设 |
| `task-types.md` | 题型库：长对话/篇章/讲座/学术问答的出题公式与题干措辞库 |
| `question-design-rules.md` | 命题分布约束：38 套真题量化结论（字母分布、三连禁、改写层级）与校验清单 |
| `academic-lecture.md` | 学术讲座与 Q&A：四类讲座骨架、hedging 语域、术语处理、问答互动 |
| `transcript-annotation.md` | 原文标注：答案句定位、信号词符号表、连读弱读标注法、时间轴 |
| `answer-analysis.md` | 听力解析六段式、错因五分型、复听计划与估分口径 |
| `training-method.md` | 精听五步、影子跟读、倍速阶梯、笔记符号与四周计划 |
| `audio-production.md` | 音轨结构与 TTS 生产：edge-tts 参数、语速校准、多说话人拼接、SRT |
| `worked-example.md` | 成品样例：一篇讲座从稿本、题目到答案表与配音命令的完整走位 |
| `_open-source.md` | 听力开源资源库：真题音轨、学术问答数据集、TTS 工具，按需触发 |

**math-shared（三卷通用）**

| 文件 | 职责 |
|---|---|
| `_exam-structure.md` | 数一/二/三卷面结构、分值、时间分配对照 |
| `implicit-conditions.md` | 题干隐含条件速查，审题第 0 步用 |
| `thinking-toolbox.md` | 工具库·方法库·思维库三层解题体系 |
| `solution-templates.md` | 核心题型解题模板（方法库） |
| `analysis-6step.md` | 六步解析框架：审题到教练建议的必写要素与常见漏项 |
| `mode-exam-generation.md` | 出题与组卷：参数控制、难度配比与考点覆盖矩阵 |
| `score-points.md` | 大题踩分点速查 |
| `common-errors.md` | 高频易错点分类与避坑清单 |
| `error-diagnosis.md` | 错题诊断：五类错误分型、归因话术与改进处方 |
| `kp-navigation.md` | 知识点导航：从错题反查考点与前置知识链 |
| `distractor-analysis.md` | 干扰项设计逻辑与选项结构预判 |
| `distractor-error-mapping.md` | 干扰项→易错点映射表 |
| `cross-chapter-mapping.md` | 全知识点交叉图谱：前驱、后驱、综合题缝合点 |
| `exam-strategy.md` | 临场止损决策表与捡分话术 |
| `exam-psychology.md` | 考场心理脱敏 + 四类验算工具箱 |
| `foundation-rescue.md` | 零基础急救与 8 小时恢复路径 |
| `score-efficiency.md` | 100/120/140 三档性价比与放弃清单 |
| `score-estimation.md` | 模拟估分：踩分点命中制算法与误差区间 |
| `trend-analysis.md` | 命题趋势：观察维度、分析框架与结论边界 |
| `_open-source.md` | 数学题库与组卷工具索引，按需触发 |

**math1 / math2 / math3（卷种专属大纲与题源）**

| 文件 | 职责 |
|---|---|
| `math1/_syllabus.md` | 数一大纲知识点逐条解析 |
| `math2/_syllabus.md` | 数二大纲知识点逐条解析 |
| `math3/_syllabus.md` | 数三大纲知识点逐条解析 |
| `math3/problem-bank.md` | 2017-2025 真题考点分布矩阵 |
| `math3/economics-applications.md` | 经济应用模型：弹性、边际、差分方程 |

**shared（跨科共用，3 篇）**

| 文件 | 职责 |
|---|---|
| `artifact-specs.md` | AI 生成产物的文件头、命名、各类型必填骨架、自检清单与 VC→KY→VC 引用链路 |
| `output-guardrails.md` | 事实边界、难度与干扰项门禁、延迟反馈、语言反味、十项输出自检与参考做法 |
| `coach-playbooks.md` | 教练话术与情绪应对手册：情绪触发器、三段弧形、五个心智模型、口头禅与每日一句 |

卷种差异（数二不考概率与傅里叶、数三假设检验仅考基本概念等）见 `core/00-route.md`，不在各篇里重复。

`persona/_src/` 是人格原始素材（传记、教学风格、语录、故事、示例对话、旧版存档），仅供编辑者查阅；打包时跳过。

## 输出契约（schemas）

六份 JSON Schema 是模型输出的唯一验收标准，App 侧按它校验，不合格就按 `core/20-contract.md` 的降级链重试或降级成纯文本。

| 契约 | 用途 | 硬性约束 |
|---|---|---|
| `schemas/question.json` | 出题 / 组卷结果 | 数学卷 22 题（10+6+6）、150 分；选择题必须四个选项；解答题必须给 1 个以上 `scorePoints` |
| `schemas/listening.json` | 听力出题结果 | 题号 1-25；item 必含 `evidence`（答案句逐字引用）与 `distractors`（3 项陷阱枚举）；整卷答案字母分布按 `question-design-rules.md` 校验 |
| `schemas/explain.json` | 六步解析 | `sixSteps` 六个键齐全（read/strategy/compute/defense/verify/coach）；`knowledge` 至少一条 |
| `schemas/essay-review.json` | 写作评改 | 五维（content/structure/language/logic/format）；`sentenceNotes` 逐句六标签 |
| `schemas/plan.json` | 复习规划 | 三轮（基础/强化/冲刺）；`daily.minutes` 必填 |
| `schemas/doc.json` | 文献加工版面 | `articles[].blocks[]`，块类型五枚举 |

## 怎么改内容

1. **front matter 固定七字段**：`id / title / subject / tags / mode / weight / updated`，不加别的键，日期写 `YYYY-MM-DD`。
2. **id 跟路径走**：`kaoyan.` + 路径去扩展名、`/` 换 `.`，`knowledge/` 前缀不计入，如 `knowledge/eng1/reading-structure.md` → `kaoyan.eng1.reading-structure`、`core/00-route.md` → `kaoyan.core.00-route`。改文件名必须同步改 id，导入时会校验，不一致会报错。
3. **subject 只能是** `eng1 / listening / math-shared / math1 / math2 / math3 / shared / persona / core`。
4. **mode**：`constant` 只给常驻层（`core/` 三篇与 `persona/coach.md`），其余一律 `retrieval`。
5. **weight** 取 0.3–1.0，越大检索排序越靠前；`_open-source` 这类兜底资料给 0.3。
6. **正文分级**：从 `##` 起步，不用一级标题（标题由 front matter 的 `title` 承担），不跳级。
7. **切块规则**：按 `##` 切主块（首个 `##` 前的引言自成一块）；超 1200 字的主块按 `###` 细分，仍超的按行贪心切分；单块硬上限 1200 字，`pack_skill.py --check` 会拒绝超限文件。
8. **tags** 直接参与检索命中，改内容顺手更新。
9. **新增篇目**：放到对应 subject 目录，id 跟着路径走，并在上表补一行职责说明；改完跑 `python -X utf8 tools/dev/pack_skill.py --manifest` 重算 `manifest.json` 与 `INDEX.md`，`--check` 只校验不写入。`tools/dev/pack_skill.py` 为自包含实现（仅用 Python 标准库），支持 `--manifest` 与 `--check`（校验 manifest 完整性、sha1/size/chars/chunks、core/persona 预算、front matter 与跨文件 Markdown 引用死链），不依赖已移除的 `壳层源码_v8`。
10. **编码**：UTF-8 无 BOM，LF 换行。

## 怎么导入 App

1. 设置中心 → 考研引擎 → 「导入技能包」，选 `.kypack` 或 `.kypack.json`。
2. 两种容器语义相同：`.kypack` 是标准 zip（mimetype `application/vnd.ky.skillpack+json`）；`.kypack.json` 把包内文件按 `path → 文本` 装进一个 JSON 对象，便于剪贴板和聊天软件传输。
3. 包根需有 `manifest.json`：`format` 必须是 `ky-skill-pack/1`，`id` 限 `[a-z0-9_-]{2,32}`，`version` 用 `YYYY.N` 或语义版本，`core` 列三篇常驻文件，`schemas` 指向六份契约，`files` 覆盖除自身外每个文件的 `sha1` 与 `size`。
4. 导入时逐条校验：容器格式 → `id` → `files` 的 sha1（缺一条即拒包并列出缺哪些）→ front matter（缺了只给 warning，按 `retrieval`/`weight 0.5` 处理，不拒包）。
5. 通过后写入 IndexedDB（库 `kySkillDB`，store `packs`）；内置包保留、用户包并存，同名 `id` 覆盖并留 `prev` 快照。
6. 导入后在面板「资料库」页可逐块改 `title / tags / weight / 正文`，改动存 `overrides`，不碰内置包，可一键「恢复原文」；「导出当前包」把内置包与 overrides 合成新的 `.kypack`。
7. 内置包随 APK 只读；存储配额不足时退 `localStorage`，再不足则只读内置包并提示「本次修改不会保存」。

运行时预算参考：`core` 三篇全文进 system prompt；`knowledge/` 按中文 2-gram、标题词与 tags 打分取块，`weight × 命中密度` 排序，单块硬上限 1200 字，技能语料在上下文装配里约占 34% 份额。
