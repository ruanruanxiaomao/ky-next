---
id: kaoyan.eng1._open-source
title: 开源资源库（2026-10 调研核实）
subject: eng1
tags: [开源资源]
mode: retrieval
weight: 0.3
updated: 2026-10-24
---

# 开源资源库（2026-10 调研核实）

> 本文件汇总经核实的开源项目，作为本包各引擎的外部数据源参考。加载策略沿用 L1-L4 分层：默认给链接+用途，仅当用户明确要求扩展某能力时才深入抓取。

## 1. 真题语料类（出题引擎 / 话题分类库补充）

| 资源 | 地址 | 内容 | 用途 | 许可/注意 |
|------|------|------|------|-----------|
| Fantasia1999/kaoyanzhenti | https://github.com/Fantasia1999/kaoyanzhenti | 英语一 1998-2026、英语二 2010-2026 考场版真题 PDF，无水印，2026-06 仍在更新（311★） | 出题引擎校准最新命题风格；话题分类库补充 2024-2026 新话题 | 转载请注明出处；2023-2026 PDF 源自 zhenti.burningvocabulary.com |
| m2kar/KaoYan-English | https://github.com/m2kar/KaoYan-English | 英语一 1980-2020 真题 PDF+Word+手译版+解析 | 长难句五步解剖法的真题例句溯源；翻译采分点对照 | 仅供学习交流 |

## 2. 词汇类（L1 熟词僻义层补充）

| 资源 | 地址 | 内容 | 用途 |
|------|------|------|------|
| exam-data/NETEMVocabulary（已在 L3） | https://github.com/exam-data/NETEMVocabulary | 5530 大纲词按真题词频排序，v7.1（2026-06 更新，新增 category 分类字段）；2027 官方大纲词汇表口径为约 5,500 词（实数 5,529 词） | 词频分析；前 2444 词为真正高频 |
| YSMull/words-statistics | https://github.com/YSMull/words-statistics | 历年真题词汇统计分析：每年新出现词、从未出现的词、每年必现词 | 出题时规避超纲词；分级文章生成的词汇难度控制 |

## 3. 阅读题源（分级文章生成引擎）

真题文章 80% 以上来自英美主流外刊，近七年题源统计：卫报×12、基督教科学箴言报×9、大西洋月刊×9、经济学人×5。趋势：2015 年后选材收紧至考前 1-2 年刊物，文本更学术化。

| 资源 | 地址 | 用途 |
|------|------|------|
| WhereAreMySOCKS/CrawlRead | https://github.com/WhereAreMySOCKS/CrawlRead | 自动抓取《基督教科学箴言报》（近年高频题源），AI 解析长难句+出题，可作分级文章生成的语料管道 |
| 题源清单（内化知识） | The Economist / The Guardian / The Atlantic / CSM / Scientific American / Nature | 分级文章生成时优先模拟以上刊物的议题与文风：社科 4 : 自然 3 : 人文 3 |

## 4. 写作类（三稿进化对照表 / 扣分明细表补充）

| 资源 | 地址 | 内容 | 用途 |
|------|------|------|------|
| TenminalKono/-National-Graduate-Entrance-Exam-writing-task-LLM-prompt- | https://github.com/TenminalKono/-National-Graduate-Entrance-Exam-writing-task-LLM-prompt- | 考研英语大小作文 LLM 批改 prompt + 历年真题范文模板库（V2.0，2025-03，MIT） | 作文批改的评分维度校准；词伙/素材句库补充 |

## 加载规则

1. 常驻：不抓取任何外部数据，本文件仅作索引。
2. 用户要求「近年真题/2026-2027 风格」→ 抓取 kaoyanzhenti 对应年份；2027 考后回忆题材见 `exam-overview.md` 与 `topic-taxonomy.md`。
3. 用户要求「分级文章」→ 按 CSM/Economist 题源风格生成，词汇难度参照 words-statistics 的年度新词边界。
4. 用户要求「作文素材扩展」→ 参考写作模板库的话题分类（大作文按社会热点/品质哲理/科技文化三分）。
