---
id: kaoyan.listening.worked-example
title: 成品样例 —— 一篇讲座从稿本到答案表的完整走位
subject: listening
tags: [听力, 示例, 讲座, 答案表, 干扰项, 配音]
mode: retrieval
weight: 0.7
updated: 2026-11-04
---

## 示例参数

| 项 | 取值 |
|---|---|
| 场景/难度 | 学术讲座 · 城市气候 / L2 |
| 词数/语速 | 232 词 / 145 wpm |
| 时长 | 约 1 分 40 秒（不含读题与 13 秒作答） |
| 题量 | 4 题（16-19），主旨 1 + 细节 1 + 因果 1 + 推论 1 |
| 答案 | C / A / D / B（无相邻同字母、无三连） |

## 音频脚本 · 第一段（0:00-0:55）

```
[S1] Today I want to talk about why some cities stay several degrees warmer
     than the countryside around them. [pause 0.4s]
     The effect is called the urban heat island, and it's usually explained
     in one sentence: concrete and asphalt absorb heat during the day and
     release it at night. That's true / but it's only about half the story.

[S1] A study in the Netherlands tracked temperatures across twelve
     neighborhoods for two summers. [pause 0.3s]
     The building materials explained maybe forty percent of the difference.
     The rest came from something less obvious: the shape of the streets.
     Narrow streets with tall buildings trap warm air near the ground, so it
     leaves more slowly after sunset.
```

第 1 题答案在开场第 2-4 句（前 1/3），第 2 题答案在第二段末句——两题都落在材料前半，符合真题"前 1/3 出题密度最高"的分布。

## 音频脚本 · 第二段（0:55-1:40）

```
[S1] But here's the tricky part. [pause 0.5s]
     Adding trees helps—but not everywhere. In the same study, streets with
     trees stayed cooler during the day, yet some of them were actually
     warmer at night, because the canopy blocked the heat from escaping.

[S1] So what does this mean for city planners? [pause 0.4s]
     It means shade is not a universal fix. You have to ask what time of day
     the neighborhood is actually too hot, and design for that window—
     not for the average.
```

全篇 3 个转折（but / yet / not），只有 2 个承载答案，第 3 个是假警报——这是真题手感，不是每个 but 后面都有答案。

## 题目 16-19（卷面只印选项，题干由录音读）

**16.** What is the talk mainly about?
A. Why city streets are narrower than rural roads
B. How building materials are produced and transported
C. Factors beyond materials that drive urban heat
D. Why rural areas are becoming warmer each year

**17.** According to the study, what explained most of the temperature difference?
A. The shape of the streets
B. The age of the buildings
C. The number of trees
D. The width of the sidewalks

**18.** Why were some tree-lined streets warmer at night?
A. The trees released stored heat after sunset
B. The streets received less wind during the day
C. The buildings nearby were painted a darker color
D. The canopy prevented heat from escaping

**19.** What does the professor suggest city planners do?
A. Plant trees on every street in the city
B. Design for the hottest time of day
C. Replace asphalt with concrete
D. Measure temperatures once a year

## 答案表与干扰项溯源

| 题号 | 答案 | 答案句 | 信号词 | 题型 |
|---|---|---|---|---|
| 16 | C | 第 4 句（only about half the story） | 转折 | 主旨 |
| 17 | A | 第二段第 4 句（the shape of the streets） | 强调 less obvious | 细节 |
| 18 | D | 第二段末（canopy blocked the heat） | 因果 because | 因果 |
| 19 | B | 末句（design for that window） | 结论 so what | 推论 |

- 16 的 B 是原词搬运（materials 在原文出现），D 是范围扩大（rural 变 warmer），A 是无中生有。正确项 40% 以下重合，属深度改写。
- 17 的 C 用"trees"抢注意力，是下一段话题的提前搬运；B、D 用 study 里没提的变量凑数。
- 18 的 A 是语义相反（原文说树挡热，选项说树放热），这是本题最强干扰。
- 19 的 A 是绝对化（every street），C 是原词替换（asphalt/concrete 都出现过），D 是范围错位。

## 配音命令

```bash
edge-tts --voice en-US-GuyNeural --rate=+0% --text-file talk.txt \
         --write-media talk.mp3 --write-subtitles talk.srt
ffmpeg -f lavfi -i anullsrc=r=24000:cl=mono -t 13 -q:a 9 q13.mp3
```

生成后量时长：若 232 词在 92 秒内读完，实际 151 wpm，目标 145，则 `--rate=-4%` 重生成。读题与 13 秒静音单独生成后按 `concat` 拼接，不要塞进正文。

## 这份示例定下的四条标准

1. **答案句先定**：16 的答案句是第 4 句，写稿时先写这句，再补前面的铺垫。
2. **转折要有假警报**：全篇 3 个转折只对 2 题负责，逼学生判断而非条件反射。
3. **限定词必须是考点**：末段 "not for the average" 才是 19 的答案，泛泛而谈的"多种树"是干扰。
4. **选项长度接近**：四个选项都在 6-9 词，没有"最长即答案"的外形线索。
