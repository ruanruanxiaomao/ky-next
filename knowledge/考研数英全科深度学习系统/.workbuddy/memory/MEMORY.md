# 项目长期备忘（考研数英全科深度学习系统）

- 这是一个 KY-Toolkit「考研引擎」的 skill pack（包 id `ky.kaoyan`），当前 v1.1.0：英语一 + 数学一/二/三 + 英语听力（六级+，含学术问答）。
- 改任何知识篇后必须跑 `python -X utf8 tools/dev/pack_skill.py --manifest` 重算 manifest.json 与 INDEX.md；`--check` 只校验。INDEX/manifest 是生成物，勿手改。
- core 常驻层硬上限 6000 字（当前 5999），加内容先腾地方；能放 knowledge 的别放 core。
- front matter 七字段固定；id 规则：`kaoyan.` + 路径去扩展名换 `.`，`knowledge/` 前缀不计入。
- 数学全真卷是 22 题制（10 选择+6 填空+6 解答，150 分），不要再写回 23 题旧口径。
- 听力模块的数据基座：38 套六级真题量化分析（Ysoseri1224/CET-6-Listening-10-Years，CC BY 4.0）；生成时用它校验答案分布，不教人蒙题。
- 用户（爸爸）28 考研，目标管理科学与工程学硕，关键科目数学三；四六级听力是他英语能力的一环，听力模块按六级及以上难度建设。
