# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

仓库：`ruanruanxiaomao/app`（推断自 `git remote -v`；在 clone 里跑 `gh` 会自动认出来）。

## 约定

- **建 issue**：`gh issue create --title "..." --body "..."`；多行正文用 heredoc（PowerShell 下注意引号，建议把正文写进临时文件再 `--body-file`）。
- **读 issue**：`gh issue view <number> --comments`，需要时用 `--json` + `jq` 过滤评论与标签。
- **列 issue**：`gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`，配合 `--label` / `--state` 过滤。
- **评论**：`gh issue comment <number> --body "..."`。
- **打/摘标签**：`gh issue edit <number> --add-label "..."` / `--remove-label "..."`。
- **关闭**：`gh issue close <number> --comment "..."`。

## Pull requests as a triage surface

**PRs as a request surface: no.** _（本仓库目前是自己一个人推的，外部 PR 不当作需求入口；哪天要收外部 PR 再改成 `yes`，`/triage` 会读这个开关。）_

## 技能说「publish to the issue tracker」时

建一个 GitHub issue。

## 技能说「fetch the relevant ticket」时

跑 `gh issue view <number> --comments`。

## Wayfinding 操作

供 `/wayfinder` 用。**地图（map）**是一张带 `wayfinder:map` 标签的 issue，它的**子 issue**是工单（ticket）。

- **地图**：一张 issue，正文放 Notes / Decisions-so-far / Fog 三段，打 `wayfinder:map`。`gh issue create --label wayfinder:map`。
- **子工单**：用 GitHub 原生 sub-issue 挂到地图下（`gh api` 子 issue 端点）。仓库没开 sub-issue 时，退化成「地图正文放任务清单 + 子工单正文首行 `Part of #<map>`」。标签用 `wayfinder:<type>`（`research` / `prototype` / `grilling` / `task`）。认领后 assign 给推进者。
- **阻塞关系**：用 GitHub 原生 issue dependencies（UI 可见的正规表示）。加边：
  `gh api --method POST repos/ruanruanxiaomao/app/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`，
  其中 `<blocker-db-id>` 是阻塞者的**数据库 id**（`gh api repos/ruanruanxiaomao/app/issues/<n> --jq .id`），不是 `#number`、也不是 `node_id`。GitHub 用 `issue_dependencies_summary.blocked_by` 报告未关闭的阻塞数（这就是实时闸门）。依赖功能不可用时退化成子工单正文首行 `Blocked by: #<n>, #<n>`；所有阻塞者关闭即视为解除。
- **Frontier 查询**：列出地图的未关闭子 issue（`gh issue list --state open`，限定在地图的 sub-issues / 任务清单内），去掉有未关闭阻塞（`issue_dependencies_summary.blocked_by > 0`，或 `Blocked by` 行里还有未关闭 issue）或已有 assignee 的，按地图顺序取第一个。
- **认领**：`gh issue edit <n> --add-assignee @me`（本会话的第一次写操作）。
- **解决**：`gh issue comment <n> --body "<答案>"` → `gh issue close <n>` → 往地图的 Decisions-so-far 追加一条上下文指针（要点 + 链接）。
