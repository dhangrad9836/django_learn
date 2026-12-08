#!/usr/bin/env python3
"""Validate the course content before you publish it.

Checks, per document declared in content/course.js:
  * the fragment file exists
  * required structural landmarks are present
  * quiz questions have a valid answer key (a/b/c/d) and >= 3 options
  * internal links (#/c/..., #/p/...) point at something real
  * no leftover placeholders (TODO, TBD, lorem ipsum, {{...}})
  * chapter word count is in a sensible range
  * <section> tags balance

Usage:  python scripts/check_content.py [--strict]
Exit code 0 = clean, 1 = problems found.
"""

from __future__ import annotations

import html
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COURSE_JS = ROOT / "content" / "course.js"

ITEM_RE = re.compile(r'\{\s*kind:\s*"(chapter|page)",.*?id:\s*"([^"]+)",.*?title:\s*"([^"]+)"')
PLACEHOLDER_RE = re.compile(r"\b(TODO|TBD|FIXME|lorem ipsum|XXX|placeholder text)\b", re.I)
LINK_RE = re.compile(r'href="#/([cp])/([a-z0-9-]+)')
TAG_RE = re.compile(r"<[^>]+>")
CODE_BLOCK_RE = re.compile(r"<pre><code[^>]*>(.*?)</code></pre>", re.S)
RAW_TAG_IN_CODE_RE = re.compile(r"</?[a-zA-Z][a-zA-Z0-9-]*(\s[^>]*)?>")
SUSPICIOUS_ATTR_RE = re.compile(r"<[a-zA-Z][\w-]*=")

CHAPTER_MIN_WORDS = 2600
CHAPTER_MAX_WORDS = 9000
PAGE_MIN_WORDS = 700

errors: list[str] = []
warnings: list[str] = []


def strip_tags(fragment: str) -> str:
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", fragment, flags=re.S | re.I)
    text = TAG_RE.sub(" ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def parse_course() -> list[dict]:
    items = []
    for line in COURSE_JS.read_text(encoding="utf-8").splitlines():
        m = ITEM_RE.search(line)
        if m:
            items.append({"kind": m.group(1), "id": m.group(2), "title": m.group(3)})
    if not items:
        errors.append("content/course.js: could not parse any items (keep one item per line)")
    return items


def check_fragment(item: dict, raw: str, known: set[tuple[str, str]]) -> None:
    label = f'{item["kind"]}/{item["id"]}.html'
    words = len(strip_tags(raw).split())

    if PLACEHOLDER_RE.search(raw):
        errors.append(f"{label}: leftover placeholder text — {PLACEHOLDER_RE.search(raw).group(0)!r}")

    if "<article" in raw:
        errors.append(f"{label}: do not include an <article> wrapper; the app supplies it")

    if raw.count("<section") != raw.count("</section>"):
        errors.append(f"{label}: unbalanced <section> tags")

    for block in CODE_BLOCK_RE.findall(raw):
        stray = RAW_TAG_IN_CODE_RE.search(block) or SUSPICIOUS_ATTR_RE.search(block)
        if stray:
            errors.append(
                f"{label}: unescaped tag inside a code block ({stray.group(0)!r}) — use &lt; and &gt;"
            )
            break

    if "<h1" not in raw:
        errors.append(f"{label}: missing <h1>")

    if item["kind"] == "chapter":
        required = {
            'class="lesson-head"': "lesson header",
            'class="objectives"': "learning objectives block",
            'class="quiz"': "checkpoint quiz",
            'class="exercises"': "exercises section",
            'class="build"': "build-along section",
            'class="lesson-foot"': "lesson footer with the complete button",
            "data-complete": "completion button",
        }
        for needle, human in required.items():
            if needle not in raw:
                errors.append(f"{label}: missing {human} ({needle})")

        if not (CHAPTER_MIN_WORDS <= words <= CHAPTER_MAX_WORDS):
            errors.append(f"{label}: {words} words, expected {CHAPTER_MIN_WORDS}-{CHAPTER_MAX_WORDS}")

        quizzes = re.findall(r'<div class="quiz__q"([^>]*)>(.*?)</div>\s*(?=<div class="quiz__q"|</section>)', raw, re.S)
        if len(quizzes) < 3:
            errors.append(f"{label}: needs at least 3 quiz questions, found {len(quizzes)}")

        for i, (attrs, body) in enumerate(quizzes, start=1):
            answer = re.search(r'data-answer="([a-d])"', attrs)
            options = re.findall(r'class="quiz__opt"\s+data-opt="([a-d])"', body)
            if not answer:
                errors.append(f"{label}: quiz question {i} has no data-answer (a/b/c/d)")
            if len(options) < 3:
                errors.append(f"{label}: quiz question {i} has {len(options)} options, needs 3-4")
            if answer and answer.group(1) not in options:
                errors.append(f"{label}: quiz question {i} answer {answer.group(1)!r} is not an option")

        if raw.count('class="code"') < 5:
            errors.append(f"{label}: expected at least 5 code blocks, found {raw.count('class=\"code\"')}")

    else:
        if words < PAGE_MIN_WORDS:
            warnings.append(f"{label}: only {words} words")
        if 'class="lesson-head"' not in raw:
            errors.append(f"{label}: missing lesson header block")

    for kind, target in LINK_RE.findall(raw):
        if (kind, target) not in known:
            errors.append(f"{label}: broken internal link #/{kind}/{target}")


def main() -> int:
    strict = "--strict" in sys.argv
    items = parse_course()
    known = {(("c" if i["kind"] == "chapter" else "p"), i["id"]) for i in items}

    seen_ids = Counter(i["id"] for i in items)
    for dup, count in seen_ids.items():
        if count > 1:
            errors.append(f"duplicate id in course.js: {dup}")

    total_words = 0
    per_kind = Counter()
    for item in items:
        folder = "chapters" if item["kind"] == "chapter" else "pages"
        path = ROOT / "content" / folder / f'{item["id"]}.html'
        if not path.exists():
            errors.append(f'missing file: content/{folder}/{item["id"]}.html')
            continue
        raw = path.read_text(encoding="utf-8")
        total_words += len(strip_tags(raw).split())
        per_kind[item["kind"]] += 1
        check_fragment(item, raw, known)

    # orphan fragments not declared in course.js
    for folder, kind in (("chapters", "chapter"), ("pages", "page")):
        link_kind = "c" if kind == "chapter" else "p"
        for path in (ROOT / "content" / folder).glob("*.html"):
            if (link_kind, path.stem) not in known:
                warnings.append(f"orphan fragment (not in course.js): content/{folder}/{path.name}")

    print(f'documents: {per_kind["chapter"]} chapters, {per_kind["page"]} pages · ~{total_words:,} words total')

    for w in warnings:
        print(f"  warn  {w}")
    for e in errors:
        print(f"  ERROR {e}")

    if errors:
        print(f"\n{len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    if strict and warnings:
        print(f"\nstrict mode: {len(warnings)} warning(s)")
        return 1
    print(f"\nOK — {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
