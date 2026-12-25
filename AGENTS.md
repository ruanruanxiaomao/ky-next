# app v2 工作区约定

当前工作区就是 `C:\Users\OYC\Desktop\app v2`，旧工作区已迁移并删除。

**先看索引**：[docs/代码索引.md](docs/代码索引.md)（模块、路由、存储键、原生桥、构建流程）。

## 目录

- `src/`：Vite + TypeScript 前端源码
- `public/`：静态资源（知识手册、框架速记、MathJax、离线语音包）
- `android-shell/`：平板 APK 壳层、基座 APK、签名与打包脚本
- `docs/specs/`：前端界面规则、导入 JSON 规范
- `docs/legacy/`：旧工程文档与交接说明（只读）
- `docs/backup/`：旧 App 数据备份
- `data/exam-sources/`：旧真题 JSON 原始文件（溯源用，不参与构建）
- `knowledge/`：考研数英知识库

## 常用命令

```powershell
pnpm dev --host 127.0.0.1 --port 5173
pnpm build
python android-shell\build_apk.py
adb install -r android-shell\out\KY-next-tablet.apk
```

`dist/` 与 `android-shell/work/` 是构建产物，可随时删除，构建时自动重建。

## 功能约定

- 主题：默认 `copper`，另有 `mist`、`oat`、`eye`；只切 `<html data-theme>`，组件不感知主题，键 `kynext_theme_v1`。
- KY 查看器：`#/md`，支持 Markdown 与交互 HTML，存储键 `kynext_md_docs_v1`；系统「打开方式 / 分享」支持 `text/markdown` 与 `text/html`。
- 交互 HTML 走独立源 `http://127.0.0.1:18345`（`DocServer`，页面文件在 `files/ky-docs/`），iframe 才开 `allow-same-origin`：页面可用自己的存储，但与 KY 的 18344 跨源隔离；服务端会注入「删除原生桥」脚本并强制关闭 `backdrop-filter`（Android WebView 跨源 iframe 里模糊会导致整块不绘制）。长页面用「全屏」按钮。
- 选中引用：`src/core/quote.ts` 选中 4–600 字 → MCP `tools/call ky_quote`（`src/core/mcp.ts`，`http://127.0.0.1:18343/mcp`）填入 VC 输入框不自动发送。普通文档带全文；VC 生成的 Markdown 只带标题 + 选区，并附 `conversationId` 回到原会话，`fullText` 作为原会话已删时的兜底。VC 未启动/失败时回退剪贴板并提示原因。
- KY ↔ VC 只走回环 MCP（`ky_import_bundle` / `ky_quote` / `inbox_*`）；VC 收件箱的 `file` 条目只允许下载 `http://127.0.0.1:18343/ky/files/` 与 `http://localhost:18343/ky/files/`，失败条目保留待重试。

## 硬规则

- 不提交 git，除非用户明确要求。
- 平板真机禁止执行 `wm size` / `wm density` / 修改旋转与分辨率；只允许读取。
- 真机验证优先用 WebView CDP 或 `adb exec-out screencap -p`，不改系统设置。
- 模块只导出 `mount`，不直接改壳层的 `main/router/home/styles`；普通按钮统一用 `src/core/ui.ts` 的 `button()`，弹层统一用 `openPanel()`。
- 二级功能放在所属模块内，首页只放模块卡片。
- 导入格式以 `docs/specs/导入JSON规范.md` 为准。
- 平板 App 从本机 `http://127.0.0.1:18344/` 加载；AI 连接器是 `http://127.0.0.1:18343`。
