<div align="center">

# KY-next · 考研平板学习台

**翻开一张会呼吸的纸——给重度阅读、刷题与备考者的平板书桌。**

*An editorial, paper-first tablet study desk for close reading, SRS vocab, math drills, KaTeX notes & freehand ink — paired with VC-assistant.*

[![Latest Release](https://img.shields.io/github/v/release/ruanruanxiaomao/ky-next?style=flat-square&label=release&color=a8503f&labelColor=f4f0e7)](https://github.com/ruanruanxiaomao/ky-next/releases/latest)
[![Download APK](https://img.shields.io/badge/download-Android%20Tablet%20APK-a8503f?style=flat-square&labelColor=f4f0e7)](https://github.com/ruanruanxiaomao/ky-next/releases/latest)
![Platform](https://img.shields.io/badge/platform-Android%20Tablet-a8503f?style=flat-square&labelColor=f4f0e7)
![TypeScript](https://img.shields.io/badge/TypeScript-Vite-a8503f?style=flat-square&labelColor=f4f0e7)
![Local First](https://img.shields.io/badge/local--first-yes-a8503f?style=flat-square&labelColor=f4f0e7)
![Paper](https://img.shields.io/badge/paper-%23f4f0e7-f4f0e7?style=flat-square&labelColor=e5dfd3)
![Copper](https://img.shields.io/badge/copper-%23a8503f-a8503f?style=flat-square&labelColor=e5dfd3)
![Eye Care](https://img.shields.io/badge/eye%20care-%23e7efe0-e7efe0?style=flat-square&labelColor=e5dfd3)

> **姊妹套件 · 同一张书桌上的两个应用**
> **KY-next**（纸感平板学习台 / 前店） × [**VC-assistant**](https://github.com/ruanruanxiaomao/vc-assistant)（暖纸 AI 语音与 Agent 工作台 / 后厂）
> 通过同机回环 MCP 双向协同，共享同一套暖纸色板、衬线标题与留白语言。

</div>

## 立即下载 · Android 平板

<div align="center">

### [⬇ 下载最新 KY-next 平板 APK](https://github.com/ruanruanxiaomao/ky-next/releases/latest)

**纸感精读 · 考研词汇 SRS · 数学刷题与演草纸 · 错题本 · 手写批注 · 本地优先**

</div>

> 没有弹窗轰炸，没有红点焦虑，没有强制登录。安装后数据默认留在平板本地；需要 AI 精读、翻译或错题精讲时，再与同一台设备上的 VC-assistant 协作。

## 设计语言 / Design Philosophy

像翻开一本好书那样打开平板：先定纸色与墨色，再谈工具。

- **四套一脉相承的纸感主题**：暖纸铜红 `copper`（默认，`#f4f0e7` + `#a8503f`）、雾蓝石灰 `mist`（`#eef1f4` + `#3f6b8a`）、燕麦焦糖 `oat`（`#f6f1e6` + `#8a5c2e`）、低蓝光护眼绿 `eye`（`#e7efe0` + `#4f7a5a`）。所有模块共享同一套 CSS Token，只切换 `<html data-theme>` 即可整桌换装，组件本身不感知主题。
- **出版物级阅读与手写融合**：以衬线字体（Noto Serif / Source Serif / 思源宋体）建立层级，无衬线字体承载正文控件；配合柔和的三色环境光晕、半透明玻璃内高光卡片与克制的暖色投影；`KaTeX` 数学公式、PDF/EPUB 逐句精读与 `perfect-freehand` 拟真压感手写批注自然落在同一张“纸面”上。
- **双端同源**：与姊妹项目 [VC-assistant](https://github.com/ruanruanxiaomao/vc-assistant) 共享 `#f4f0e7` 暖纸基底、`#a8503f` 铜红点缀与衬线排版语言。在平板上划词引用跳往 AI 对话时，从纸面到对话的视觉衔接毫无割裂感。

## 核心模块

- **考研词汇 SRS**：艾宾浩斯 / 间隔重复词库、复习打卡、搜索排序、词书切换与记忆曲线统计；支持 `article` 文章聚焦、智能、薄弱、未掌握、全部与极简阅读等生词高亮模式，并把完整词库快照同步给 VC-assistant（`ky_sync_vocab`），两端共享同一套词形变化 / 派生 / 短语匹配口径。
- **文档精读**：PDF / EPUB 解析与逐句点读，支持原文与中文对照一键隐藏 / 显示、超纲词手动收藏或隐藏并本地持久化（可随时恢复），以及本地或连接器 AI 精翻；阅读侧栏集成「逐句精读 / 本篇练习」。
- **数学刷题与演草纸**：全新刷题页——筛选抽屉、科目 / 试卷 / 章节 / 来源（套卷）筛选、批次进度、专注模式与内置**演草纸**；支持作答判定、错因归因、一键加入错题本、整卷错题发回 VC 生成逐题精讲，并打通 VC 数学套卷 `publish_ky_json` 直达闭环（自动定位到第 1 题）。
- **错题本**：按 `math` / `en` 学科管理与错因归类、阶段复习计划；数学题干、选项与解析支持 `KaTeX` 公式渲染，直接接收 VC「OCR 拍题」投递与数学套卷回传的错题。
- **Markdown 查看器与手写批注**（`#/md`）：AI 生成的笔记 / 报告导入后以 Markdown 阅读（KaTeX 公式渲染），支持 `perfect-freehand` 手写笔迹批注与交互 HTML；系统「打开方式 / 分享」支持 `text/markdown` 与 `text/html`。
- **作文库 / 英语阅读文章库 / 课表**：模块化本地存储，支持标准 JSON 导入导出与一键导出给 VC。
- **考研数英知识包**：仓库内置 `knowledge/考研数英全科深度学习系统/`（66 篇参考文件），已完成 2027 考情整改：数学一/二/三 22 题口径、英语一/二结构与写作批改、复合任务与双图表训练、考务与 6 周出分窗口规划，并可通过 `pack_skill.py` 打包校验 / 同步为 VC 内置技能。
- **AI 连接器与离线朗读**：AI 请求默认走本机回环地址 `http://127.0.0.1:18343`（由 VC-assistant 提供 OpenAI 兼容代理，仅接受回环地址），本地 TTS 声库离线朗读。
- **MCP 客户端与 VC 双向协同**（`src/core/mcp.ts`、`src/core/shareInbox.ts`、`src/core/quote.ts`）：
  - **自动拉取收件箱并逐条 ACK**：启动或切回前台自动调 `inbox_list`，每条成功写入本地库后调 `inbox_ack(ids)` 精确确认；失败条目保留重试，靠本地指纹防重复导入，绝不误删同期新到条目。
  - **会话上下文回跳**：选中 4–600 字点「引用到 AI」，连同 `conversationId` 发给 MCP `ky_quote`，VC 自动切回原会话填入输入框（不自动发送；VC 未启动时回退剪贴板并提示原因）。VC 生成的 Markdown 只带标题与选区，`fullText` 作为原会话已删时的兜底。
  - **数据导入 VC 与回执**：通过 `ky_import_bundle` 把连接器导出的数据包发送给 VC 工作区；VC 收件箱的 `file` 条目仅允许从 `http://127.0.0.1:18343/ky/files/` 与 `http://localhost:18343/ky/files/` 下载；投递结果支持批次回执确认。

## 技术栈与目录结构

TypeScript · Vite（原生 TS DOM 模块架构，模块只导出 `mount`）· pdfjs-dist · KaTeX · perfect-freehand · jszip · 原生 Android 壳层（Java，本地 HTTP 服务加载 `dist`）

- `src/core/`：路由、主题、状态存储、UI 基础组件、MCP 客户端（`mcp.ts`）、VC 收件箱同步（`shareInbox.ts`）、划词引用（`quote.ts`）、分享与文档打开。
- `src/modules/`：词汇（`vocab`）、精读文章（`reader`）、文档精读（`doc`）、Markdown 查看器（`markdown`）、错题本（`wrongbook`）、数学（`math`，含 `scratchpad.ts` 演草纸）、作文（`essay`）、课表（`schedule`）。
- `android-shell/`：APK 壳层 Java 源码（本地静态服务 `LocalServer`、交互页面独立源服务 `DocServer`、原生桥 `NativeBridge`）与打包签名脚本。

## 构建与打包

环境要求：Node.js 22+、pnpm、Python 3、JDK 21、Android SDK（`build-tools`）。

```bash
pnpm install
pnpm dev          # 本地开发服务器（可用 --host 127.0.0.1 --port 5173）
pnpm build        # tsc --noEmit + vite build，产物在 dist/
pnpm typecheck    # 类型检查
pnpm test         # 单元测试（node --test）
```

打平板 APK（依赖 `android-shell/base/基座_平板端.apk` 模板与本地的 `android-shell/tools/` 工具）：

```bash
python android-shell/build_apk.py
# 输出：android-shell/out/KY-next-tablet.apk
```

> 打包与数据说明：
> - `dist/` 与 `android-shell/work/` 是构建产物，可随时删除，构建时自动重建。
> - 交互 HTML 走独立源 `http://127.0.0.1:18345`（`DocServer`）与 KY 主页面（`18344`）跨源隔离，iframe 内不暴露原生桥；长页面用「全屏」按钮阅读。
> - 本仓库不包含 `*.jks` / `*.keystore` 签名私钥（已 gitignore），`build_apk.py` 中的签名密码仅用于你本机同名 keystore；自行克隆后请配置自己的 keystore 再签名。
> - 仓库不包含 `public/tts/voices/*.onnx` 离线朗读模型权重，本地打包前请将对应 `.onnx` 声库文件放回原位。
> - 真机验证使用 WebView CDP 或 `adb exec-out screencap -p`，不修改 `wm size` / `wm density` 与系统旋转设置。

## 仓库与数据安全

- 所有学习数据默认保存在平板本机应用私有空间（localStorage / IndexedDB / 本地文件），不依赖任何云端账号。
- `.gitignore` 已排除个人旧数据备份目录 `docs/backup/` 与本地签名配置，避免历史配置与密钥被误传公开仓库。

## License

个人学习项目源码公开供参考；文档与真题数据版权归原权利人所有。

<details>
<summary>English Overview</summary>

**KY-next** is a local-first, editorial, paper-first study desk for Android tablets—built for deep reading, daily review and exam drills without notification anxiety.

- **Four cohesive paper themes**: Warm Paper & Copper (`copper`, `#f4f0e7` / `#a8503f`), Mist Blue & Stone (`mist`, `#eef1f4` / `#3f6b8a`), Oat & Caramel (`oat`, `#f6f1e6` / `#8a5c2e`), and Low-Blue-Light Green (`eye`, `#e7efe0` / `#4f7a5a`). One shared CSS token system; switching `<html data-theme>` re-skins the entire desk.
- **Editorial reading + freehand ink**: Serif headings, soft ambient glows and glass-highlight cards combine with KaTeX math, PDF/EPUB sentence-by-sentence reading, Chinese translation show/hide, manual dismissal/restore of out-of-syllabus words, and `perfect-freehand` pressure-style ink annotations on the same page.
- **Math drill desk**: redesigned practice page with filter drawer (subject / paper / chapter / source), batch progress, focus mode and built-in scratchpad; grading with mistake-reason tracking, one-tap wrongbook, push a whole paper's mistakes back to VC for step-by-step explanations, and receive VC-published math papers directly into the paper view.
- **Mistake book & study modules**: KaTeX-rendered math stems/options/solutions, mistake book (`math` / `en`), SRS vocabulary with `article` / smart / weak / unmastered / all / off highlight modes, Markdown/KaTeX viewer with ink & interactive HTML, math & essay banks, reading library, timetable, and the 2027-rectified kaoyan knowledge pack under `knowledge/` (66 reference files, packable via `pack_skill.py`).
- **Sister project**: Pairs with [vc-assistant](https://github.com/ruanruanxiaomao/vc-assistant) over loopback MCP (`127.0.0.1:18343`) for ACK-confirmed inbox delivery, quote-to-AI jump-back into the original chat session, direct math-paper delivery and batch receipts.

**Download**: get the latest tablet APK from [GitHub Releases](https://github.com/ruanruanxiaomao/ky-next/releases/latest).

Quick start: Node.js 22+ & pnpm → `pnpm install` → `pnpm dev`. Production build: `pnpm build`. Android APK packaging: `python android-shell/build_apk.py` (requires Python 3, JDK 21, Android build-tools and your own keystore).
</details>
