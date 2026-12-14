#!/usr/bin/env python3
"""把卡片盒转换成 MkDocs 网站的源文件。

用法：
    python3 scripts/build_site.py          # 生成 _site_src/ 和 _mkdocs.gen.yml
    mkdocs build -f _mkdocs.gen.yml        # 生成网站到 _site/
    mkdocs serve -f _mkdocs.gen.yml        # 本地预览

仓库里的卡片是唯一的原稿，网站只是生成出来的阅读界面。这里只读卡片，不改卡片，
所以 Obsidian 里的 [[双链]] 写法保持不变；转换只发生在生成出来的副本里。
"""
import os
import re
import shutil
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_wiki import FIELD_NAMES, split_front_matter  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_site_src"
GEN_CONFIG = ROOT / "_mkdocs.gen.yml"
REPO_URL = "https://github.com/Uncanny4049/oss-decision-cards"

# 网站上出现的目录，按导航顺序。_templates 不上网站。
SECTIONS = [
    ("kafka", "Kafka", "Kafka 的设计决策，大多来自 KIP。"),
    ("java", "Java", "Java 的设计决策，大多来自 JEP。"),
    ("spring", "Spring 全家桶", "Spring Framework、Spring Boot 等项目的设计决策。"),
    ("go", "Go", "Go 的设计决策，大多来自 proposal 议题和设计文档。"),
    ("releases", "版本总览", "每个正式版本一张，列出这一版的全部提案和重要变化。"),
    ("hubs", "主题卡", "把不同项目里的同类问题放在一起对照。"),
    ("sources", "来源卡", "每个发布渠道一张，可靠性只在这里评一次。"),
]
SITE_FOLDERS = {folder for folder, _, _ in SECTIONS}
PROJECT_NAMES = {"kafka": "Kafka", "java": "Java", "spring": "Spring", "go": "Go"}

LINK = re.compile(r"\[\[([^\[\]|#]+)(?:\|([^\[\]]+))?\]\]")
LIST_ITEM = re.compile(r"^\s*(?:[-*+]|\d+\.)\s")


def natural_key(text):
    return [int(p) if p.isdigit() else p for p in re.split(r"(\d+)", text)]


def load_cards():
    cards = {}
    for folder in list(SITE_FOLDERS) + ["_templates"]:
        for path in sorted((ROOT / folder).glob("*.md")):
            fields, order, body = split_front_matter(path.read_text(encoding="utf-8"))
            title = (fields.get("title") or [path.stem])[0]
            cards[path.stem] = dict(folder=folder, path=path, fields=fields, order=order,
                                    body=body, title=title)
    return cards


class Linker:
    """把 [[页面|文字]] 换成相对于当前页面的普通 Markdown 链接。"""

    def __init__(self, cards):
        self.cards = cards
        self.missing = set()

    def target(self, stem, from_page):
        card = self.cards.get(stem)
        if card is None:
            return None
        if card["folder"] not in SITE_FOLDERS:
            # 模板和写卡规则不上网站，链到 GitHub 上的原文件。
            return f"{REPO_URL}/blob/main/{card['folder']}/{stem}.md"
        here = os.path.dirname(from_page)
        return os.path.relpath(f"{card['folder']}/{stem}.md", here or ".").replace(os.sep, "/")

    def convert(self, text, from_page):
        parts = re.split(r"(`[^`]*`)", text)
        for i, part in enumerate(parts):
            if part.startswith("`"):
                continue

            def repl(m):
                stem = m.group(1).strip()
                label = (m.group(2) or stem).strip()
                url = self.target(stem, from_page)
                if url is None:
                    self.missing.add((from_page, stem))
                    return label
                return f"[{label}](<{url}>)"

            parts[i] = LINK.sub(repl, part)
        return "".join(parts)


def fix_lists(text):
    """Obsidian 允许段落后面紧跟列表，Python-Markdown 要求中间空一行，这里补上空行。"""
    out, fence, prev = [], False, ""
    for line in text.split("\n"):
        if line.lstrip().startswith(("```", "~~~")):
            fence = not fence
        if (not fence and LIST_ITEM.match(line) and prev.strip()
                and not LIST_ITEM.match(prev) and not prev.startswith("#")):
            out.append("")
        out.append(line)
        prev = line
    return "\n".join(out)


def info_block(card):
    lines = []
    for key in card["order"]:
        if key == "title":
            continue
        values = [v for v in card["fields"].get(key, []) if v]
        if not values:
            continue
        name = FIELD_NAMES.get(key, key)
        if key == "project":
            values = [PROJECT_NAMES.get(v, v) for v in values]
        lines.append(f"- **{name}：** " + "、".join(values).replace("、（", "（"))
    return "\n".join(lines)


def card_page(stem, card):
    body = card["body"].lstrip("\n")
    info = info_block(card)
    lines = body.split("\n")
    if lines and lines[0].startswith("# "):
        head, rest = lines[0], "\n".join(lines[1:]).lstrip("\n")
    else:
        head, rest = f"# {card['title']}", body
    if info:
        info = '!!! info "卡片信息"\n\n' + "\n".join("    " + l for l in info.split("\n"))
        page = f"{head}\n\n{info}\n\n{rest}"
    else:
        page = f"{head}\n\n{rest}"
    source = f"{REPO_URL}/blob/main/{card['folder']}/{stem}.md"
    page = page.rstrip("\n") + f"\n\n---\n\n<small>原稿：[{card['folder']}/{stem}.md]({source})</small>\n"
    return fix_lists(page)


def nav_label(stem, folder):
    if folder == "hubs":
        return stem.removeprefix("主题-")
    if folder == "sources":
        return stem.removeprefix("来源-").replace("-", " ", 1)
    if folder == "spring":
        return stem.replace("-", " ")
    return stem


def section_page(folder, name, intro, stems, cards):
    lines = [f"# {name}", "", intro, ""]
    if folder in ("releases", "sources"):
        groups = {}
        for stem in stems:
            project = (cards[stem]["fields"].get("project") or [""])[0]
            if not project:
                project = stem.removeprefix("来源-").split("-")[0].lower()
            groups.setdefault(project, []).append(stem)
        for project, group in groups.items():
            lines += [f"## {PROJECT_NAMES.get(project, project)}", ""]
            lines += [f"- [{cards[s]['title']}](<{s}.md>)" for s in group]
            lines.append("")
    else:
        for stem in stems:
            status = (cards[stem]["fields"].get("status") or [""])[0]
            suffix = f"（{status}）" if status else ""
            lines.append(f"- [{cards[stem]['title']}](<{stem}.md>){suffix}")
    return "\n".join(lines) + "\n"


def home_page(linker):
    text = (ROOT / "README.md").read_text(encoding="utf-8")
    text = text.replace(
        "用 Obsidian 打开这个文件夹即可阅读，卡片之间用 `[[双链]]` 连接",
        "这个网站由仓库里的卡片自动生成，可以直接点链接阅读、用右上角搜索；"
        "也可以用 Obsidian 打开仓库，卡片之间用 `[[双链]]` 连接")
    text = text.replace("GitHub 网页上双链不会变成可点的链接，建议在 Obsidian 里看。", "")
    return fix_lists(linker.convert(text, "index.md"))


def main():
    cards = load_cards()
    linker = Linker(cards)
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    nav = [{"首页": "index.md"}]
    for folder, name, intro in SECTIONS:
        stems = sorted((s for s, c in cards.items() if c["folder"] == folder), key=natural_key)
        if not stems:
            continue
        (OUT / folder).mkdir()
        (OUT / folder / "index.md").write_text(
            section_page(folder, name, intro, stems, cards), encoding="utf-8")
        entries = [f"{folder}/index.md"]
        for stem in stems:
            page = f"{folder}/{stem}.md"
            (OUT / page).write_text(linker.convert(card_page(stem, cards[stem]), page),
                                    encoding="utf-8")
            entries.append({nav_label(stem, folder): page})
        nav.append({f"{name}（{len(stems)}）": entries})

    (OUT / "index.md").write_text(home_page(linker), encoding="utf-8")

    config = {
        "INHERIT": "mkdocs.yml",
        "docs_dir": OUT.name,
        "site_dir": "_site",
        "nav": nav,
    }
    GEN_CONFIG.write_text(
        "# 由 scripts/build_site.py 生成，不要手改。\n"
        + yaml.safe_dump(config, allow_unicode=True, sort_keys=False),
        encoding="utf-8")

    for page, stem in sorted(linker.missing):
        print(f"提示：{page} 里的 [[{stem}]] 找不到对应卡片，已显示为普通文字", file=sys.stderr)
    count = sum(1 for _ in OUT.rglob("*.md"))
    print(f"生成了 {count} 个页面，输出到 {OUT.name}/，配置在 {GEN_CONFIG.name}")


if __name__ == "__main__":
    main()
