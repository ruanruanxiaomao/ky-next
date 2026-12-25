# KY-Toolkit（2026-11-09 · v3.21.6）

考研英语 / 数学学习 App：Android WebView 壳 + 注入 JS 层。

- 最新安装包：[Releases v3.21.6](https://github.com/ruanruanxiaomao/app/releases/tag/v3.21.6)（手机端 / 平板端）
- 源码：`壳层源码_v8/`；签名密钥：`kaoyan_v6.jks`（**绝对不能删**，alias `kaoyan`）
- 设计稿 / 踩坑记录 / 历史交接说明：`docs/`
- 另一条并行的开源线（网页版笔记 demo）：[ruanruanxiaomao/KY-notebook](https://github.com/ruanruanxiaomao/KY-notebook) —— 计划见 `docs/KY-notebook-开源计划-2026-11-03.md`

## 现在有什么

| 板块 | 说明 |
|---|---|
| 主页 | 今日课表 / 学习数据 / 计划 / 学习曲线 / 继续阅读 / 记忆曲线 / 朗读台 / 手写笔记入口，1440×928 一屏 |
| 文章 | 三栏：原句 → 译文 → AI 列；铰链双抓点拖拽缩放，正文可读宽 ≥520px；顶栏按钮表示开合态 |
| 词库 / SRS | 单词与例句、记忆曲线打卡、精讲 |
| 朗读台 | 离线 TTS（WV35/WV38），逐句朗读、调速、单句循环；**听力测试**：AI 出稿出题 → 本机合成 → 听时只给题号+选项（可点选作答，题干可勾选显示）→ 播完给对错得分与原文（六级/雅思/托福，可粘语料出题）；**对话模式**两个**真实音色**：男声 bryce / 女声 cori（内置音色包随包分发，首次使用就地解包，不联网、不是变调）；**本地翻译包**在右栏下载/导入（约 126MB，手机端也能装，装好断网可翻） |
| 作文 | 批改与提示词 |
| 错题本 | 数学 + 英语真题的错因与错题列表（WV39） |
| 数学 | 公式渲染、刷题 |
| 论文 / 外刊 | PDF 导入 → 左原文右本地识别排版；整页模型 / 文字层+公式两种引擎；点句翻译 + 精翻 + 批注（WV37） |
| 笔记 | 平板手写（WV41 → 内嵌 KY-notebook 完整版）：压感/七种画笔、手写识别（繁→简、AI 复核）、双栏、文字笔记、思维导图、批注、笔记库（分组/收藏/批量）；实现方式是壳内本地回环服务（`127.0.0.1:18342`）+ iframe，拍题/文章批注/PDF 批注/错题本都通过 `__ky41` 桥联动 |
| 拍题 | 系统相机多张 → 本地识别 → 按题号跨页合并 → AI 解析 / 存为笔记 / 进错题本（WV42） |
| 课表 | 课表与待办 |

本地 OCR（Xiaomi-OCR-0）运行库打包在**平板端** APK 内；**模型不进包**，首次在「设置 → 本地 OCR」里手动下载（约 703 MB）。手机端不含 OCR 运行库。

## 目录结构

```text
app/
├─ 壳层源码_v8/                 ← 源码 / 构建 / 测试
│  ├─ javascript/               ← 注入层 JS（WV3…WV42）
│  ├─ src/phone, src/tab/       ← 双端 Android 壳 Java 源码
│  ├─ build/build_v310.py       ← 双端构建脚本（版本号/输出目录在文件顶部）
│  ├─ build/基座/               ← 双端基座 APK（构建必需）
│  ├─ assets_tts/  data/  math/  math_src/  www_static/
│  └─ tools/                    ← android.jar / r8 / apksig / manifest_ver / arsc_label
├─ dist_v3.21.3/                ← 当前双端 APK（目录名沿用旧版，文件名跟随 APP_VER；git 忽略，用 Release 分发）
├─ kaoyan_v6.jks                ← 签名密钥（勿删）
├─ 考研数英全科深度学习系统/    ← 知识库 / 技能包 / doc.json 契约
├─ tools/doc42/                 ← PDF → doc.json 转换器
├─ docs/                        ← 设计定稿 + 踩坑记录 + 计划
└─ _archive_v3.1/               ← 历史归档
```

## 构建

```powershell
cd C:\Users\OYC\Desktop\app\壳层源码_v8
python build\build_v310.py
```

产物：`..\dist_v3.21.3\手机端_v3.21.6.apk` / `平板端_v3.21.6.apk`（APK 文件名跟随 `APP_VER`，输出目录名历史上没跟着改）。日志出现 `BUILD_V310_OK` 即成功；`javac` 弃用提示与 PowerShell 的红色 stderr 不影响结果。

不依赖 Android Studio：javac + D8（r8）+ apksig 的 SignApk + 基座 APK 拼装，工具全在 `tools/`。

## 安装（真机）

adb 在 `C:\Users\OYC\Desktop\platform-tools\adb.exe`：

```powershell
$adb="C:\Users\OYC\Desktop\platform-tools\adb.exe"
& $adb devices
& $adb -s AVKYVB2A10001787 install -r "C:\Users\OYC\Desktop\app\dist_v3.21.3\手机端_v3.21.6.apk"
& $adb -s 26H0223C22001166 install -r "C:\Users\OYC\Desktop\app\dist_v3.21.3\平板端_v3.21.6.apk"
```

覆盖安装保留数据；包名（`com.kaoyan.phone` / `com.kaoyan.vocab`）、签名、本地数据 key 未改。

## v3.21.6（2026-11-09）

1. **手机端终于能装本地翻译包**：本地翻译包入口从「文档精读 → 本地包」搬到**朗读台右栏**（WV37 文档精读是平板专属，手机端打不开＝死路）。右栏新增「本地翻译包（离线，约 126MB）」：状态、下载进度、下载/删除、导入 zip；没装就点「翻译全文」会就地引导，装好后自动接着翻。
2. **开屏不再闪出旧「🇬🇧英音 / 🇺🇸美音 / 速度」条**：该条是基座 HTML 的 `#voiceBar`，以前由 WV36 在 `</body>` 前用 JS 才藏，首帧已经画出来了。现在把 `#voiceBar { display:none !important; }` 写进构建期注入 `<head>` 的 `www_static/firstpaint.css`，双端首帧即隐藏（基座 `setupVoiceCollapse()` 仍要 DOM，所以只藏不删）。

## P0 加固（v3.21.3）

针对「笔记只存在 IndexedDB 里 = 单一副本」的三处硬伤（详见 `docs/调研-同类项目方案与缺陷-2026-11-05.md`）：

1. **本地服务固定 18342**：绑定失败就报错（`KYHost.info().err`），不再静默换 18343——换端口＝换 origin＝IndexedDB 里的笔记「消失」。
2. **请求体上限 8 MB / 头部 100 行**：超限直接 413 / 431，先拒绝再分配，堵住「一个 Content-Length 就 OOM」。
3. **笔记全量备份**：内嵌笔记启动后 24h 自动一次、工具栏也有「备份」按钮，写成 `下载/KY-notebook/kynb-backup-<时间>.json`，只留最近 5 份；另请求 `navigator.storage.persist()`（WebView 实测返回 false，所以备份才是真保险）。
4. 顺手关掉 `setAllowFileAccessFromFileURLs` / `setAllowUniversalAccessFromFileURLs`；WebView 调试端口改成「debuggable 包或 /sdcard/ky_debug 存在」才开。
5. 修 `ReferenceError: wrapFetch is not defined`：旧对话模块删掉后宿主 `boot()` 仍在调用，每次启动都抛异常。

## 硬规则（真机平板）

平板 `26H0223C22001166`（PCE_W30）**禁止** `wm size/density`、`settings put system user_rotation/accelerometer_rotation`、`wm user-rotation`、`cmd window user-rotation` 等系统级显示写入——曾导致半屏黑 / 触摸错位，只能重启恢复。逻辑视口用 CDP `Emulation.setDeviceMetricsOverride`，看真实画面用 `adb shell screencap -p`。详见 `docs/踩坑-平板显示与旋转-2026-11-01.md`。

## 阅读页 / 三栏要点

- 布局尺寸一律用**布局 px**（`layoutViewportH()` / `ky36AvailCss()`），不要拿 `innerHeight`（视觉 px）当高度。
- `COLS_DOC_MIN=578`（正文可读宽 520 + 左右留白 + 滚动条），句子列上限：无 AI 时 2/3 屏宽，同开 AI 时 45%。
- 竖屏上中下三栏；横屏左右三栏；铰链抓点拖过下界即收起该列。
- 触屏 `:hover` 会粘住，胶囊类按钮的 hover 变换要用 `@media (hover:none),(pointer:coarse)` 关掉。

## 交接提醒

1. 不要删 `kaoyan_v6.jks`、`壳层源码_v8/javascript/`、`build/基座/`。
2. 改 JS 后必须重建 APK，不能只改源码；构建脚本会幂等替换注入块。
3. 改含中文的源码**不要**用 `Get-Content | Set-Content`（PowerShell 5.1 是 GBK，会把 UTF-8 写成乱码）：用 python `io.open(..., encoding='utf-8', newline='\n')` 或编辑器。
4. 提交前确认派出去的子智能体都 `inactive`；一个版本一个提交一个 tag。

