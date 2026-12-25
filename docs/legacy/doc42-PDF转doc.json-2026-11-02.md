# doc42：PDF → doc.json（文字层优先 + 本地 AI 补公式/表格）

- 日期：2026-11-02
- 状态：**电脑端转换器可用并已跑通全量样张；APP 端导入已接线并在平板真机验证**
- 关联：`考研数英全科深度学习系统/schemas/doc.json`（契约）、`docs/本地OCR-平板集成-2026-11-02.md`（模型与引擎）

## 一、结论先行

1. `tools/doc42/convert.py` 能把 PDF 转成契约要求的 `docs-translate/2.0`（doc.json），`node 壳层源码_v8/tools/dev/validate_json.mjs --schema doc.json --file …` 通过。
2. 方案是「文字层优先」：正文/标题直接取 PDF 文字层（毫秒级、零幻觉、自带 bbox），**只有公式与表格**才裁图交给本地 Xiaomi-OCR-0。
3. 52 页数学论文全量跑通：1672 个块（公式 63 / 表格 14 / 图 3 / 标题 72 / 段落 1520），OCR 76 次共 102.8 s。
4. 公式质量：抽查 6 页 11 条公式，**结构全部正确**，含 3 行大矩阵与 `\begin{cases}` 分段函数。

## 二、为什么不做「整页丢给 AI」

- 整页 AI 出的是 Markdown，**没有坐标**；而 `doc.json` 的 `blocks[].bbox` 是 APP 左栏「点哪块跳哪块」的基础。
- 文字层本来就干净：正文识别不需要模型，用模型只会引入幻觉并拖慢 10–100 倍。
- 所以模型只用在它真正强的地方：**公式 → LaTeX**（UniMER-Test 97.84）、**表格 → OTSL**。

## 三、流水线

```
PDF
 ├─ PyMuPDF 文字层 → 行级 bbox / 字号 / 字体
 │    ├─ 标题：字号 ≥ 正文 1.12 倍且短 → heading（同一行被拆两段的自动合并）
 │    ├─ 正文：按字号+行距聚段 → para
 │    └─ 公式行：数学字体占比 ≥ 50% 或数学符号占比 ≥ 28% → 候选
 ├─ 公式簇：碎片按同行/上下/斜对角间隙聚成一块（迭代合并，矩阵能链式聚齐）
 │    └─ 裁图 300dpi → Xiaomi-OCR-0 → LaTeX
 ├─ 表格：PyMuPDF find_tables → 裁图 → OTSL → HTML（失败退回行列表）
 └─ 图：page.get_image_info → 裁图存 images/，就近抓 "Figure N" 题注
```

阅读顺序：先按页，再按栏（双栏自动识别分界），再按 y，再按 x。

## 四、用法

```powershell
# 全量
python tools/doc42/convert.py 试卷.pdf -o out/试卷
# 只跑前 5 页
python tools/doc42/convert.py 试卷.pdf --pages 1-5 -o out/试卷
# 不启用模型（公式降级为原始文字段落，用于校对文字层）
python tools/doc42/convert.py 试卷.pdf --engine none -o out/试卷
```

| 参数 | 默认 | 说明 |
|---|---|---|
| `-o, --out` | `out/<pdf名>` | 输出目录（`doc.json` + `images/`） |
| `--pages` | 全部 | 支持 `1-5`、`3,6,8` |
| `--dpi` | 300 | 裁图渲染分辨率（公式够用，调高更慢） |
| `--engine` | `ollama` | `none` = 纯文字层 |
| `--model` | `longwayxu/xiaomi-ocr-0:bf16` | Ollama 模型名 |

输出目录里还有 `.ocr_cache.json`：按「图片内容 + prompt」哈希缓存，重跑同一页只算新增公式。

## 五、实测（Mamba-2 论文，arXiv 2405.21060）

| 样本 | 结果 |
|---|---|
| 6 页（p3–p8） | 公式 11 / 标题 9 / 段落 154，OCR 11 次 11.3 s |
| 全 52 页 | 公式 63 / 表格 14 / 图 3 / 标题 72 / 段落 1520，OCR 76 次 102.8 s |
| 契约校验 | `VALIDATE_OK`（fixture 在 `tools/doc42/fixtures/sample.app.json`） |

质量抽查（p3–p8 的 11 条公式）：

- p3 两条状态空间方程（含上下标、`\top`）：正确；
- p5 `softmax(QK^T)·V`：正确；
- p6 分段函数 `\left\{\begin{array}{ll}…\end{array}\right.`：正确；
- p7 三条展开式（含 `\sum`、`\mathrm{SSM}`、`\mathbb{R}`）：正确；
- p8 大矩阵分解（3×3 矩阵等号两边）、`1SS(a_{0:T})` 下三角矩阵、递推展开：**全部正确**，矩阵行列完整。
- 表格：p52 的结果表转出 12 列 HTML 表，表头与数据行对齐。

## 六、已知限制（按影响排序）

1. **行内公式**仍以 Unicode 数学字符留在段落文本里（如 `ℎ𝑡= 𝐴ℎ𝑡−1`），没有做成行内 LaTeX。要做得对，需要按 span 切行内公式并逐个小图识别，成本高、收益中等，暂缓。
2. **无边框表格**会漏：`find_tables()` 依赖页面里的线/框；booktabs 三线表能识别（本例 14 张都过了），纯留白对齐的表识别不到。
3. **相邻公式偶尔合并**：上下两条独立公式相距很近时可能被并成一块（本例 p7 有一处），OCR 结果里会同时包含两条式子——内容不丢，只是分块粒度粗。
4. **图只认位图**：矢量绘制的流程图/示意图不会进 `figure`（本例 3 张图都来自位图）。
5. 页眉页脚、页码、脚注暂未过滤，会作为段落出现在 blocks 里。

## 七、平板上怎么用（P1-12，已做）

入口：**文档精读 → 打开文档**，文件选择器里多了一类 `.json`（`accept` 已加 `application/json,.json`）。

打开后：

- 左栏不再画页面位图，而是按 `blocks` 顺序排成一篇可读文档：`heading` → `h2/h3…`（按 `level`）、`para` → 段落、`formula` → `\[…\]` 交给内置离线 MathJax 排版、`table` → 清洗后的 HTML 表（带题注）、`figure` → `data:` URI 直接显示图片，只有相对路径时显示虚线占位框 + 题注。
- 公式编号（`(4)`、`(2b)` 之类）来自 `formula.caption`，排在公式右侧同一条基线上（灰字、`tabular-nums`），换行时不会把式子挤歪。
- 右栏照旧是卡片列表：只有 `para` 会成为翻译单元（`heading`/`formula`/表格/图不翻译），点左栏段落会自动定位并高亮右栏对应卡片；译文仍写 `kyDocTr_v1` 缓存，PDF/EPUB 与 doc.json 共用同一份缓存。
- 顶栏页码位显示 `doc.json`，上一页/下一页禁用（整篇是连续排版，没有分页概念）；「对照粒度」按钮暂时隐藏（doc.json 只有段落粒度）。
- 切回 PDF/EPUB 会自动退出 json 排版壳、把按钮还原。

真机验证（1440×928 平板，`sample.app.json` = Mamba-2 p3–p8 的 174 块）：

| 项 | 结果 |
|---|---|
| 块 / 段落 / 标题 | 174 / 148 / 9 |
| 公式块 | 11 条，**11 条全部被 MathJax 排出来**（`mjx-container` 11 个） |
| 公式编号 | 7 条带编号：`(2a)(2b)(3)(4)(5)(6)(7)`，排在公式右侧 |
| 右栏卡片 | 140 张，点左栏段落可联动高亮 |
| 左栏宽度 | 778 px（54%） |
| 排版总高 | 12,687 px（可滚动） |

另用一个含全部五种块的小样例验证：表格 4 个单元格、图占位 + 题注、`figure` 题注均正确显示。
回归：从 doc.json 切回 PDF（`schedule_2026f_source.pdf`）页数 2、canvas 正常、json 样式壳已移除。

对外接口（自测/以后「最近文件」复用）：`window.__ky37DocJson.open(text, name)` / `.blocks()` / `.units()` / `.close()`。

## 八、已完成 / 下一步

已完成（2026-11-02）：

1. **公式编号并入 `formula.caption`**（原「下一步 3」）。`convert.py` 新增 `EQ_NUM_RE` 与 `formula_number_near()`：只认「非数学行、≤10 字、在公式右侧、过页面中线 0.6W」的 `(2a)` 这类短行，按与公式中心的最小垂直距离认领，同一行不会被两条公式重复认领。Mamba-2 p3–p8 结果 11 条公式里 7 条带编号。平板端 `KY_WV37_doc.js` 把编号排在公式右侧基线上（`.ky37-j-frow` + `.ky37-j-fno`）。
2. **退役 `tools/mineru/*`**（原「下一步 1」）。整目录已删；`validate_json.mjs` 的默认自检样本路径改指 `tools/doc42/fixtures/sample.app.json`；`考研数英全科深度学习系统/schemas/doc.json` 与 `core/20-contract.md` 的措辞改为 doc42 口径；`docs/MinerU-结构化导入（方案A）-2026-10-29.md` 顶部标注「⚠️ 已废弃」。全量自检 `VALIDATE_OK`，`build_skill.py` 重建 `BUILD_SKILL_OK`。

还没做：

1. **行内公式**（见「六、已知限制」1）是本管线最大的质量缺口。
2. 提速：公式裁图可以并发（Ollama 单实例）、或把 `--dpi` 降到 200 试精度损失。
3. `(1a)(1b)` 这类「公式未被识别成数学行」的残留段落，需要先补公式行判定（字体表或 Unicode 比例阈值）。

