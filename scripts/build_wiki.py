#!/usr/bin/env python3
"""把卡片盒转换成 GitHub Wiki 页面。

用法：python3 scripts/build_wiki.py 输出目录
仓库里的卡片是唯一的原稿，Wiki 只是生成出来的阅读界面，不要直接在 Wiki 上改。
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOLDERS = ["kafka", "java", "spring", "go", "releases", "hubs", "sources", "_templates"]
PROJECTS = [("kafka", "Kafka"), ("java", "Java"), ("spring", "Spring 全家桶"), ("go", "Go")]
FIELD_NAMES = {
    "type": "类型", "project": "项目", "id": "编号", "status": "状态", "proposed": "提出",
    "decided": "决定", "versions": "版本", "version": "版本", "released": "发布日期",
    "topics": "主题", "sources": "来源", "rating": "评级", "recorded": "写卡日期",
    "review_after": "复查时间", "publisher": "发布方", "kind": "渠道类型", "reliability": "可靠性",
}
LINK = re.compile(r"\[\[([^\[\]|#]+)(?:\|([^\[\]]+))?\]\]")


def convert_links(text):
    """Obsidian 写法 [[页面|文字]] 改成 GitHub Wiki 写法 [[文字|页面]]；行内代码里的不动。"""
    parts = re.split(r"(`[^`]*`)", text)
    for i, part in enumerate(parts):
        if part.startswith("`"):
            continue
        parts[i] = LINK.sub(
            lambda m: f"[[{m.group(2).strip()}|{m.group(1).strip()}]]" if m.group(2) else f"[[{m.group(1).strip()}]]",
            part,
        )
    return "".join(parts)


def split_front_matter(text):
    if not text.startswith("---\n"):
        return {}, [], text
    end = text.find("\n---\n", 4)
    if end < 0:
        return {}, [], text
    block, body = text[4:end], text[end + 5:]
    fields, order, key = {}, [], None
    for line in block.split("\n"):
        item = re.match(r"^\s+-\s+(.*)$", line)
        if item and key:
            fields[key].append(item.group(1).strip().strip('"'))
            continue
        kv = re.match(r"^([A-Za-z_]+):\s*(.*)$", line)
        if kv:
            key = kv.group(1)
            value = kv.group(2)
            comment = ""
            if "#" in value and not value.strip().startswith('"'):
                value, comment = value.split("#", 1)
            value = value.strip().strip('"')
            fields[key] = [value] if value else []
            if comment.strip():
                fields[key].append("（" + comment.strip() + "）")
            order.append(key)
    return fields, order, body


def info_block(fields, order):
    lines = []
    for key in order:
        if key in ("title",):
            continue
        values = [v for v in fields.get(key, []) if v]
        if not values:
            continue
        name = FIELD_NAMES.get(key, key)
        lines.append(f"- **{name}：** " + "、".join(values).replace("、（", "（"))
    return "\n".join(lines)


def load_cards():
    cards = {}
    for folder in FOLDERS:
        for path in sorted((ROOT / folder).glob("*.md")):
            text = path.read_text(encoding="utf-8")
            fields, order, body = split_front_matter(text)
            title = (fields.get("title") or [path.stem])[0]
            cards[path.stem] = dict(folder=folder, fields=fields, order=order, body=body, title=title)
    return cards


def page_for_card(card):
    body = card["body"].lstrip("\n")
    info = info_block(card["fields"], card["order"])
    if info:
        lines = body.split("\n")
        if lines and lines[0].startswith("# "):
            body = lines[0] + "\n\n" + info + "\n\n" + "\n".join(lines[1:]).lstrip("\n")
        else:
            body = info + "\n\n" + body
    return convert_links(body)


def sidebar(cards):
    out = ["**[[首页|Home]]**", ""]

    def section(name, stems):
        out.append(f"**{name}**")
        for stem in stems:
            out.append(f"- [[{stem}]]")
        out.append("")

    for folder, name in PROJECTS:
        section(f"{name}（{sum(1 for c in cards.values() if c['folder'] == folder)}）",
                [s for s, c in cards.items() if c["folder"] == folder])
    section("版本总览", [s for s, c in cards.items() if c["folder"] == "releases"])
    hubs = [s for s, c in cards.items() if c["folder"] == "hubs"]
    out.append("**主题卡**")
    out += [f"- [[{s.removeprefix('主题-')}|{s}]]" for s in hubs]
    out += ["", "**其他**", "- [[来源卡|来源卡一览]]", "- [[写卡规则]]", "- [[模板|模板一览]]"]
    return "\n".join(out) + "\n"


def list_page(title, intro, stems, cards):
    lines = [f"# {title}", "", intro, ""]
    for stem in stems:
        lines.append(f"- [[{cards[stem]['title']}|{stem}]]")
    return "\n".join(lines) + "\n"


def main():
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "_wiki_out")
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.md"):
        old.unlink()
    cards = load_cards()
    for stem, card in cards.items():
        if card["folder"] == "_templates" and stem.endswith("模板"):
            raw = (ROOT / "_templates" / f"{stem}.md").read_text(encoding="utf-8")
            page = f"# {stem}\n\n新写卡片时复制下面的内容。\n\n````markdown\n{raw}````\n"
        else:
            page = page_for_card(card)
        (out / f"{stem}.md").write_text(page, encoding="utf-8")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    note = ("> 这个 Wiki 由仓库里的卡片自动生成，每次推送到 main 都会更新。"
            "要改内容请改仓库里的卡片，直接在 Wiki 上改的内容下次同步时会被覆盖。\n\n")
    readme = readme.replace("用 Obsidian 打开这个文件夹即可阅读，卡片之间用 `[[双链]]` 连接",
                            "在这个 Wiki 里可以直接点链接阅读；也可以用 Obsidian 打开仓库，卡片之间用 `[[双链]]` 连接")
    readme = readme.replace("GitHub 网页上双链不会变成可点的链接，建议在 Obsidian 里看。", "")
    lines = readme.split("\n")
    lines.insert(1, "\n" + note.rstrip("\n"))
    (out / "Home.md").write_text(convert_links("\n".join(lines)), encoding="utf-8")
    (out / "_Sidebar.md").write_text(sidebar(cards), encoding="utf-8")
    (out / "来源卡.md").write_text(list_page(
        "来源卡一览", "每个发布渠道一张，可靠性只在这里评一次。",
        [s for s, c in cards.items() if c["folder"] == "sources"], cards), encoding="utf-8")
    (out / "模板.md").write_text(list_page(
        "模板一览", "新写卡片时照着这些模板来。",
        [s for s, c in cards.items() if c["folder"] == "_templates"], cards), encoding="utf-8")
    (out / "_Footer.md").write_text(
        "本页由 [oss-decision-cards](https://github.com/Uncanny4049/oss-decision-cards) 仓库里的卡片自动生成。\n",
        encoding="utf-8")
    print(f"生成了 {len(list(out.glob('*.md')))} 个页面，输出到 {out}")


if __name__ == "__main__":
    main()
