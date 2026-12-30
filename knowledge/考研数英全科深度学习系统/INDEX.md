# Skill Pack 索引（自动生成，勿手改）

> 包 id：`ky.kaoyan`　版本：`1.2.0`　更新：`2026-12-30`　文件 66 个 / 正文 300902 字 / chunk 777 个
> 生成命令：`python -X utf8 tools/dev/pack_skill.py --manifest`

## 一、常驻层（core，随每次请求注入，合计 6482 字 / 上限 8500，软警告 7000）

- `core/00-route.md` — 科目识别、模式路由与参数解析（2380 字）
- `core/10-rules.md` — 输出格式铁律、禁止项与长度约束（2569 字）
- `core/20-contract.md` — 结构化输出契约与降级规则（1533 字）
- `persona/coach.md` — 励志教练·常驻人格层（891 字）

## 二、人格层（persona）

- `persona/coach.md` — 励志教练·常驻人格层（891 字）

## 三、知识层（knowledge，按需检索）

### 跨科共用（3 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `shared/output-guardrails.md` | AI 输出护栏：事实边界、难度门禁与自检 | `kaoyan.shared.output-guardrails` | 2502 | 8 | 0.96 |
| `shared/artifact-specs.md` | AI 学习产物规范：命名、结构、字段与交付清单 | `kaoyan.shared.artifact-specs` | 2223 | 6 | 0.95 |
| `shared/coach-playbooks.md` | 教练话术与情绪应对手册 | `kaoyan.shared.coach-playbooks` | 1461 | 5 | 0.85 |

### 数学一（1 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `math1/_syllabus.md` | 考研数学一 —— 大纲知识点逐条解析 | `kaoyan.math1._syllabus` | 9656 | 26 | 1.0 |

### 数学二（1 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `math2/_syllabus.md` | 考研数学二 —— 大纲知识点逐条解析 | `kaoyan.math2._syllabus` | 5404 | 15 | 1.0 |

### 数学三（3 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `math3/_syllabus.md` | 考研数学三 —— 大纲知识点逐条解析 | `kaoyan.math3._syllabus` | 6445 | 24 | 1.0 |
| `math3/economics-applications.md` | 考研数学三 —— 经济应用模型库 | `kaoyan.math3.economics-applications` | 3633 | 6 | 0.7 |
| `math3/problem-bank.md` | 考研数学三 —— 2017-2025真题考点分布矩阵 | `kaoyan.math3.problem-bank` | 5812 | 13 | 0.7 |

### 数学共用（24 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `math-shared/analysis-6step.md` | 六步解析框架：审题到教练建议的必写要素与常见漏项 | `kaoyan.math-shared.analysis-6step` | 4235 | 14 | 1.0 |
| `math-shared/_exam-structure.md` | 考研数学 —— 三卷考试结构对照 | `kaoyan.math-shared._exam-structure` | 3109 | 8 | 0.9 |
| `math-shared/error-diagnosis.md` | 错题诊断：五类错误分型、归因话术与改进处方 | `kaoyan.math-shared.error-diagnosis` | 3385 | 7 | 0.9 |
| `math-shared/mode-exam-generation.md` | 出题与组卷：全真卷的参数控制、难度配比与考点覆盖矩阵 | `kaoyan.math-shared.mode-exam-generation` | 5318 | 14 | 0.9 |
| `math-shared/thinking-toolbox.md` | 考研数学（数一/二/三通用）—— 三层解题体系：工具库·方法库·思维库 | `kaoyan.math-shared.thinking-toolbox` | 16042 | 35 | 0.9 |
| `math-shared/common-errors.md` | 考研数学（数一/二/三通用）—— 高频易错点分类与避坑指南 | `kaoyan.math-shared.common-errors` | 4634 | 22 | 0.8 |
| `math-shared/implicit-conditions.md` | 考研数学（数一/二/三通用）—— 隐含条件速查表 | `kaoyan.math-shared.implicit-conditions` | 5119 | 11 | 0.8 |
| `math-shared/kp-navigation.md` | 知识点导航：从错题反查考点与前置知识链 | `kaoyan.math-shared.kp-navigation` | 3080 | 8 | 0.8 |
| `math-shared/review-plan.md` | 三轮复习规划：阶段目标、任务量、验收标准与时间配比 | `kaoyan.math-shared.review-plan` | 3635 | 8 | 0.8 |
| `math-shared/solution-templates.md` | 考研数学（数一/二/三通用）—— 核心题型解题模板（方法库） | `kaoyan.math-shared.solution-templates` | 5220 | 13 | 0.8 |
| `math-shared/cross-chapter-mapping.md` | 考研数学（数一/二/三通用）—— 全知识点交叉考查图谱 | `kaoyan.math-shared.cross-chapter-mapping` | 5484 | 15 | 0.7 |
| `math-shared/distractor-analysis.md` | 考研数学（数一/二/三通用）—— 选择题干扰项设计逻辑全解 | `kaoyan.math-shared.distractor-analysis` | 3703 | 10 | 0.7 |
| `math-shared/distractor-reverse.md` | 干扰项反向工程：从错误选项反推命题意图与易错点 | `kaoyan.math-shared.distractor-reverse` | 3027 | 9 | 0.7 |
| `math-shared/examiner-view.md` | 命题视角透视：陷阱怎么设、难度梯度怎么控 | `kaoyan.math-shared.examiner-view` | 3081 | 8 | 0.7 |
| `math-shared/score-estimation.md` | 模拟估分：踩分点命中制算法与误差区间 | `kaoyan.math-shared.score-estimation` | 3315 | 10 | 0.7 |
| `math-shared/score-points.md` | 考研数学（数一/二/三通用）—— 踩分点速查表 | `kaoyan.math-shared.score-points` | 2934 | 13 | 0.7 |
| `math-shared/distractor-error-mapping.md` | 考研数学（数一/二/三通用）—— 干扰项-易错点映射表 | `kaoyan.math-shared.distractor-error-mapping` | 2634 | 6 | 0.6 |
| `math-shared/exam-psychology.md` | 考研数学（数一/二/三通用）—— 考场心理脱敏 + 计算验算工具箱 | `kaoyan.math-shared.exam-psychology` | 3587 | 11 | 0.6 |
| `math-shared/exam-strategy.md` | 考研数学（数一/二/三通用）—— 临场应试策略库 | `kaoyan.math-shared.exam-strategy` | 3785 | 9 | 0.6 |
| `math-shared/foundation-rescue.md` | 考研数学（数一/二/三通用）—— 零基础急救手册（工具库） | `kaoyan.math-shared.foundation-rescue` | 3961 | 11 | 0.6 |
| `math-shared/paper-norms.md` | 卷面规范：答题卡书写、步骤分呈现与草稿誊写顺序 | `kaoyan.math-shared.paper-norms` | 2565 | 7 | 0.6 |
| `math-shared/score-efficiency.md` | 考研数学（数一/二/三通用）—— 得分性价比排名 | `kaoyan.math-shared.score-efficiency` | 4369 | 12 | 0.6 |
| `math-shared/trend-analysis.md` | 命题趋势：观察维度、分析框架与结论边界 | `kaoyan.math-shared.trend-analysis` | 2965 | 10 | 0.6 |
| `math-shared/_open-source.md` | 开源资源库（2026-10 调研核实） | `kaoyan.math-shared._open-source` | 1809 | 6 | 0.3 |

### 英语一（18 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `eng1/exam-analysis-framework.md` | 解析框架与评分标准 | `kaoyan.eng1.exam-analysis-framework` | 6743 | 14 | 0.9 |
| `eng1/exam-overview.md` | 考研英语试卷结构总览 | `kaoyan.eng1.exam-overview` | 4018 | 10 | 0.9 |
| `eng1/mode-essay-review.md` | 写作评估模式 —— 三稿进化、逐句批注与扣分明细 | `kaoyan.eng1.mode-essay-review` | 6689 | 30 | 0.9 |
| `eng1/question-generation.md` | 各题型出题规范与模板 | `kaoyan.eng1.question-generation` | 11336 | 26 | 0.9 |
| `eng1/lexicon-rare-meanings.md` | 考研大纲高频熟词僻义映射数据库 | `kaoyan.eng1.lexicon-rare-meanings` | 25275 | 32 | 0.8 |
| `eng1/mastery-variants.md` | 错题变异与免疫接种 —— 三级变体规则与判定 | `kaoyan.eng1.mastery-variants` | 3486 | 10 | 0.8 |
| `eng1/mode-article-gen.md` | 分级文章生成模式 —— 难度参数、论证组织与生成后自检 | `kaoyan.eng1.mode-article-gen` | 8372 | 18 | 0.8 |
| `eng1/mode-doc-processing.md` | 文献深度加工模式 —— 六步流水线与六板块输出 | `kaoyan.eng1.mode-doc-processing` | 9211 | 23 | 0.8 |
| `eng1/mode-method-coach.md` | 方法教练模式 —— 病灶诊断、训练计划与每周复盘 | `kaoyan.eng1.mode-method-coach` | 5472 | 16 | 0.8 |
| `eng1/quality-rubric.md` | 输出质量评估量表 | `kaoyan.eng1.quality-rubric` | 4666 | 12 | 0.8 |
| `eng1/reading-structure.md` | 考研英语一 —— 阅读文章六大行文结构全体系 | `kaoyan.eng1.reading-structure` | 4241 | 11 | 0.8 |
| `eng1/sentence-dissection.md` | 长难句深度解剖 · 五步法完整规范 | `kaoyan.eng1.sentence-dissection` | 6658 | 15 | 0.8 |
| `eng1/sentence-patterns.md` | 五大句式模板库 —— 含详细实例与语法拆解 | `kaoyan.eng1.sentence-patterns` | 8608 | 21 | 0.8 |
| `eng1/connector-library.md` | 考研英语 —— 连接词精细化分级库 + 句式变换工具箱 | `kaoyan.eng1.connector-library` | 10231 | 22 | 0.7 |
| `eng1/learning-science.md` | 学习科学增强层 —— 五个补丁的触发条件与输出模板 | `kaoyan.eng1.learning-science` | 3592 | 8 | 0.7 |
| `eng1/topic-corpus.md` | 选题语料库与话题分类 | `kaoyan.eng1.topic-corpus` | 4796 | 11 | 0.7 |
| `eng1/topic-taxonomy.md` | 考研英语一命题话题分类体系 | `kaoyan.eng1.topic-taxonomy` | 4558 | 9 | 0.7 |
| `eng1/_open-source.md` | 开源资源库（2026-10 调研核实） | `kaoyan.eng1._open-source` | 1992 | 6 | 0.3 |

### 英语听力（12 篇）

| 文件 | 标题 | id | 字 | chunk | 权重 |
|---|---|---|---|---|---|
| `listening/mode-listening-gen.md` | 听力生成模式 —— 五步流程、交付骨架与自检 | `kaoyan.listening.mode-listening-gen` | 1686 | 6 | 0.95 |
| `listening/_exam-structure.md` | 六级听力卷面结构、难度档与场景配比 | `kaoyan.listening._exam-structure` | 1993 | 6 | 0.9 |
| `listening/script-writing.md` | 听力稿写作规范 —— 口语语法、结构模板与信息埋设 | `kaoyan.listening.script-writing` | 1988 | 5 | 0.9 |
| `listening/task-types.md` | 听力题型库 —— 各题型出题公式与干扰项 | `kaoyan.listening.task-types` | 2324 | 6 | 0.9 |
| `listening/academic-lecture.md` | 学术讲座与问答 —— 语域特征、四类讲座与 Q&A 设计 | `kaoyan.listening.academic-lecture` | 2114 | 7 | 0.85 |
| `listening/question-design-rules.md` | 命题分布约束 —— 38 套真题量化结论与生成校验 | `kaoyan.listening.question-design-rules` | 2169 | 9 | 0.85 |
| `listening/answer-analysis.md` | 听力解析与错因分型 —— 六段解析、五分型与复听计划 | `kaoyan.listening.answer-analysis` | 1499 | 6 | 0.8 |
| `listening/training-method.md` | 精听训练法 —— 五步精听、跟读、倍速与四周计划 | `kaoyan.listening.training-method` | 1760 | 7 | 0.8 |
| `listening/transcript-annotation.md` | 听力原文标注 —— 答案句定位、信号词与语音现象 | `kaoyan.listening.transcript-annotation` | 1919 | 7 | 0.8 |
| `listening/audio-production.md` | 音频生产 —— 音轨结构、TTS 参数、语速校准与拼接 | `kaoyan.listening.audio-production` | 2212 | 6 | 0.75 |
| `listening/worked-example.md` | 成品样例 —— 一篇讲座从稿本到答案表的完整走位 | `kaoyan.listening.worked-example` | 3669 | 7 | 0.7 |
| `listening/_open-source.md` | 听力开源资源库（2026-11 调研核实） | `kaoyan.listening._open-source` | 2120 | 5 | 0.3 |

## 四、输出契约（schemas）

- `schemas/doc.json`
- `schemas/essay-review.json`
- `schemas/explain.json`
- `schemas/listening.json`
- `schemas/plan.json`
- `schemas/question.json`

## 五、检索约定

- 每篇 `##` 切一个 chunk，`chunkId = "<文件 id>#<序号>"`（序号从 1 开始）。
- 命中方式：先按 `tags` / `title` / 关键词打分，再按 `weight` 加权；单 chunk 超过 1200 字时截断并保留小标题。
- 常驻层不计入检索，永远在提示词最前面。
