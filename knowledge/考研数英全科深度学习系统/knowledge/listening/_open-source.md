---
id: kaoyan.listening._open-source
title: 听力开源资源库（2026-11 调研核实）
subject: listening
tags: [听力, 开源资源, 真题, 语料, TTS, 学术讲座]
mode: retrieval
weight: 0.3
updated: 2026-11-04
---

## 真题与音轨类（真题风格校准、答案分布复核）

| 资源 | 地址 | 内容 | 许可 / 注意 |
|---|---|---|---|
| CET-6-Listening-10-Years | https://github.com/Ysoseri1224/CET-6-Listening-10-Years-Resources-and-Analysis | 2016.12-2025.12 共 38 套六级听力：mp3/m4a + 题干 + 答案 + 原文；附 12 项量化分析 | 资源 CC BY 4.0，分析文章 CC BY-NC-ND 4.0；DOI 10.5281/zenodo.20474009 |
| cet-listening | https://github.com/3056810551/cet-listening | 四六级精听网页，37 套六级材料，含句级时间轴、逐句播放、单句循环、段落导航 | 仅本地学习用；可作时间轴格式参考 |
| cet6-all-in-one | https://github.com/Drhm1224/cet6-all-in-one | 单 HTML 六级套装，18 套真题（2023-2025）音频、交互批改、模拟测 | 打开即用，适合对照真题节奏 |
| codes-books/CET-6 | https://github.com/codes-books/CET-6 | 2006-2013 六级听力真题 mp3 + lrc 歌词式时间轴 | 年份偏老，只用于听感参照，不作命题依据 |

**用法**：只在用户要"近年真题/真题原文/题目分布"时提示上述仓库；不整段照抄原文出题，只取题材、语速、设问方式。真题版权归考试机构，仓库为转载，引用需注明来源与年份。

## 学术听力与问答类（学术问答模块的能力来源）

| 资源 | 地址 | 内容 | 用途 |
|---|---|---|---|
| TOEFL-QA | https://github.com/iamyuanchung/TOEFL-QA | 963 条学术听力问答（717/124/122 划分），材料为 5 分钟讲座或校园对话，四选一 | 学术问答题型与"需推理才能答"的设问范式 |
| M3AV | https://github.com/Jack-ZC8/M3AV-dataset | ACL 2024 学术讲座数据集，含词级时间戳、讲稿、幻灯片，覆盖生物医学/数学/人机交互 | 讲座语篇结构、术语解释方式、真实讲稿节奏 |
| OpenSLR | https://www.openslr.org | 开源语音语料库，多语种、多口音、多录音条件 | 口音多样性测试；不建议直接做题源 |

TOEFL-QA 的价值在于题目设计：问"Why does the professor mention Newton?"这类题无法靠词面匹配作答，必须理解整段。这正是六级讲座题近年的方向，可作为设问难度的上界参考。

## 训练材料类（精听、跟读、泛听）

| 资源 | 类型 | 适用 |
|---|---|---|
| VOA Learning English | 慢速/常速新闻 | 第 1-2 周语音关，语速可控 |
| BBC 6 Minute English | 6 分钟对话 | 学术词密度低，适合精听入门 |
| Open Yale Courses | 大学公开课（CC BY-NC-SA） | 讲座结构训练，单集 40 分钟以上，取前 3 分钟 |
| MIT OpenCourseWare | 公开课（CC BY-NC-SA） | 理工科术语听力，取讲课片段 |

公开课只截取 60-90 秒做精听，整集听等于泛听。使用 CC BY-NC-SA 材料时署名来源，不二次商用。

## 音频生产工具

| 工具 | 地址 | 用途 | 注意 |
|---|---|---|---|
| edge-tts | https://github.com/rany2/edge-tts | 免费神经语音合成，支持 `--write-subtitles` 出 SRT | 零密钥但依赖在线接口；`--rate=-8%` 负号需等号 |
| ffmpeg | https://ffmpeg.org | 拼接、静音段、格式转换、时长探测 | 拼接用 `-c copy`，避免二次编码 |
| ffprobe | 随 ffmpeg | 量时长、算实际 wpm | 语速校准的唯一可信依据 |

## 加载规则

1. **常驻不抓取**：本文件只是索引，不预下载任何音频。
2. 用户要"近几年真题"→ 指路第一张表，标明年份覆盖与许可。
3. 用户要"学术问答/讲座"→ 用 TOEFL-QA 的设问范式 + M3AV 的讲稿结构，不直接搬运原文。
4. 用户要"能听的音频"→ 走 edge-tts 流程；无法联网时如实说明"仅脚本"。
5. 任何资源都核不到时写"未检索到"，不编造仓库名、星数或年份。
