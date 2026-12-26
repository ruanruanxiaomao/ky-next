# -*- coding: utf-8 -*-
"""考研数英全科深度学习系统 · 自包含技能包打包与校验脚本。

用法（在本目录下）：
    python -X utf8 tools/dev/pack_skill.py --manifest
    python -X utf8 tools/dev/pack_skill.py --check
    python -X utf8 tools/dev/pack_skill.py --manifest --check

口径：
- chars = 去除 YAML front matter 并 strip 后的正文字符数；
- size/sha1 = UTF-8 原始字节长度 / SHA-1；
- chunks 按 ## 切块，超过 1200 字的块按 ### 细分，仍超限按行贪心切分；
- core 软警告 7000 字、硬上限 8500 字；persona 软警告 2500 字、硬上限 8000 字。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "manifest.json"
INDEX = ROOT / "INDEX.md"

PACK_ID = "ky.kaoyan"
PACK_FORMAT = "ky-skill-pack/1"
PACK_VERSION = "1.2.0"

CORE_WARN_CHARS = 7000
CORE_MAX_CHARS = 8500
PERSONA_WARN_CHARS = 2500
PERSONA_MAX_CHARS = 8000
CHUNK_CHARS = 1200

SUBJECT_LABELS = {
    "shared": "跨科共用",
    "math1": "数学一",
    "math2": "数学二",
    "math3": "数学三",
    "math-shared": "数学共用",
    "eng1": "英语一",
    "listening": "英语听力",
}
ORDERED_SUBJECTS = ["shared", "math1", "math2", "math3", "math-shared", "eng1", "listening"]

FRONT_MATTER_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---\r?\n?", re.S)
EXCLUDED_NAMES = {"README.md", "SKILL.md", "INDEX.md", "manifest.json"}
EXCLUDED_DIRS = {".git", ".workbuddy", "tools", "node_modules", "dist", "__pycache__"}


def parse_front_matter(raw: str) -> tuple[dict, str]:
    m = FRONT_MATTER_RE.match(raw)
    if not m:
        return {}, raw
    meta: dict = {}
    for line in m.group(1).splitlines():
        if not line.strip() or line.lstrip().startswith("#") or ":" not in line:
            continue
        key, value = line.split(":", 1)
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        meta[key.strip()] = value
    body = raw[m.end():].strip()
    return meta, body


def split_lines(chunk: str) -> list[str]:
    out: list[str] = []
    cur = ""
    for line in chunk.splitlines():
        if len(line) > CHUNK_CHARS:
            if cur:
                out.append(cur)
                cur = ""
            for i in range(0, len(line), CHUNK_CHARS):
                out.append(line[i:i + CHUNK_CHARS])
            continue
        cand = (cur + "\n" + line) if cur else line
        if len(cand) > CHUNK_CHARS and cur:
            out.append(cur)
            cur = line
        else:
            cur = cand
    if cur:
        out.append(cur)
    return out


def make_chunks(body: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"(?m)^(?=## )", body) if p.strip()]
    if not parts:
        return [body] if body else []
    chunks: list[str] = []
    for part in parts:
        if len(part) <= CHUNK_CHARS:
            chunks.append(part)
            continue
        subs = [s.strip() for s in re.split(r"(?m)^(?=### )", part) if s.strip()]
        for sub in subs:
            if len(sub) <= CHUNK_CHARS:
                chunks.append(sub)
            else:
                chunks.extend(split_lines(sub))
    return chunks


def expected_id(path: str) -> str:
    rel = path
    if rel.startswith("knowledge/"):
        rel = rel[len("knowledge/"):]
    return "kaoyan." + rel[:-3].replace("/", ".")


def collect_paths() -> list[str]:
    paths: list[str] = []
    core_dir = ROOT / "core"
    if core_dir.is_dir():
        paths.extend(f"core/{p.name}" for p in sorted(core_dir.glob("*.md")))
    knowledge_dir = ROOT / "knowledge"
    if knowledge_dir.is_dir():
        for p in sorted(knowledge_dir.rglob("*.md")):
            rel_parts = p.relative_to(knowledge_dir).parts
            if any(part in EXCLUDED_DIRS or part.startswith(".") for part in rel_parts):
                continue
            if p.name in EXCLUDED_NAMES or p.name.endswith("_TEMP.md") or "TEMP" in p.name:
                continue
            paths.append("knowledge/" + "/".join(rel_parts))
    persona_dir = ROOT / "persona"
    if persona_dir.is_dir():
        paths.extend(f"persona/{p.name}" for p in sorted(persona_dir.glob("*.md")))
    return paths


def scan() -> tuple[list[dict], dict[str, str], list[str], list[str]]:
    entries: list[dict] = []
    texts: dict[str, str] = {}
    warnings: list[str] = []
    errors: list[str] = []
    for rel in collect_paths():
        p = ROOT / rel
        raw_bytes = p.read_bytes()
        try:
            raw = raw_bytes.decode("utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"{rel}: 不是合法 UTF-8（{exc}）")
            continue
        meta, body = parse_front_matter(raw)
        if not meta:
            errors.append(f"{rel}: 缺少 front matter")
        tags = meta.get("tags", "")
        if not tags:
            warnings.append(f"{rel}: front matter 缺少 tags")
        subject = meta.get("subject") or (rel.split("/")[1] if rel.startswith("knowledge/") else rel.split("/")[0])
        mode = meta.get("mode") or ("constant" if rel.startswith(("core/", "persona/")) else "retrieval")
        try:
            weight = float(meta.get("weight", "0.5"))
        except ValueError:
            errors.append(f"{rel}: weight 非数字：{meta.get('weight')}")
            weight = 0.5
        eid = meta.get("id", "")
        if eid != expected_id(rel):
            errors.append(f"{rel}: id 不一致（实际 {eid!r}，应为 {expected_id(rel)!r}）")
        if rel.startswith("knowledge/") and subject not in SUBJECT_LABELS:
            errors.append(f"{rel}: subject 非法：{subject!r}")
        if rel.startswith(("core/", "persona/")) and mode != "constant":
            errors.append(f"{rel}: 常驻层 mode 应为 constant，实际 {mode!r}")
        if rel.startswith("knowledge/") and mode != "retrieval":
            errors.append(f"{rel}: knowledge 层 mode 应为 retrieval，实际 {mode!r}")
        chunks = make_chunks(body)
        chunks = chunks or [""]
        entry = {
            "path": rel,
            "id": eid,
            "title": meta.get("title", ""),
            "subject": subject,
            "mode": mode,
            "weight": weight,
            "sha1": hashlib.sha1(raw_bytes).hexdigest(),
            "size": len(raw_bytes),
            "chars": len(body),
            "chunks": len(chunks),
            "chunkMax": max(len(c) for c in chunks),
        }
        entries.append(entry)
        texts[rel] = raw
    return entries, texts, warnings, errors


def build_manifest(entries: list[dict]) -> dict:
    core_paths = [e["path"] for e in entries if e["path"].startswith("core/")]
    persona_paths = [e["path"] for e in entries if e["path"].startswith("persona/")]
    knowledge_subjects = sorted({e["subject"] for e in entries if e["path"].startswith("knowledge/")})
    schemas = sorted(p.name for p in (ROOT / "schemas").glob("*.json"))
    core_chars = sum(e["chars"] for e in entries if e["path"].startswith("core/"))
    persona_chars = sum(e["chars"] for e in entries if e["path"].startswith("persona/"))
    return {
        "format": PACK_FORMAT,
        "id": PACK_ID,
        "version": PACK_VERSION,
        "updated": date.today().isoformat(),
        "subjects": knowledge_subjects,
        "core": core_paths + persona_paths,
        "persona": persona_paths,
        "schemas": [f"schemas/{s}" for s in schemas],
        "files": entries,
        "limits": {
            "coreChars": CORE_MAX_CHARS,
            "coreWarnChars": CORE_WARN_CHARS,
            "chunkChars": CHUNK_CHARS,
            "personaChars": PERSONA_MAX_CHARS,
            "personaWarnChars": PERSONA_WARN_CHARS,
        },
        "stats": {
            "files": len(entries),
            "chars": sum(e["chars"] for e in entries),
            "coreChars": core_chars,
            "personaChars": persona_chars,
            "chunks": sum(e["chunks"] for e in entries),
        },
    }


def render_index(manifest: dict) -> str:
    entries = manifest["files"]
    by_path = {e["path"]: e for e in entries}
    lines: list[str] = []
    lines.append("# Skill Pack 索引（自动生成，勿手改）")
    lines.append("")
    st = manifest["stats"]
    lines.append(
        f"> 包 id：`{manifest['id']}`　版本：`{manifest['version']}`　更新：`{manifest['updated']}`"
        f"　文件 {st['files']} 个 / 正文 {st['chars']} 字 / chunk {st['chunks']} 个"
    )
    lines.append("> 生成命令：`python -X utf8 tools/dev/pack_skill.py --manifest`")
    lines.append("")
    lines.append(
        f"## 一、常驻层（core，随每次请求注入，合计 {st['coreChars']} 字 / 上限 {CORE_MAX_CHARS}，软警告 {CORE_WARN_CHARS}）"
    )
    lines.append("")
    for e in entries:
        if e["path"].startswith("core/") or e["path"].startswith("persona/"):
            lines.append(f"- `{e['path']}` — {e['title']}（{e['chars']} 字）")
    lines.append("")
    lines.append("## 二、人格层（persona）")
    lines.append("")
    for e in entries:
        if e["path"].startswith("persona/"):
            lines.append(f"- `{e['path']}` — {e['title']}（{e['chars']} 字）")
    lines.append("")
    lines.append("## 三、知识层（knowledge，按需检索）")
    lines.append("")
    subjects_in_index = [s for s in ORDERED_SUBJECTS if any(e["subject"] == s for e in entries)]
    for subject in subjects_in_index:
        group = [e for e in entries if e["path"].startswith("knowledge/") and e["subject"] == subject]
        group.sort(key=lambda x: (-x["weight"], x["path"]))
        label = SUBJECT_LABELS.get(subject, subject)
        lines.append(f"### {label}（{len(group)} 篇）")
        lines.append("")
        lines.append("| 文件 | 标题 | id | 字 | chunk | 权重 |")
        lines.append("|---|---|---|---|---|---|")
        for e in group:
            rel = e["path"][len("knowledge/"):]
            lines.append(
                f"| `{rel}` | {e['title']} | `{e['id']}` | {e['chars']} | {e['chunks']} | {e['weight']} |"
            )
        lines.append("")
    lines.append("## 四、输出契约（schemas）")
    lines.append("")
    for s in manifest["schemas"]:
        lines.append(f"- `{s}`")
    lines.append("")
    lines.append("## 五、检索约定")
    lines.append("")
    lines.append("- 每篇 `##` 切一个 chunk，`chunkId = \"<文件 id>#<序号>\"`（序号从 1 开始）。")
    lines.append("- 命中方式：先按 `tags` / `title` / 关键词打分，再按 `weight` 加权；单 chunk 超过 1200 字时截断并保留小标题。")
    lines.append("- 常驻层不计入检索，永远在提示词最前面。")
    lines.append("")
    return "\n".join(lines)


def write_manifest(entries: list[dict]) -> None:
    manifest = build_manifest(entries)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    INDEX.write_text(render_index(manifest), encoding="utf-8", newline="\n")
    st = manifest["stats"]
    print(f"已生成 manifest.json / INDEX.md：文件 {st['files']} 个，正文 {st['chars']} 字，chunk {st['chunks']} 个，core {st['coreChars']} 字")
    if st["coreChars"] > CORE_MAX_CHARS:
        print(f"[ERROR] core 正文 {st['coreChars']} 字超过硬上限 {CORE_MAX_CHARS}")
    elif st["coreChars"] > CORE_WARN_CHARS:
        print(f"[WARN] core 正文 {st['coreChars']} 字超过软警告 {CORE_WARN_CHARS}")
    if st["personaChars"] > PERSONA_WARN_CHARS:
        print(f"[WARN] persona 正文 {st['personaChars']} 字超过软警告 {PERSONA_WARN_CHARS}")


def extract_refs(text: str) -> set[str]:
    refs: set[str] = set()
    # 去掉 fenced code block，避免把示例脚本文件名当成技能引用
    stripped = re.sub(r"(?ms)^```.*?^```", "", text)
    # Markdown 链接
    for target in re.findall(r"\[[^\]]*\]\(([^)\s]+)\)", stripped):
        if target.startswith(("http://", "https://", "mailto:", "#")):
            continue
        target = target.split("#")[0].strip()
        if target.endswith((".md", ".json")):
            refs.add(target)
    # 反引号与正文中出现的 .md/.json 路径
    for token in re.findall(r"[A-Za-z0-9_./*-]+\.(?:md|json)", stripped):
        if token.startswith(("http", "www.")):
            continue
        refs.add(token)
    return refs


def resolve_ref(ref: str, source_rel: str, all_files: set[str], basenames: dict[str, list[str]]) -> bool:
    if "*" in ref or ref.startswith(("http://", "https://")):
        return True
    ref = ref.strip("`\"'")
    if ref.startswith("skills/kaoyan-study-engine/"):
        ref = ref[len("skills/kaoyan-study-engine/"):]
    if ref.startswith("./"):
        ref = ref[2:]
    candidates = [ref, f"knowledge/{ref}", f"knowledge/math-shared/{ref}", f"knowledge/shared/{ref}", f"knowledge/eng1/{ref}", f"knowledge/listening/{ref}", f"knowledge/math1/{ref}", f"knowledge/math2/{ref}", f"knowledge/math3/{ref}"]
    source_dir = str(Path(source_rel).parent).replace("\\", "/")
    if source_dir and source_dir != ".":
        candidates.append(f"{source_dir}/{ref}")
    if any(c in all_files for c in candidates):
        return True
    if "/" not in ref:
        return ref in basenames
    return False


def check_refs(texts: dict[str, str], warnings: list[str], errors: list[str]) -> None:
    all_files = set(texts.keys()) | {f"schemas/{p.name}" for p in (ROOT / "schemas").glob("*.json")}
    basenames: dict[str, list[str]] = {}
    for f in all_files:
        basenames.setdefault(Path(f).name, []).append(f)
    dead: list[str] = []
    for rel, text in texts.items():
        for ref in sorted(extract_refs(text)):
            if not resolve_ref(ref, rel, all_files, basenames):
                dead.append(f"{rel} -> {ref}")
    for item in sorted(set(dead)):
        errors.append(f"死链：{item}")


def run_check() -> int:
    entries, texts, warnings, errors = scan()
    if not MANIFEST.is_file():
        errors.append("缺少 manifest.json，请先运行 --manifest")
        manifest = None
    else:
        try:
            manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"manifest.json 解析失败：{exc}")
            manifest = None
    if manifest:
        if manifest.get("format") != PACK_FORMAT or manifest.get("id") != PACK_ID:
            errors.append("manifest.json 的 format/id 不符合 ky-skill-pack/1 约定")
        m_files = manifest.get("files", [])
        m_entries = {f.get("path"): f for f in m_files}
        cur_entries = {e["path"]: e for e in entries}
        for path in sorted(set(cur_entries) - set(m_entries)):
            errors.append(f"manifest 缺少文件：{path}")
        for path in sorted(set(m_entries) - set(cur_entries)):
            errors.append(f"manifest 多出文件：{path}")
        for path in sorted(set(cur_entries) & set(m_entries)):
            m, c = m_entries[path], cur_entries[path]
            for field in ("id", "title", "subject", "mode", "weight", "sha1", "size", "chars", "chunks", "chunkMax"):
                if m.get(field) != c[field]:
                    errors.append(f"{path}: {field} 与 manifest 不一致（manifest={m.get(field)!r}，实际={c[field]!r}）")
        st = manifest.get("stats", {})
        expect_files = len(entries)
        expect_chars = sum(e["chars"] for e in entries)
        expect_chunks = sum(e["chunks"] for e in entries)
        core_chars = sum(e["chars"] for e in entries if e["path"].startswith("core/"))
        persona_chars = sum(e["chars"] for e in entries if e["path"].startswith("persona/"))
        if st.get("files") != expect_files or st.get("chars") != expect_chars or st.get("chunks") != expect_chunks:
            errors.append("manifest.json 的 stats 与当前文件统计不一致")
        if st.get("coreChars") != core_chars or st.get("personaChars") != persona_chars:
            errors.append("manifest.json 的 coreChars/personaChars 与当前文件统计不一致")
        if manifest.get("updated") != date.today().isoformat():
            warnings.append(f"manifest.json updated={manifest.get('updated')}（今日 {date.today().isoformat()}）")
        if manifest.get("limits", {}).get("coreChars") != CORE_MAX_CHARS:
            errors.append("manifest.json limits.coreChars 与脚本硬上限不一致")
    if core_chars := sum(e["chars"] for e in entries if e["path"].startswith("core/")):
        if core_chars > CORE_MAX_CHARS:
            errors.append(f"core 正文 {core_chars} 字超过硬上限 {CORE_MAX_CHARS}")
        elif core_chars > CORE_WARN_CHARS:
            warnings.append(f"core 正文 {core_chars} 字超过软警告 {CORE_WARN_CHARS}")
    persona_chars = sum(e["chars"] for e in entries if e["path"].startswith("persona/"))
    if persona_chars > PERSONA_MAX_CHARS:
        errors.append(f"persona 正文 {persona_chars} 字超过硬上限 {PERSONA_MAX_CHARS}")
    elif persona_chars > PERSONA_WARN_CHARS:
        warnings.append(f"persona 正文 {persona_chars} 字超过软警告 {PERSONA_WARN_CHARS}")
    for e in entries:
        if e["chunkMax"] > CHUNK_CHARS:
            errors.append(f"{e['path']}: chunkMax {e['chunkMax']} 超过 {CHUNK_CHARS}")
    # schemas 校验
    for p in sorted((ROOT / "schemas").glob("*.json")):
        try:
            json.loads(p.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"schemas/{p.name} 不是合法 JSON：{exc}")
    check_refs(texts, warnings, errors)

    for w in warnings:
        print(f"[WARN] {w}")
    for e in errors:
        print(f"[ERROR] {e}")
    if errors:
        print(f"校验失败：{len(errors)} 个错误，{len(warnings)} 个警告")
        return 1
    print(
        f"校验通过：文件 {len(entries)} 个，正文 {sum(e['chars'] for e in entries)} 字，"
        f"core {sum(e['chars'] for e in entries if e['path'].startswith('core/'))} 字，"
        f"persona {persona_chars} 字，{len(warnings)} 个警告"
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="考研数英全科深度学习系统技能包打包与校验")
    parser.add_argument("--manifest", action="store_true", help="重新生成 manifest.json 与 INDEX.md")
    parser.add_argument("--check", action="store_true", help="校验 manifest、预算与引用死链")
    args = parser.parse_args()
    if not args.manifest and not args.check:
        parser.print_help()
        return 0
    entries, _texts, warnings, errors = scan()
    if errors:
        for e in errors:
            print(f"[ERROR] {e}")
        return 1
    if args.manifest:
        write_manifest(entries)
    if args.check:
        return run_check()
    return 0


if __name__ == "__main__":
    sys.exit(main())
