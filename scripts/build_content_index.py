#!/usr/bin/env python3
"""Build content/search.json from the chapter and page fragments.

Usage:  python scripts/build_content_index.py
The site fetches this JSON for the Ctrl-K palette. Re-run after editing content.
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COURSE_JS = ROOT / "content" / "course.js"
OUT = ROOT / "content" / "search.json"

ITEM_RE = re.compile(r'\{\s*kind:\s*"(chapter|page)",.*?id:\s*"([^"]+)",.*?title:\s*"([^"]+)"')
SUMMARY_RE = re.compile(r'summary:\s*"([^"]*)"')

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
HEADING_RE = re.compile(r"<h([23])([^>]*)>(.*?)</h\1>", re.S | re.I)
ID_RE = re.compile(r'id="([^"]+)"')


def strip_tags(fragment: str) -> str:
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", fragment, flags=re.S | re.I)
    text = re.sub(r"<br\s*/?>", " ", text, flags=re.I)
    text = TAG_RE.sub(" ", text)
    text = html.unescape(text)
    return WS_RE.sub(" ", text).strip()


def slugify(value: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", value.lower())).strip("-")


def parse_course() -> list[dict]:
    items: list[dict] = []
    for line in COURSE_JS.read_text(encoding="utf-8").splitlines():
        m = ITEM_RE.search(line)
        if not m:
            continue
        summary = SUMMARY_RE.search(line)
        items.append(
            {
                "kind": m.group(1),
                "id": m.group(2),
                "title": m.group(3),
                "summary": summary.group(1) if summary else "",
            }
        )
    return items


def load_fragment(kind: str, item_id: str) -> str | None:
    folder = "chapters" if kind == "chapter" else "pages"
    path = ROOT / "content" / folder / f"{item_id}.html"
    return path.read_text(encoding="utf-8") if path.exists() else None


def main() -> int:
    entries = []
    missing = []
    for item in parse_course():
        raw = load_fragment(item["kind"], item["id"])
        if raw is None:
            missing.append(f'{item["kind"]}/{item["id"]}.html')
            continue

        title = item["title"]
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", raw, re.S)
        if h1:
            title = strip_tags(h1.group(1)) or title

        sections = []
        matches = list(HEADING_RE.finditer(raw))
        for i, m in enumerate(matches):
            text = strip_tags(m.group(3)).rstrip("#").strip()
            if not text:
                continue
            id_match = ID_RE.search(m.group(2))
            anchor = id_match.group(1) if id_match else slugify(text)
            end = matches[i + 1].start() if i + 1 < len(matches) else len(raw)
            body = strip_tags(raw[m.end():end])[:420]
            sections.append({"h": text, "anchor": anchor, "text": body})

        entries.append(
            {
                "id": item["id"],
                "kind": item["kind"],
                "url": f'#/{"c" if item["kind"] == "chapter" else "p"}/{item["id"]}',
                "title": title,
                "summary": item["summary"],
                "sections": sections,
            }
        )

    payload = {"generated": "scripts/build_content_index.py", "count": len(entries), "entries": entries}
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f'indexed {len(entries)} documents -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.1f} KB)')
    if missing:
        print("missing fragments:")
        for m in missing:
            print("  -", m)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
