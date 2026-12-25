---
id: kaoyan.listening.audio-production
title: 音频生产 —— 音轨结构、TTS 参数、语速校准与拼接
subject: listening
tags: [听力, 配音, TTS, edge-tts, 语速, 字幕, 音频]
mode: retrieval
weight: 0.75
updated: 2026-11-04
---

## 音轨结构（六级单篇，严格按此排）

```
[指令语 5s]  Section C, Lectures. Questions 16 to 19 are based on the talk you have just heard.
[材料]       3 分 20 秒讲座正文
[读题]       Question 16. What is the talk mainly about?  → 13s 静音
[读题]       Question 17. ...                            → 13s 静音
[读题]       Question 18. ...                            → 13s 静音
[读题]       Question 19. ...                            → 13s 静音
```

三条规则：题干必须朗读（卷面不印）；每题后 13 秒静音，不按"讲完再统一留时间"；篇间加 2 秒，卷首加 5 秒试音位。

## edge-tts 基本命令

```bash
pip install edge-tts
edge-tts --list-voices | grep -i "en-US"        # 查可用音色，必须以 Neural 结尾
edge-tts --voice en-US-AriaNeural --text-file talk.txt \
         --write-media talk.mp3 --write-subtitles talk.srt
```

| 参数 | 作用 | 约束 |
|---|---|---|
| `--voice` | 音色 | 必须 Neural 结尾，写错直接报错 |
| `--rate` | 语速 | `+10%` / `-8%`；**负号必须用等号**：`--rate=-8%` |
| `--volume` | 音量 | 同上，`--volume=-10%` |
| `--pitch` | 音高 | `+0Hz` / `-20Hz`，用于区分男女声 |
| `--write-subtitles` | 输出 SRT | 与音频同名，便于逐句定位 |

默认音色随版本变化，不要写死；每次先用 `--list-voices` 确认。零密钥可用，但依赖微软在线接口，网络受限时会失败——失败就降级为"只交脚本 + 朗读标注"，不要伪造音频。

## 语速校准（不靠猜）

TTS 的 `--rate` 百分比与 wpm 不是线性对应，必须实测一次：

```bash
# 1) 量时长
ffprobe -v error -show_entries format=duration -of csv=p=0 talk.mp3
# 2) 算实际语速
#    wpm = 词数 ÷ (时长秒 ÷ 60)
# 3) 反推调整量：new = old + (目标wpm ÷ 实测wpm − 1) × 100
```

例：480 词、实测 196 秒 → 147 wpm，目标 155 → 调整 `+5%`，重生成再量一次。只迭代一次，误差 ±5 wpm 内可接受。别用"感觉快了"作判断。

## 多说话人拼接

对话和 Q&A 必须分角色生成，再拼接：

```bash
# 每条单独合成（不同音色）
edge-tts --voice en-US-GuyNeural  --text-file s1_01.txt --write-media s1_01.mp3
edge-tts --voice en-US-AriaNeural --text-file s2_01.txt --write-media s2_01.mp3
# 生成 0.6 秒换手静音
ffmpeg -f lavfi -i anullsrc=r=24000:cl=mono -t 0.6 -q:a 9 gap.mp3
# 按顺序写入 list.txt 后拼接
ffmpeg -f concat -safe 0 -i list.txt -c copy full.mp3
```

规则：换手静音 0.4-0.8 秒（思考/转折处取上限）；同篇不超过 3 个音色；男女声差异用音色而非变调，`--pitch` 只微调 ±20Hz。

## 时长与完整性校验

| 检查项 | 方法 | 合格线 |
|---|---|---|
| 总时长 | `ffprobe` | 与"词数÷wpm + 题数×13 秒"误差 ≤10% |
| 语速 | 词数 ÷ 分钟 | 落在目标档区间 |
| 静音段 | 听或看波形 | 每题后确有 13 秒，不吞题 |
| SRT 末条 | 对比音频时长 | 不超过总时长 |
| 首尾 | 听开头 3 秒、结尾 3 秒 | 无截断、无爆音 |

SRT 与音频同名存放，交付时一起给；只给音频不给字幕，用户没法做逐句精听。

## 无音频条件下的交付

不能真合成（无网络/无工具）时，交"可朗读脚本"：每句标 `[S1]`、停顿处标 `[pause 0.6s]`、语速写 `148 wpm`、总时长估算。明确写"未生成音频，仅脚本"，不得声称已有音轨。
