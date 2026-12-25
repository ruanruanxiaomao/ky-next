# KY-next（KY 考研学习台）

面向考研平板的**结构化学习终端（前店）**，与姊妹项目 [vc-assistant](https://github.com/ruanruanxiaomao/vc-assistant)（AI 工作台 / 后厂）通过同机回环 MCP 协同：KY 专注词汇、错题、精读、作文、课表与 Markdown 手写批注，AI 推理与本地语音/OCR 采集交给 VC 完成。

## 核心模块

- **考研词汇 SRS**：艾宾浩斯/间隔重复词库、复习与打卡统计、导入导出。
- **文档精读**：PDF / EPUB 解析与逐句点读翻译（`pdfjs-dist`），支持本地或连接器 AI 精翻。
- **Markdown 查看器与手写批注**：AI 生成的笔记/报告导入后以 Markdown 阅读（KaTeX 公式渲染），支持 `perfect-freehand` 手写笔迹批注。
- **错题本**：按 `math` / `en` 学科管理与错因归类、阶段复习计划；接收 VC「OCR 拍题」直接投递的错题。
- **数学题库 / 作文库 / 英语阅读文章库 / 课表**：模块化本地存储，支持标准 JSON 导入导出与一键导出给 VC。
- **AI 连接器与离线朗读**：所有 AI 请求走本机回环地址 `http://127.0.0.1:18343`（由 VC-assistant 提供 OpenAI 兼容代理），本地 TTS 声库离线朗读。
- **MCP 客户端与 VC 协同**（`src/core/mcp.ts`、`src/core/shareInbox.ts`、`src/core/quote.ts`）：
  - **自动拉取收件箱并逐条 ACK**：启动或切回前台自动调 `inbox_list`，每条成功写入 KY 本地库后调用 `inbox_ack(ids)` 精确确认；失败条目保留重试，ACK 网络失败时靠本地指纹防重复导入，绝不误删同期新到条目。
  - **会话上下文回跳**：VC 推来的笔记带 `vcConversationId` 写入文档元数据；在查看器中选中文字点「引用到 AI」，会连同 `conversationId` 发给 MCP `ky_quote`，VC 自动切回原会话并把引用填入输入框（原会话已删时降级为新对话附全文）。
  - **数据导入 VC**：通过 `ky_import_bundle` 把连接器导出的数据包发送给 VC 工作区。

## 技术栈

TypeScript · Vite（原生 TS DOM 模块架构，模块只导出 `mount`）· pdfjs-dist · KaTeX · perfect-freehand · jszip · 原生 Android 壳层（Java，本地 HTTP 服务加载 `dist`，CDP 可调试）

## 构建与打包

环境要求：Node.js 22+、pnpm、Python 3、JDK 21、Android SDK（`build-tools`）。

```bash
pnpm install
pnpm build    # tsc --noEmit + vite build，产物在 dist/
```

打平板 APK（依赖 `android-shell/base/基座_平板端.apk` 模板与本地的 `android-shell/tools/` 工具）：

```bash
python android-shell/build_apk.py
# 输出：android-shell/out/KY-next-tablet.apk（当前内部 versionName 4.0.0，versionCode 200）
```

> 说明：
> - 本仓库不包含 `*.jks` 签名私钥文件（已在 `.gitignore` 排除），`build_apk.py` 中的签名密码仅用于你本机的同名 keystore；自行克隆后请配置自己的 keystore 再签名。
> - 仓库不包含 `public/tts/voices/*.onnx` 离线朗读模型权重（保留在本地打包，不进 git），构建安装包时请将对应 `.onnx` 声库文件放回原位。
> - 真机验证使用 WebView CDP 或 `adb exec-out screencap`，不修改 `wm size` / `wm density`。

## 目录结构

- `src/core/`：路由、主题、UI 基础组件、MCP 客户端（`mcp.ts`）、VC 收件箱同步（`shareInbox.ts`）、划词引用（`quote.ts`）、分享与文档打开。
- `src/modules/`：词汇（`vocab`）、阅读文章（`reader`）、文档精读（`doc`）、Markdown 查看器（`markdown`）、错题本（`wrongbook`）、数学（`math`）、作文（`essay`）、课表（`schedule`）。
- `android-shell/`：APK 壳层 Java 源码（本地静态服务 `LocalServer`、文档服务 `DocServer`、原生桥 `NativeBridge`）与打包签名脚本。

## 仓库与数据安全

- 所有学习数据默认保存在平板本机应用私有空间（localStorage / IndexedDB / 本地文件），不依赖任何云端账号。
- `.gitignore` 已排除旧数据备份目录 `docs/backup/`（历史备份可能包含个人配置与密钥，切勿提交到公开仓库）。

## License

个人学习项目源码公开供参考；文档与真题数据版权归原权利人所有。
