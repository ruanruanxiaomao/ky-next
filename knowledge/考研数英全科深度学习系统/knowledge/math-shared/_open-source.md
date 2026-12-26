---
id: kaoyan.math-shared._open-source
title: 开源资源库（2026-10 调研核实）
subject: math-shared
tags: [开源资源]
mode: retrieval
weight: 0.3
updated: 2026-10-24
---

# 开源资源库（2026-10 调研核实）

> 本文件汇总经核实的开源项目，作为本包各引擎的外部数据源参考。默认仅作索引；按需加载。

## 1. 真题题库类（problem-bank / 出题引擎补充）

| 资源 | 地址 | 内容 | 用途 | 许可/注意 |
|------|------|------|------|-----------|
| TsekaLuk/Kaoyan-Math1-Papers | https://github.com/TsekaLuk/Kaoyan-Math1-Papers | 数学一 1987-2025 共 40 套真题 **Markdown+LaTeX 公式+详细解析**（108★，CC BY-NC-SA 4.0） | 同源考点的跨卷种对照出题（数一难题下放数三改编）；LaTeX 题目格式模板 | 不得商用；1994 年缺失 |
| ricolxwz/Kaoyanshuxue | https://github.com/ricolxwz/Kaoyanshuxue | 考研数学高数+线代知识整理 LaTeX 源码（3000+ 行，含重点整理、习题整理） | solution-templates / thinking-toolbox 的表述规范参考 | 概率论部分为 Markdown 且摘自张宇教材，慎直接引用 |
| Fantasia1999/kaoyanzhenti | https://github.com/Fantasia1999/kaoyanzhenti | 公共课真题仓库（英语为主，含数学 PDF 目录），2026-06 更新 | 最新年份真题获取入口 | 转载注明出处 |

## 2. 组卷与错题管理工具类（智能出题/错题诊断能力对照）

| 资源 | 地址 | 内容 | 用途 |
|------|------|------|------|
| ruoshui03/kaoyan-PinPaper | https://github.com/ruoshui03/kaoyan-PinPaper | 覆盖数一/二/三的组卷+错题管理工具：真题结构卷、5-3-3 突击模考、难度梯度抽题、错题重练、顽固错题清单（2026-09 仍在维护） | 校准本 skill 的「全真卷结构」与「错题优先重练」策略；其「基础/综合/拓展」三级难度标签可并入出题参数 |

## 3. 易错题集类（distractor-analysis / common-errors 补充）

| 资源 | 地址 | 内容 | 用途 |
|------|------|------|------|
| GuangchenJ/PostgraduateMath | https://github.com/GuangchenJ/PostgraduateMath | 真实的考研数学错题整理仓库：zhenti（真题）、zonghecuoti（综合错题）、moni（模拟）、GongshiMoxie（公式默写），2025-11 更新 | 补充真实考生高频错误样本，用于 distractor 溯源与「错误类型诊断」校准 |

## 4. 年份缺口说明

- 数三暂无与 Math1-Papers 同等质量的 Markdown 全卷仓库；2017-2025 真题与解析可从博客园等站点逐年抓取（例：cnblogs.com/haohai9309 收录 2024 数三全卷 LaTeX 解析），或参考网盘合集目录（仅作索引，不承诺可下载）。
- 需要最新年份（2027）真题时，优先提示用户从笨鸟数学等持续更新站点核对版本，再录入 problem-bank；2027 仅以考后公开观察作训练导向，不把回忆版当官方真题。

## 加载规则

1. 常驻：不抓取外部数据，本文件仅作索引。
2. 用户要求「出数一风格的难题/跨卷种改编」→ 参照 Math1-Papers 对应章节真题做降维改编（保持数三重计算轻证明的命题特征）。
3. 用户要求「易错题/陷阱题专项」→ 优先扩充 distractor-analysis，参照 PostgraduateMath 的真实错题分布。
4. 用户要求「组卷/模考」→ 对齐 kaoyan-PinPaper 的难度三级标签（基础/综合/拓展）与错题重练机制。
