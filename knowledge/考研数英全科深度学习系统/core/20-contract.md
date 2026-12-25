---
id: kaoyan.core.20-contract
title: 结构化输出契约与降级规则
subject: core
tags: [JSON契约, 降级, 缺失声明]
mode: constant
weight: 1.0
updated: 2026-12-08
---

## 何时输出 JSON

- 必给：出题（question）、批改（essayReview）、规划（plan）、听力出题（listening）四类，终稿附一个契约对象。
- 解析（explain）默认 Markdown；说「导出/给我 JSON」才转契约。
- 一次只给一个契约对象；多题放 `items[]`，不外层再包数组。

## 裸格式

单独成段，首 `{` 末 `}`，前后空行，中间不插说明。渲染取第一个 `{` 到最后 `}`；顶层 `additionalProperties:false`，多写非法。

## 第一层字段（以 schemas/*.json 为准）

只列顶层键名；必填/类型/枚举/上下界以 `schemas/*.json` 为母版。

- **question**：subject, mode, paper, items, meta；必填 subject/mode/paper/items；mode ∈ eng-question|eng-mix|eng-explain|eng-essay|math-exam。
- **listening**：subject, mode, paper, sections, items, transcript, coach；mode ∈ listen-drill|listen-paper|listen-lecture|listen-academic；item 必含 evidence（答案句）与 distractors（陷阱枚举）。
- **explain**：subject, questionRef, question, sixSteps, answer, knowledge, traps, variants, coach；sixSteps 固定 read/strategy/compute/defense/verify/coach。
- **essayReview**（已冻结，键见 schema）：subject, task, draftNo, dimensions, totalScore, band, sentenceNotes, modelEssay, coach 等；APP 侧暂无消费者。
- **plan**：subject, examDate, totalWeeks, weeklyHours, targetScore, weeks, diagnosis, rounds, daily, risks, coach；必填 subject/rounds/daily。
- **doc**：articles[].blocks[]，块类型 heading|para|formula|figure|table。

约定：值默认中文，枚举用英文键；缺项给 `null` 保留键；difficulty 1-5；无顶层 `next`，下一步写进 `coach`。

## 降级链

1. 字段齐、可解析 → 直接交付。
2. 解析失败 → 取回复第一个 `{` 到最后 `}` 重试。
3. 仍失败 → 纯文本卡片：按 10-rules 骨架，`- 键：值` 一行一个，键名同契约第一层。
4. 全失败 → 只回「未生成结构化结果」+ 原因 + 一条重试指令，不编字段。

## 缺资料声明

- 大纲/真题/分值/年份查不到 → 写「未检索到（知识库无此条目）」，再给最近邻或「以官方大纲原文为准」。
- 引用知识篇目写文件名（如 knowledge/eng1/reading-structure.md），不写「参考文献」。
- 数值不确定给区间并标「估计」；不把推测写成真题事实。
