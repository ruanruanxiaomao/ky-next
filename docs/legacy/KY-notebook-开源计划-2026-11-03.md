# KY-notebook 开源计划（草案）

> 2026-11-03 · 目标：把 APP 里的「笔记板块」完整抽出来，作为独立开源项目 **KY-notebook**；
> 包含手写笔记本、拍题（接入 AI）、上传图片、PDF/文章批注；**不接入**我的 skill 资料库。
> 本文是计划草案，末尾列出需要维护者拍板的问题。

## 一、结论先行

1. **推荐双轨**：一个仓库两种用法 ——
   - **Web 版**（浏览器直接打开就能用）：手写笔记本 + 拍题 + 图片 + PDF 批注，AI 走用户自填的 OpenAI 兼容接口；
   - **Android 版**（可选）：额外提供相机桥与本地 OCR 桥，让拍题/PDF 识别能在离线设备上跑。
2. 代码不复制粘贴第二份：把现有 `KY_WV41_ink.js` / `KY_WV42_shot.js` 里与宿主耦合的 6 个点抽成 adapter，其余逻辑原样搬过去，本仓库继续用抽出来的同一份源码（作为子模块或同步脚本）。
3. 「不接入 skill」的边界很清楚：删掉 `__ky33.search` 调用与「📚 已参考本机 skill」署名行，拍题问答只剩「模型直答」。
4. 模型权重不进仓库：`Xiaomi-OCR-0` 许可为 **Apache-2.0**（HF 卡片 `License: apache-2.0`），可再分发，但 700MB 体积不适合进 git，改为首次使用时下载。

## 二、现有代码与依赖

| 资产 | 位置 | 规模 | 是否独立 |
|---|---|---|---|
| 手写笔记 | `壳层源码_v8/javascript/KY_WV41_ink.js` | ~1150 行 | 半独立（见依赖表） |
| 拍题 | `壳层源码_v8/javascript/KY_WV42_shot.js` | ~1000 行 | 半独立 |
| 相机桥 | `壳层源码_v8/src/tab/com/kaoyan/vocab/KYCam.java` | ~200 行 | Android 专有 |
| 本地 OCR 桥 | 同目录 `KYOcr.java` + `native/arm64-v8a/*.so`（12 个，104.8 MB） | — | Android 专有 |
| PDF/文章批注 | `KY_WV37_doc.js`（PDF 页批注）、`KY_WV36_read.js`（文章页「✍️ 批注」） | 各几十行 | 依赖宿主 |
| 拍题结果渲染 | `KY_WV42_shot.js` 里的 `mdLite()` + MathJax | ~60 行 | 可独立 |
| 字体/数学渲染 | 包内 `assets/www/math/**`（MathJax 3.2.2） | ~5 MB | 第三方 |

**宿主 API 依赖（要抽成 adapter 的 6 个点）**

1. `window.__ky40.chat(messages, cb, opt)` —— AI 对话（拍题「问 AI」、论文精翻）。
2. `window.__ky33.search(query, {k})` —— 本机 skill 检索（**开源版删除**）。
3. `window.__ky39.catchMath(q)` / `__ky39.items()` —— 错题本（开源版改成可选 adapter，未接则隐藏按钮）。
4. `window.__ky36InkDot` —— 文章页「本篇有批注」红点（开源版可不接）。
5. `window.__kyAiArgs.cfg()` —— AI 端点/Key/模型配置。
6. `window.__ky37` / `__ky37Paper` —— 文档精读宿主（PDF 批注要挂它的 canvas 与页码事件）。
7. 视觉层：`body.night` 夜间模式、`toastLike` 提示、宿主 CSS 变量（纸色等）。

## 三、三种拆法

| 方案 | 内容 | 优点 | 代价 |
|---|---|---|---|
| A. 纯 Web 组件 | 浏览器可直接跑；拍题用 `getUserMedia` + 用户自配云端视觉/文本模型；PDF 用 pdf.js | 门槛最低、star 容易来、无 Android 环境 | 不能离线跑本地 OCR；相机在 iOS Safari 上受限 |
| B. Android 完整工程 | 带 WebView 壳 + KYCam + KYOcr + llama.cpp .so | 离线可用、和 APP 一致 | 仓库重（源码 + 桥），使用者要装 Android Studio/NDK；模型 700MB |
| **C. 双轨（推荐）** | 同一份 `src/`，两种宿主：`web/` 与 `android/` | 兼顾门槛与完整性 | 需要维护两套 adapter |

## 四、建议的仓库结构

```
KY-notebook/
├─ src/
│  ├─ ink.js            # 手写笔记本（笔/荧光/橡皮/抓手/图片/分屏/缩放/分组/收藏/批量/导出）
│  ├─ shot.js           # 拍题（多张照片、按题号合并、三条去向）
│  ├─ annot.js          # 文章/PDF 批注（整篇底图分页、页内批注）
│  ├─ md.js             # 轻量 Markdown + MathJax 渲染
│  └─ adapters/
│     ├─ ai.js          # OpenAI 兼容 / 本地 ollama / 空实现
│     ├─ ocr.js         # 本地 OCR（Android 桥 / WASM / 关闭）
│     ├─ store.js       # IndexedDB（kyInk41 原样）
│     └─ toast.js       # 提示
├─ web/                 # 浏览器 demo（vite 或纯静态 index.html）
├─ android/             # 可选：WebView 壳 + KYCam + KYOcr + JNI（.so 用脚本拉取，不进 git）
├─ vendor/              # pdf.js、MathJax（保留各自 LICENSE）
├─ docs/                # 快速开始、数据结构、refId 规范、adapter 写法
└─ LICENSE
```

数据模型不变（README 里说明）：IndexedDB `kyInk41`（`notes` / `pages` / `meta`），refId 规范
`art:/doc:/math:/essay:/wrong:/tts:/shot`；页面坐标固定 1414×1000，笔迹存 TypedArray。

## 五、许可证与第三方

| 组件 | 许可 | 处理 |
|---|---|---|
| 本项目代码 | 待定（见 Q3） | — |
| pdf.js | Apache-2.0 | 保留 LICENSE / NOTICE |
| MathJax | Apache-2.0 | 保留 LICENSE |
| llama.cpp（可选本地 OCR） | MIT | 保留 LICENSE，.so 用脚本从 release 拉 |
| Xiaomi-OCR-0（模型） | Apache-2.0（HF 卡片） | 不打包权重，首次使用下载；README 注明来源与许可 |
| 参考过的仓库（`inklus` GPL-3.0 / `mobile-ink` Apache-2.0 / `PenFlow` MIT / `perfect-freehand` MIT / `atrament` MIT） | — | **未使用其代码**，只借鉴思路；README 里致谢即可，不继承 GPL 义务 |

## 六、里程碑

| 阶段 | 内容 | 预估 |
|---|---|---|
| M1 | 抽 adapter、Web demo 能画能存能导出；拍题走云端模型 | 2–3 天 |
| M2 | PDF 批注 + 文章批注（整篇底图分页）进 demo | 1–2 天 |
| M3 | Android 可选工程（相机桥 + 本地 OCR 脚本化拉 .so/模型） | 2 天 |
| M4 | 文档、README、示例截图、CI（`node --check` + 起 demo 的冒烟） | 1 天 |

## 七、风险

- **AI Key**：开源版绝不能带我的 key；默认空配置，README 教用户填自己的。
- **本地 OCR 体积**：.so 104.8 MB + 模型 703 MB，只能脚本下载；Windows/macOS 用户无法用 Android 桥，需 WASM 或云端兜底。
- **宿主耦合**：`__ky37`/`__ky39` 这类接口要抽象成可选 adapter，缺了就隐藏入口，不能红字报错。
- **数据隐私**：全部本地 IndexedDB，README 明说「不上传」；AI 请求只发文本（不发笔迹截图，除非用户点了「问 AI」那张照片）。
- **与主线仓库漂移**：建议「开源仓库为源码，APP 用同步脚本拉入」，而不是两份手改。

## 八、已拍板（2026-11-03，维护者选择）

| # | 问题 | 结论 |
|---|---|---|
| Q1 | 开源形态 | **C 双轨**：同一份 `src/`，Web demo + Android 可选工程 |
| Q2 | 仓库 | **新建 `ruanruanxiaomao/KY-notebook`** 独立仓库 |
| Q3 | 许可证 | **MIT** |
| Q4 | 本地 OCR | **不带**：只留 adapter 接口 + ollama 说明（不打包 .so 与 703MB 模型） |
| Q5 | AI 接入 | **用户自填 OpenAI 兼容端点 + Key**（默认空，我的 key 绝不进仓库） |
| Q6 | 范围 | **只开源笔记 + 拍题 + 批注**，不含论文板块 / doc42 转换器 |

据此确定的第一版范围（M1）：

- `src/ink.js`（手写笔记本全套）、`src/shot.js`（拍题：多图、按题号合并、三条去向）、`src/annot.js`（文章整篇底图批注 + PDF 页批注）
- `web/` 纯静态 demo（不进构建工具链，`index.html` 双击可跑）
- `adapters/ai.js`（OpenAI 兼容：`baseUrl` / `apiKey` / `model` 三栏设置，存 localStorage）、`adapters/ocr.js`（默认关闭；开着时打 `POST {baseUrl}/api/generate` 的 ollama 风格接口）
- 不包含：`__ky33` skill 检索、`__ky39` 错题本（留可选 adapter）、论文板块、doc42 转换器、我的 AI Key

