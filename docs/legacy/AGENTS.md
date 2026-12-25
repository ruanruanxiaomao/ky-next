# 仓库约定（AGENTS.md）

本文件供在本仓库工作的 AI agent 阅读。全局约定另见 `~/.agents/AGENTS.md`（会话存储清理、提交纪律等），两者不冲突时同时生效。

## Agent skills

### Issue tracker

Issues 与 spec 都放在本仓库的 GitHub Issues（`ruanruanxiaomao/app`，用 `gh` CLI 操作；PR 不作为需求入口）。See `docs/agents/issue-tracker.md`.

### Triage labels

Triage 用五个规范角色、标签字符串与角色同名（`needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`），wayfinder 另用 `wayfinder:map` / `research` / `prototype` / `grilling` / `task` 五个。See `docs/agents/triage-labels.md`.

### Domain docs

multi-context（子项目各一份 `GLOSSARY.md`，根目录一份 `GLOSSARY-MAP.md` 指过去；两者都留到第一次写词条时惰性创建）。See `docs/agents/domain.md`.

## 平板真机（26H0223C22001166 / PCE_W30）：禁止命令（硬规则）

这块平板 2026-11-01 被以下命令反复搞出「屏幕一半黑 / 画面转 90° / 点不动」，事故记录见
`docs/踩坑-平板显示与旋转-2026-11-01.md`。**不论什么理由，都不许再执行**：

- `adb shell wm size …`（任何参数，包括伪造 CSS 视口；只用 `wm size` 读取）
- `adb shell wm density …`（同理，只读）
- `adb shell settings put system user_rotation …`
- `adb shell settings put system accelerometer_rotation …`
- `adb shell cmd window user-rotation …` / `adb shell wm user-rotation …`（只读 `wm user-rotation` 允许）
- 任何 adb/等效的系统级「旋转、分辨率、密度、多显示器」配置写入

为什么：App 的 Activity 在 APK manifest 里是竖屏锁定的；一旦把系统旋转放开、或用 `wm size`
改过缓冲尺寸，鸿蒙会把 2880×1920 的物理面板合成成 1920×2880 的竖屏缓冲，结果就是黑边/半屏黑、
触摸坐标错位（「点都点不动」）。恢复只能靠**重启平板**。

允许的替代做法：
- 要验证 1440 / 1366 等逻辑宽度，只用 WebView 内部 CDP `Emulation.setDeviceMetricsOverride`（在 App 的 WebView 里模拟，不动系统）。
- 要看用户真实所见，用 `adb exec-out screencap -p > x.png`（合成后的整屏）；CDP 的 `Page.captureScreenshot` 只代表 WebView 视口，不能代表物理屏。
- 需要 App 在横屏可用，就走代码：把平板包 manifest 的 `screenOrientation` 改成横屏（见踩坑文档的计划），不要动系统设置。
