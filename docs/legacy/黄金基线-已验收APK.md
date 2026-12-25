# 黄金基线 · 已验收 APK（冻结于 2026-10-28）

> 本文档定义「什么算没有回归」。后续所有 A 线改动都以这里的两枚包为行为/内容基线。
> 版本号仍为 **3.17.6 / versionCode 103**（用户未要求改动即不改）。

## 1. 基线来源与存放

用户 2026-10-28 从手机、平板两端把正在用的 APP 拷回，原始位置：

- `C:\Users\OYC\Desktop\新建文件夹\手机.1`
- `C:\Users\OYC\Desktop\新建文件夹\平板.1`

用户判定：**这两枚是真机实际验证过、无 bug 的最优结果**。

已做**字节级冻结**（`Copy-Item` + md5 双向校验一致），存入工作区（被 `.gitignore:46 dist_v3.*/` 忽略，不入库、不增加仓库体积）：

| 冻结副本 | 字节 | 外层 md5 |
|---|---|---|
| `dist_v3.17.6\_verified\手机端_v3.17.5-已验收.apk` | 121354493 | `3A4B6E0DAD4920BAC88F3DA1836DF806` |
| `dist_v3.17.6\_verified\平板端_v3.17.6-已验收.apk` | 121350397 | `35C251AB1D521BA1E6CC88E5E972CC6C` |

机器可读指纹（含 4 枚包，均由 `apk_fingerprint.py` 生成）：`docs\apk-baseline-2026-10-28.json`

> 注意：`_verified\` 在 `.gitignore` 范围内，**不在 git 里**。备份仓库不等于备份这两枚包，`新建文件夹` 与 `_verified\` 应各自留一份。

## 2. 基线与工作区源码的关系

| 端 | 已验收包 | 工作区源码本机构建（`dist_v3.17.6\*`） | 关系 |
|---|---|---|---|
| 平板 | 3.17.6 / 103<br>`assets-digest` = `aab95d2e2a621dab4780f1a38efc7156`<br>index.html 9275213 B md5 `46770fd48325945474675ab79cd9ba21` | 3.17.6 / 103<br>`assets-digest` = **同一个** `aab95d2e…`<br>index.html 同上 | **源码现状 == 已验证状态**，前端内容逐字节一致 |
| 手机 | 3.17.5 / 102<br>`assets-digest` = `d584985ee7aa32c37ffca9c0c005e328`<br>index.html 9285680 B md5 `8278864636d89512e8018c5838e022da` | 3.17.6 / 103<br>`assets-digest` = `70635b90e64c833e6d403542888fd407`<br>index.html 9288008 B md5 `b47713482fc99f7cd4a4685fffdceb6e` | 源码比已验收手机包**多** v3.17.6 的 WV36 增量（+2328 B） |

`assets-digest` = 对 APK 内 `assets/*` 全部条目的 `(文件名, crc32, 字节数)` 排序拼接后取 sha256 前 32 位。它与 zip 压缩方式、时间戳、签名无关，**只反映"包里装了什么内容"**，因此是跨机器、跨工具链可比的判据。

## 3. 实测差异：外层 md5 对不上，差在哪

`apk_fingerprint.py --diff` 实测（128 条目，两侧文件名集合完全相同）：

**A. 已验收平板 vs 本机重建平板** —— 仅 4 项不同：

| 条目 | 已验收 | 本机重建 | 性质 |
|---|---|---|---|
| `META-INF/MANIFEST.MF` | 13544 B | 13544 B（crc 不同） | 签名清单 |
| `META-INF/KAOYAN.SF` | 13671 B | 13671 B（crc 不同） | 签名 |
| `META-INF/KAOYAN.RSA` | 1309 B | 1309 B（crc 不同） | 签名 |
| `classes.dex` | **38264 B** | **37900 B** | Java 壳代码，dx/d8 编译器版本不同 |

`assets/*` 内容**完全一致**（`assets 内容一致: True`）。

**B. 已验收手机(3.17.5) vs 本机重建手机(3.17.6)** —— 仅 6 项不同：`AndroidManifest.xml`（版本号）、`assets/www/index.html`（9285680 → 9288008）、`classes.dex`（38264 → 37900）、3 个 `META-INF/*`。

**结论：外层 md5 的差异全部来自工具链（dex 编译器 + 签名），不是内容差异。**
`classes.dex` 是 `com.kaoyan.phone` / `com.kaoyan.tab` 的原生壳（WebView 容器 + 资源解包），与前端功能无关。

> 这条同时修正了 2026-10-28 早先的一个判断：当时认为"交付版 APK 的 md5 跨机不可复现"。真实情况是**判定口径错了**——拿外层 md5 去比内容等价性。正确口径见第 4 节。
>
> 另一个此前的误判也被解释清楚：`交付说明（2026-10-28·v3.17.6版）.md` 记录手机端交付包 md5 为 `992BEBEDB1A0CBA61421535533CC15B4`，而用户手机上运行的这枚是 `3A4B6E0D…`（3.17.5/102）——**两者不是同一个文件**，用户真机验收的对象是 3.17.5 那个中间构建态，不是 v3.17.6 交付包。

## 4. 判定口径（以后一律照此执行）

```powershell
# 单包指纹
python -X utf8 壳层源码_v8\tools\dev\apk_fingerprint.py <apk>

# 两包逐条目差异（内容不同项 + assets 是否等价）
python -X utf8 壳层源码_v8\tools\dev\apk_fingerprint.py --diff <A.apk> <B.apk>
```

- "前端内容是否等价" → 比 `assets-digest` + `index.html` md5，**不要**比外层 md5。
- "这是哪一版" → 比 `版本串`（取自 `index.html` 的 `data-kyver` / `APP_VER` 与二进制 `AndroidManifest.xml`）。
- "哪里变了" → `--diff` 的逐条目 crc/size 表。
- `classes.dex` 字节数变化属工具链正常现象，**不作为回归判据**。

## 5. 以哪一方为准（结论）

- **平板端：以已验收包为准，且当前源码已与之等价**——无冲突，无需回退，无需回灌。
- **手机端：不能"以已验收包为准"去回退源码。** 原因是 `壳层源码_v8\javascript\KY_WV36_read.js` 是**双端共用的同一个文件**，回退成 3.17.5 的内容会同时丢掉平板侧 v3.17.6 的裁剪修复（`body.kyw18-reading.ky36-spliton … padding-bottom:0`、h 模式按 split 几何同步 `#readerView` 高度）。
- 手机那 44 行增量的性质：`PANE.mode !== 'v'`（横屏分栏）分支与 `body.ky36-spliton` CSS 规则，**手机竖屏通常走不到**；属"分支未命中"的增量，理论上不改变手机行为，但**未在真机验证**。
- 因此定案：**源码保持 v3.17.6**；已验收手机包降级为**行为对照基线**（不是内容基线）。

## 6. 回归纪律（自下一次前端改动起生效）

1. 改前端 → 重建 → 跑 `apk_fingerprint.py`，确认平板 `assets-digest` 的变化只出现在预期块（用块级 diff 定位到 `KY_WV<n>`）。
2. 某次改动**不应**影响平板时，平板 `assets-digest` 必须仍为 `aab95d2e2a621dab4780f1a38efc7156`。
3. 手机端 `assets-digest` 以当前源码为真值（`70635b90e64c833e6d403542888fd407`），**不再**与 3.17.5 包比 digest，只比行为。
4. 真机回归时手机端必测：阅读页上下滚动、分栏开合、详解栏底部是否露出「罩子」、返回/关闭详情。平板端必测：横屏分栏、详情浮层 hover/关闭、readerView 底部裁剪。
5. 若手机真机出现回归，用 `git show 4f15314^:壳层源码_v8\javascript\KY_WV36_read.js` 取回 3.17.5 时期的 WV36 做定点对照，**不要**整体回退版本。

## 7. 未确认项

- 两枚已验收包的具体构建时刻与工具链版本无法从字节反推（`classes.dex` 38264 B vs 本机 37900 B 说明 dx/d8 不同）。
- versionCode（手机 102 / 平板 103）沿用 2026-10-28 早先对二进制 `AndroidManifest.xml` 的读取结果，本轮**未复测**（`apk_fingerprint.py` 当前只输出 versionName 级版本串）。
- 用户手机上运行的是 3.17.5/102，说明 v3.17.6 手机端**从未在真机验证过**；是否需要装一次 v3.17.6 手机端做验证，待定。
