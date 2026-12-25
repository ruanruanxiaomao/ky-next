# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

**Layout: multi-context.** 本仓库在初始化时就与用户确认过：各部分（安卓壳层、知识库/契约包、设计文档）各有各的用语，术语不共用一套字典。
因此域文档是「子项目各一份 `GLOSSARY.md`，根目录一份 `GLOSSARY-MAP.md` 指过去」。

> 现状：`GLOSSARY-MAP.md` 与各子项目的 `GLOSSARY.md` **本轮不创建**。按技能规矩（见下「缺文件就静默跳过」），
> 它们留到第一次真正写下词条时由 `/domain-modeling` 惰性创建；届时先建根目录 `GLOSSARY-MAP.md`，
> 再由它指向各子项目的 `GLOSSARY.md`。在那之前，任何技能都不该因为缺这几个文件而报错或催促创建。

## 本仓库的 context 划分

| context | 目录 | 说明 |
| --- | --- | --- |
| 壳层（shell） | `壳层源码_v8/` | Android WebView 壳层：`javascript/KY_WV*.js` 注入层、`build/build_v310.py`、`tools/dev/` 门禁脚本、`_diag/` 探针 |
| 知识库/契约（knowledge） | `考研数英全科深度学习系统/` | `schemas/*.json` 契约母版、`knowledge/` 语料、`core/` 路由与规则 |
| 文档（docs） | `docs/` | 设计稿、交付说明、历史交接说明、每轮执行记录 |

## Before exploring, read these

- **`GLOSSARY-MAP.md`** at the repo root（若存在）：它指向每个 context 的 `GLOSSARY.md`；读与你这次要动的部分相关的那几份。
- 单 context 的 `GLOSSARY.md` 直接落在对应子目录下（`壳层源码_v8/GLOSSARY.md` 等）。
- **`docs/adr/`**：读涉及你即将改动的区域的 ADR。多上下文仓库里还要看 `壳层源码_v8/docs/adr/` 这类 context 级目录。

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## File structure

Multi-context repo:

```
/
├── GLOSSARY-MAP.md                    ← 指向下面各 context 的 GLOSSARY.md
├── docs/adr/                          ← 系统级决策
├── AGENTS.md
├── docs/agents/                        ← issue-tracker / triage-labels / domain（本文件）
├── 壳层源码_v8/
│   ├── GLOSSARY.md
│   └── docs/adr/                       ← context 级决策
└── 考研数英全科深度学习系统/
    ├── GLOSSARY.md
    └── docs/adr/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in the relevant context's `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
