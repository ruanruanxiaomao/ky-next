# app v2 前端界面规则与迁移插入点

本文件放在工作区，不进入 app v2 项目包；App 内不再提供「关于」「规则」入口。各模块导入 JSON 的字段与示例见 `导入JSON规范.md`。

## 一、界面规则

1. 普通按钮只用 `.btn`：`primary` / `solid` / `ghost` / `quiet`，尺寸 `s` / `m`；代码统一用 `src/core/ui.ts` 的 `button()`。
2. 所有弹层只用 `.overlay` + `.panel`：统一头部、关闭按钮、圆角、最大高度；统一用 `openPanel()`，同一时间只允许一个。
3. 能停靠的内容不做弹窗。阅读练习固定在右侧精读栏，窄屏变底部面板。
4. 页面只渲染内容；顶栏、路由、弹层由壳层统一。一个模块只有一个入口；二级功能只放在所属模块内，不上首页。首页只放大模块卡片。
5. 默认路由是首页 `#/`；文章库 `#/library`，阅读 `#/read/:id`，词库 `#/vocab`，数学 `#/math`，作文 `#/essay`，错题本 `#/wrongbook`，文档精读 `#/doc`，课表 `#/schedule`。
6. 手机与平板同一套代码，只按窗口宽度切换：980px 双栏/单栏，820/700px 内容与弹层排版。
7. 颜色、圆角、间距、层级只使用 `src/styles/base.css` 的 `:root` token；层级固定：顶栏 20、底部面板 60、弹层 100、提示 200。
8. 内容型控件（正文句子、练习选项、文章卡、模块卡）可有自己的交互样式，但共用同一套色阶与圆角。
9. 顶栏提供「全局搜索」，跨文章、单词、数学题、作文范文、错题与课程查找；结果只负责跳到对应模块。

## 二、已迁移模块

| 模块 | 路由 | 已完成 |
|---|---|---|
| 阅读精读 | `#/library`、`#/read/:id` | 文章库、逐句译文、词汇、长难句、右侧练习、朗读（Web Speech）、朗读设置、进度、旧 JSON 导入 |
| 词库记忆 | `#/vocab` | 5530 词库、SRS、待复习、筛选、错词、收藏、记忆卡、单词详情、自测与拼写、形近词、近义词、句子翻译、学习数据与曲线、旧数据导入 |
| 数学 | `#/math`（可带 `?batch=<source>&focus=<id>` 直达 VC 套卷） | 题库、科目/作答状态/试卷/来源/章节/搜索、30/70 专注双栏、2×2 选项与自动判分、渐进分步提示、内嵌演草纸、套卷复盘卡、入错题本/问 VC、笔记、题库管理、知识手册、框架速记、AI 出题/讲题、旧题库导入 |
| 作文 | `#/essay` | 范文库、筛选、逐句中英对照、note、好词/句型、只看英文、旧数据导入 |
| 错题本 | `#/wrongbook` | 数学/英语错题、错因多选、复习阶段与到期、已掌握、导入导出、示例错题 |
| 文档精读 | `#/doc` | PDF / EPUB 导入、分页/章节、逐句阅读、句子点击、右栏/底部面板、逐句翻译与精析（voice-chat 连接器） |
| 课表 | `#/schedule` | 今天课程、周视图（宽屏网格 / 窄屏按天列表）、周次切换、课程编辑、导入旧版课表、导出 JSON、示例课表；已内置从旧版导出的本人课表 |

## 三、模块细节与插入点

### AI 连接器（`src/core/connector.ts`）

- 统一走 voice-chat 的本机连接器，默认 `http://127.0.0.1:18343`，地址可用 `kynext_connector_v1` 覆盖。
- 探活 `GET /health`，对话 `POST /v1/chat/completions`（OpenAI 兼容，非流式）。
- 请求头必须带 `Content-Type: application/json; charset=utf-8`，否则连接器会把中文按单字节解码成乱码。
- 连接器未运行或未配置模型时，各面板只提示，不影响其他功能。

### 词库页（`src/modules/vocab/index.ts`）

只在词库页预留「更多记忆方式」入口（首页不再重复）：

- `vocab-test`：自测与拼写（已完成：英译中 / 中译英 / 混合）
- `vocab-sim`：形近词（已完成，291 组）
- `vocab-syn`：近义词（已完成，487 组）
- `vocab-sent`：文章句子翻译（已完成：选文章/范围/题量、录入译文、参考译文、自评与记录）
- `vocab-stats`：学习数据与曲线（已完成：累计复习、连续学习、近 14 天复习量、记忆阶段分布）

单词详情已实现基础字段：单词、中文、词频、SRS 状态/间隔/易度/到期/错误次数、收藏、形近/近义词组跳转。
待接：音标、词性、例句、词根（旧内置词库只有 `[单词, 中文, 词频]`，需要额外词典数据）。

### 数学页（`src/modules/math/index.ts`）

单行紧凑页眉（48px）：返回首页、标题、进度胶囊与专注模式 / 演草纸 / 工具与资料。筛选栏提供科目、作答状态（全部/未做/错题/有笔记）、试卷、来源（套卷）筛选；从 VC 收件箱收到 `#/math?batch=...&focus=...` 时自动清空旧筛选、高亮「当前套卷」并开启专注模式定位到指定题。默认 310px / 1fr 双栏，专注模式隐藏左题单并居中题面（限宽 840px），开启演草纸时右侧并排。

题目区支持短选项 2×2 纸感选项格（圆形 A/B/C/D 标）、选择题/填空题自动核对、解答题「会做/需复盘」自评、`explainSteps` 渐进「提示下一步」与「展开全部解析」、一键加入错题本、问 VC、套卷复盘卡（错题入本 / 发 VC 讲错因并出变式题），以及外接键盘快捷键（`1-4`/`A-D` 选项、`Enter` 核对、`Space` 提示、`←/→` 切题、`F` 专注、`S` 演草纸）。演草纸见 `src/modules/math/scratchpad.ts`（perfect-freehand，仅当前会话内存保存）。

数学页只保留一个「工具与资料」入口，点开后是统一面板；面板内部分组：

- 题库：导入旧版题库、导出 JSON、题库管理（公式已用 KaTeX 渲染）
- 学习资料：知识手册、框架速记（均已完成，iframe + MathJax）
- 复习：错题本（已完成，跳转 `#/wrongbook`）
- AI：AI 出题 / 助手（已完成：出题直接加入题库；助手可讲解当前题或输入问题）

所有行使用同一套 `.panel` + `.btn` 规范；待迁移项保留 `data-slot` 与说明，不占页面位置。

### 独立模块

- 文档精读（PDF / EPUB）：已完成；PDF 用 pdfjs-dist 3.11.174（兼容平板 Chrome 114），EPUB 用 jszip；逐句翻译与精析走连接器
- 课表：已完成；数据键 `kynext_schedule_v1`，兼容旧 `kySched_v1`
- 朗读：已完成 Web Speech 版本；旧离线语音包未迁移

### 已放弃迁移

- 手写笔记：已从本项目移除；改由独立笔记 App（另一个项目）维护，本项目不再保留入口
- 词汇远征 / 复习池：已放弃，不再保留插槽与入口

## 四、数据键

- 阅读：`kynext_articles_v1`
- 词库：`kynext_vocab_srs_v1`、`kynext_vocab_revlog_v1`、`kynext_vocab_fav_v1`、`kynext_vocab_newlog_v1`
- 数学：`kynext_math_bank_v1`、`kynext_math_state_v1`、`kynext_math_notes_v1`
- 作文：`kynext_essay_bank_v1`
- 错题本：`kynext_wrongbook_v1`
- 文档精读：`kynext_doc_meta_v1`（仅元信息）
- 课表：`kynext_schedule_v1`（兼容 `kySched_v1`）
- 词库句子翻译：`kynext_vocab_sent_v1`
- 朗读设置：`kynext_reader_tts_v1`
- AI 连接器地址：`kynext_connector_v1`（默认 `http://127.0.0.1:18343`）

## 五、平板 APK

壳层与签名工具已迁到 `app v2/android-shell/`，不再依赖旧工程。

```powershell
cd "C:\Users\OYC\Desktop\app v2"
pnpm build
python android-shell\build_apk.py
adb install -r android-shell\out\KY-next-tablet.apk
```

- 包名沿用 `com.kaoyan.vocab`，签名沿用 `kaoyan_v6.jks`，可直接覆盖旧版。
- 应用名 `KY 学习台`，版本 `4.0.0`。
- 页面不再走 `file://`，由壳层本机服务 `http://127.0.0.1:18344/` 提供，解决 ES module / PDF worker 在 file:// 下的限制。
- AI 连接器仍是 `http://127.0.0.1:18343`，manifest 已允许明文回环请求。

旧版数据迁移：旧 App 的 localStorage 已备份到 `旧KY数据备份-2026-12-07.json`（104 个键，约 1.7MB），并已写入新 App 对应键：文章 20 篇、词库 SRS 3442 条、作文 14 篇、课表 13 门。旧工程源码与构建产物已删除。
