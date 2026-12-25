---
id: kaoyan.listening.transcript-annotation
title: 听力原文标注 —— 答案句定位、信号词与语音现象
subject: listening
tags: [听力, 原文标注, 语音现象, 连读, 弱读, 字幕, 时间轴]
mode: retrieval
weight: 0.8
updated: 2026-11-04
---

## 标注的四个层级

从粗到细，按用户要求选层级，默认只做 L2：

| 层级 | 内容 | 适用 |
|---|---|---|
| L1 结构层 | 只标段落功能（点题/分论点/例证/收束） | 泛听、结构训练 |
| L2 考点层 | 句序号 + 答案句 + 信号词 + 说话人 | 讲题、复盘（默认） |
| L3 语音层 | 连读、弱读、失爆、同化、停顿 | 精听、听写、跟读 |
| L4 时间轴层 | 每句起止时间、SRT 字幕 | 配音、逐句播放 |

L3 只在用户说"听不清/连读/精听"时给，全篇标语音会淹没考点。

## 考点层标记符号表

| 符号 | 含义 | 例 |
|---|---|---|
| `[S1]` / `[S2]` | 说话人 | `[S2]` 教授 |
| `① ② ③` | 句序号（连续编号，全篇统一） | ⑫ |
| `【答16】` | 第 16 题的答案句 | `【答16】It only works when the soil is wet.` |
| `【转】` | 转折信号 | but / however / actually / in fact |
| `【因】` | 因果信号 | because / so / lead to / result in |
| `【例】` | 例证信号 | for example / take the case of |
| `【限】` | 限定（hedging） | tends to / in most cases / may |
| `【修】` | 自我修正 | not the 15th—the 16th |
| `【收】` | 收束句 | so what this means is... |

一句可以带多个标记，但 `【答】` 全篇数量必须等于题目数，多一个少一个都说明标注出错。

## 语音层标记法

在原文上用符号直接标，不写音标全文（学生看不懂，也占篇幅）：

| 现象 | 标记 | 例子 |
|---|---|---|
| 连读 | `⌒` | no⌒at⌒all / ɪt⌒ɪz |
| 弱读 | `( )` | for → (fə), to → (tə), and → (ən) |
| 失爆 | `·` | las·t night, nex·t day |
| 同化 | `~` | would you → woul~dja, miss you → mi~shu |
| 省音 | `∅` | him → 'im, because → 'cause |
| 停顿 | `/` | ... the data / suggests otherwise. |

标注规则：一句最多标 3 处，只标**影响理解**的位置；全句标满等于没标。每处标注后在括号里给一句白话解释（"这里 t 失爆，听起来像 las-night"）。

## 时间轴与字幕

- 需要逐句播放或做精听网页时，给 `句序号 | 起始秒 | 结束秒 | 文本` 四列。
- 生成音频时同步产出 SRT（`edge-tts --write-subtitles`），再用 ffprobe 核对总时长，SRT 末条时间不得超过音频时长。
- 时间轴按"句"切，不按字幕行切；一句超过 12 秒要拆成两句。

## 交付模板（L2 + L3）

```
## 原文标注 · 讲座 1（3 分 22 秒 / 486 词）

[S1] ① Today I want to talk about why / some cities stay cool⌒in summer.
     ②【答16】【转】But the effect is smaller than most people assume.

[S2] ③【例】Take the case of ...
     ④【限】It tends to work only when ...

标注说明：
① "cool⌒in" 连读，听起来像一个词；
② 转折后是全篇第一个考点，注意 but 后停顿 0.4 秒；
```

标注必须与答案表一一对应；用户拿标注核对答案表时，题号、答案句、信号词三处应完全一致。

## 常见错误

1. 把"转折词所在句"当答案句——实测转折句只有 63.4% 是答案句，必须回原文确认语义。
2. 一个答案标两句——说明答案句不唯一，应改题而不是改标注。
3. 全篇句句都标 `【答】`——等同于没标。
4. 语音标注覆盖整段——只标影响听辨的 1-3 处。
