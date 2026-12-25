#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
data/ -> Typst 《摘星手册》PDF 工程生成器

功能：
1. 读取 data/ 下的规范数据（courses.json, reviews/, articles/, resources.json）。
2. 复制仓库内置静态模板 handbook/template/（lib/, book_local/, configuration/, images/, vendor/, body/front/）
   与 data/assets/images/ 到输出构建目录 handbook/dist/（不依赖任何外部兄弟目录）。
3. 模板源码（star.typ, star-theme.typ, preface.typ, committee_list.typ 等）直接位于 handbook/template/，所见即所得维护。
4. 自动按课程代码生成全量活跃课程（有评价独立成章、仅收录资料课程合并为紧凑速查）、
   全部学习/备考/对外交流文章（4 Part 结构：专业课程 / 公共课程 / 学习与备考 / 对外交流）、
   通用自学资料索引、附录 A 资料索引（短链排版防溢出 + 双向跳转全闭环）、
   附录 B 出处与致谢（按 sourceType 精准归属 + 资料贡献者致谢），以及 main.typ 与离线 build.py。
5. 默认不改写作者观点与措辞；仅做结构化元信息归一化、版式增强与 Markdown -> Typst 语法安全转译。
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import shutil
import subprocess
import sys
from typing import Any

import yaml
from PIL import Image

ROOT_DIR = pathlib.Path(__file__).resolve().parent
REPO_DIR = ROOT_DIR.parent
TEMPLATE_DIR = REPO_DIR / "handbook" / "template"
FONTS_DIR = REPO_DIR / "handbook" / "fonts"
DEFAULT_OUT_DIR = REPO_DIR / "handbook" / "dist"

# ---------------------------------------------------------------------------
# 1. Canonical Course Ordering & Group Assignment
# ---------------------------------------------------------------------------

PART1_GROUPS: list[tuple[str, list[str]]] = [
    (
        "专业基础课程",
        [
            "EE2004F", "EE2005F", "EE2006F",
            "101C0300", "101C0320", "101C0310", "101C0331",
        ],
    ),
    (
        "专业必修课程",
        [
            "BME2001M", "BME3001M", "BME3003M", "BME3035M",
            "15120501", "BME3010M", "BME3004M", "BME3005M",
            "MED5075M", "MED2303M", "PSY3005M",
        ],
    ),
    (
        "专业方向与选修课程",
        [
            "15192041", "BME3008M", "BME3009M", "BME3037M",
            "BME3019M", "BME3020M", "BME3024M", "BME2006M",
            "BME3006M", "BME3012M", "BME3022M", "BME3021M",
            "BME3025M", "BME3028M", "15120131", "15120290",
            "15120310", "15120740", "BME3026M", "BME3023M",
            "BME3029M", "BME4003M", "BME3038M",
        ],
    ),
    (
        "实践教学环节",
        [
            "BME2008M", "BME2007M", "BME3015M2", "BME3042M",
        ],
    ),
]

PART2_GROUPS: list[tuple[str, list[str]]] = [
    (
        "通识与基础课程",
        [
            "PHY2005G", "MATH1135G", "MATH1136G", "MATH1232G",
            "MATH1138F", "MATH2432F", "MATH2131F",
            "PHY1001G", "PHY2001G",
            "CS1001G", "CS1002G", "211G0260", "CS1006G", "CS1241G",
            "CHEM1003G", "CHEM1006G",
            "071T0010", "071T0020",
            "081C0251", "ME1001F",
        ],
    ),
    (
        "思政课程",
        [
            "MARX2004G", "MARX1003G", "MARX3001G", "MARX1001G",
            "MARX2002G", "MARX1002G", "ECON2001G", "MARX2003G",
            "EDU2001G",
            "ADMN1002G", "MARX1004G",
        ],
    ),
    (
        "体育课程",
        [
            "481E0030", "481E0040",
            "PPAE0065G", "PPAE0024G", "PPAE0039G", "PPAE0018G",
            "PPAE0048G", "PPAE0049G", "PPAE1100G", "PPAE0053G",
            "PPAE0067G", "PPAE0029G", "PPAE2002GZ", "PPAE0061G",
            "PPAE0070G", "PPAE0035G", "PPAE0059G", "PPAE0031G",
            "PPAE0002G", "PPAE0006G", "PPAE0041G", "PPAE0054G", "PPAE0051G",
        ],
    ),
    (
        "外语课程",
        [
            "SIS1001G", "SIS1002G", "051F0040", "SIS1099G", "051F0220",
            "051F0690", "051F0680", "051F0660", "051F0670",
            "051F0310", "051F0520", "051F0490", "051F0460", "SIS1025G",
        ],
    ),
    (
        "其他通识与交叉选修",
        [
            "031P0010", "U71P0010", "031P0020", "U71P0020", "361P0040",
            "211C0020", "85120030", "66120060", "67120170", "84120010",
            "86120071", "86120170", "ISEE0700G", "EE0700G",
        ],
    ),
]

PART3_STUDY_EXAM_ORDER = [
    "notes-method",
    "exam-gre",
    "exam-ielts",
    "exam-toefl",
    "exam-jlpt",
    "exam-water",
    "exam-water-exempt",
    "exam-fitness",
]
PART4_EXCHANGE_ORDER = [
    "sensus-2026",
    "trusense-2026-instrument",
    "nus-2026",
    "bu-photonics-2026",
    "polyu-2026-jax",
    "ucb-summer-aprde",
    "zju-cbeis-nus-hk-reimburse",
    "bme-23-four-exchanges",
    "zju-nus-2024",
    "singapore-sutd-2025",
    "harvard-fnndsc-2024",
    "oxford-opp-2024",
    "hong-kong-2024",
]

RESOURCE_CATEGORY_LABELS = {
    "STUDY_NOTES": "笔记 / 资料",
    "PAST_EXAMS": "历年卷 / 真题",
    "LAB_GUIDE": "实验 / 报告",
    "SLIDES_SYLLABUS": "课件 / 讲义",
    "CC98_LINK": "原帖 / 攻略",
    "OTHER": "工具 / 其他",
}

# ---------------------------------------------------------------------------
# 2. Typst Escaping & Formatting Helpers
# ---------------------------------------------------------------------------


def typ_str(s: str) -> str:
    """Escape a Python string into a Typst double-quoted string literal."""
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n") + '"'


def typ_escape_plain(text: str) -> str:
    """Escape arbitrary plain prose for Typst markup mode (inside [...])."""
    out: list[str] = []
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        # Avoid Typst line/block comments // and /*
        if ch == "/" and i + 1 < n and text[i + 1] in ("/", "*"):
            out.append("\\/")
            i += 1
            continue
        if ch in ("\\", "#", "*", "_", "$", "@", "<", ">", "~", "`", "[", "]"):
            out.append("\\" + ch)
        else:
            out.append(ch)
        i += 1
    res = "".join(out)
    # Prevent accidental Typst heading/list/term-list syntax at start of a line
    if res.startswith(("=", "+ ", "- ", "/ ")):
        res = "\\" + res
    # Prevent accidental numbered list on years like "2026. ..." in plain prose
    if re.match(r"^\d+\.\s+", res):
        res = re.sub(r"^(\d+)\.(\s+)", r"\1\\.\2", res)
    return res


def typ_content(text: str) -> str:
    """Wrap plain text as Typst content `[...]` safely."""
    return "[" + typ_escape_plain(text) + "]"


def typ_table_author(text: str) -> str:
    """Wrap author name for Appendix A narrow column with clean Typst break opportunities (#sym.zws;)."""
    tokens = re.split(r"(?<=[@_/／\-])", text)
    chunks: list[str] = []
    for tok in tokens:
        if not tok:
            continue
        # Only split truly long unbroken ASCII runs (>12 chars)
        sub = re.split(r"(?<=[A-Za-z0-9]{10})(?=[A-Za-z0-9]{3,})", tok)
        for piece in sub:
            if piece:
                chunks.append(typ_escape_plain(piece))
    return "[" + "#sym.zws;".join(chunks) + "]"


def typ_term_content(text: str) -> str:
    """Format multi-cohort recommendedTerm cleanly on separate lines so '2026级' never splits."""
    if "／2026级：" in text:
        p1, p2 = text.split("／2026级：", 1)
        return f"[{typ_escape_plain(p1)} \\ {typ_escape_plain('2026级：' + p2)}]"
    return typ_content(text)


# Regex for genuine short inline Typst math expressions present in unified data
# (e.g. $3 sigma$, $plus.minus 1$, $N$, $p$, $e$, $cos$, $S$, $U$, $Q$, $F$)
# Excludes USD prices like $25, $7,200, $5,319.88 (no letters or contains comma).
_INLINE_MATH_RE = re.compile(r"\$([A-Za-z0-9_. +\-\/()]{1,28})\$")


def _is_real_typst_math(inner: str) -> bool:
    if not inner or inner.strip() != inner:
        return False
    if "," in inner:
        return False
    # Must contain at least one ASCII letter (eliminates pure numbers/prices)
    if not re.search(r"[A-Za-z]", inner):
        return False
    # Avoid matching accidentally across two USD amounts like "$25 ... $350"
    if len(inner.split()) > 3:
        return False
    return True


_INLINE_TOKEN_RE = re.compile(
    r"(?P<code>`[^`\n]+`)"
    r"|(?P<mdlink>\[(?P<ltext>[^\]]+)\]\((?P<lurl>https?://[^)\s]+)\))"
    r"|(?P<bold>\*{2,4}(?P<btext>[^*\n]+?)\*{2,4})"
    r"|(?P<math>\$(?P<mtext>[A-Za-z0-9_. +\-\/()]{1,28})\$)"
    r"|(?P<url>https?://[^\s<>\"'\]），。；、！？【】]+)"
)


def convert_inline(text: str, is_list_or_heading: bool = False) -> str:
    """Convert inline Markdown (code, links, bold, inline Typst math, bare URLs) to Typst markup."""
    parts: list[str] = []
    pos = 0
    for m in _INLINE_TOKEN_RE.finditer(text):
        start, end = m.span()
        if start > pos:
            seg = text[pos:start]
            parts.append(_escape_inline_segment(seg, at_line_start=(pos == 0 and not is_list_or_heading)))

        kind = m.lastgroup
        if kind == "code":
            raw_inner = m.group("code")[1:-1]
            # Use raw literal safely
            if "`" not in raw_inner:
                parts.append(f"`{raw_inner}`")
            else:
                parts.append(f"#raw({typ_str(raw_inner)})")
        elif kind == "mdlink":
            ltext = m.group("ltext")
            lurl = m.group("lurl")
            parts.append(f"#link({typ_str(lurl)})[{convert_inline(ltext, is_list_or_heading=True)}]")
        elif kind == "bold":
            btext = m.group("btext")
            parts.append(f"#strong[{convert_inline(btext, is_list_or_heading=True)}]")
        elif kind == "math":
            mtext = m.group("mtext")
            if _is_real_typst_math(mtext):
                parts.append(f"${mtext}$")
            else:
                # Re-process without treating as math: escape leading $ and advance by 1
                parts.append("\\$")
                pos = start + 1
                continue
        elif kind == "url":
            url = m.group("url")
            # Trim unmatched trailing ASCII punctuation like ), ., ;, ,
            trail = ""
            while url and url[-1] in (".", ",", ";", ":", "!", "?", ")"):
                if url[-1] == ")" and url.count("(") >= url.count(")"):
                    break
                trail = url[-1] + trail
                url = url[:-1]
            parts.append(f"#link({typ_str(url)})[{typ_escape_plain(url)}]")
            if trail:
                parts.append(_escape_inline_segment(trail, at_line_start=False))
        pos = end

    if pos < len(text):
        parts.append(_escape_inline_segment(text[pos:], at_line_start=(pos == 0 and not is_list_or_heading)))

    return "".join(parts)


def _escape_inline_segment(seg: str, at_line_start: bool) -> str:
    out: list[str] = []
    i = 0
    n = len(seg)
    while i < n:
        ch = seg[i]
        if ch == "/" and i + 1 < n and seg[i + 1] in ("/", "*"):
            out.append("\\/")
            i += 1
            continue
        if ch in ("\\", "#", "*", "_", "$", "@", "<", ">", "~", "`", "[", "]"):
            out.append("\\" + ch)
        else:
            out.append(ch)
        i += 1
    res = "".join(out)
    if at_line_start:
        if res.startswith(("=", "+ ", "- ", "/ ")):
            res = "\\" + res
        elif re.match(r"^\d+\.\s+", res):
            res = re.sub(r"^(\d+)\.(\s+)", r"\1\\.\2", res)
    return res


# ---------------------------------------------------------------------------
# 3. Markdown -> Typst Block Converter
# ---------------------------------------------------------------------------

_IMG_LINE_RE = re.compile(r"^!\[([^\]]*)\]\(([^)]+)\)\s*$")
_HEADING_RE = re.compile(r"^(#{2,4})\s+(.+?)\s*$")
_UL_RE = re.compile(r"^(\s*)[-*]\s+(.+)$")
_OL_RE = re.compile(r"^(\s*)(\d+)\.\s+(.+)$")
_BQ_RE = re.compile(r"^>\s?(.*)$")
_TABLE_SEP_RE = re.compile(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$")

# Matches PHY2005G 大物实验 individual experiment header lines like:
# 【必做】   **分光计的调整和使用**　杨瀚城老师　84/90
# **弗兰克赫兹实验**　史明老师　95/100
_EXP_ITEM_RE = re.compile(
    r"^(?:【必做】\s*)?\*\*[^*]+\*\*(?:[\s\u3000]+.+)?\d+(?:\.\d+)?/\d+\s*$"
)


def _get_image_ratio(img_rel: str, img_root: pathlib.Path) -> float:
    rel = img_rel.lstrip("/")
    if rel.startswith("images/"):
        rel = rel[len("images/"):]
    p = img_root / rel
    if p.exists():
        try:
            with Image.open(p) as im:
                w, h = im.size
                if h > 0:
                    return w / h
        except Exception:
            pass
    return 1.33


def _render_image_group(
    imgs: list[tuple[str, str]],
    img_root: pathlib.Path,
) -> str:
    """Render 1 or more consecutive images cleanly without page overflow."""
    # Wide dense tables (fitness scoring charts) and wide webpage screenshots should be standalone
    full_width_names = {
        "fitness-04a.png", "fitness-04b-male.png", "fitness-04c-female.png",
        "fitness-04d-bonus.png", "fitness-11.png", "fitness-12.png",
        "notes-method-01.png", "notes-method-02.png", "notes-method-03.png",
        "trusense-01.png",
    }

    def _single(cap: str, rel: str) -> str:
        tpath = "/" + rel.lstrip("/")
        fname = pathlib.Path(rel).name
        ratio = _get_image_ratio(rel, img_root)
        if fname in full_width_names:
            w_arg = "width: 94%" if ratio >= 1.0 else "width: 84%"
            img_expr = f"image({typ_str(tpath)}, {w_arg})"
        elif ratio < 0.85:
            # Portrait screenshot: cap height so it never overflows page
            img_expr = f"image({typ_str(tpath)}, height: 245pt)"
        elif ratio < 1.15:
            img_expr = f"image({typ_str(tpath)}, width: 72%)"
        else:
            img_expr = f"image({typ_str(tpath)}, width: 86%)"
        cap_arg = f"caption: [{convert_inline(cap, is_list_or_heading=True)}]" if cap.strip() else "caption: none"
        return f"#photo(\n  {img_expr},\n  {cap_arg},\n)"

    # If any image in the group is a dense scoring table / wide webpage screenshot, render individually
    if len(imgs) == 1 or any(pathlib.Path(rel).name in full_width_names for _, rel in imgs):
        return "\n\n".join(_single(cap, rel) for cap, rel in imgs)

    # Side-by-side grid for 2 or 3 consecutive non-table images (align top; wrap box tightly around image to prevent white letterbox bars)
    if len(imgs) in (2, 3):
        ratios = [_get_image_ratio(rel, img_root) for _, rel in imgs]
        weights = [max(0.65, min(1.5, r)) for r in ratios]
        col_spec = "(" + ", ".join(f"{w:.2f}fr" for w in weights) + ")"
        max_h = "190pt" if len(imgs) == 2 else "148pt"
        cells: list[str] = []
        for (cap, rel), ratio in zip(imgs, ratios):
            tpath = "/" + rel.lstrip("/")
            img_expr = (
                f"image({typ_str(tpath)}, width: 100%)"
                if ratio >= 1.25
                else f"image({typ_str(tpath)}, height: {max_h})"
            )
            cell_lines = [
                "  [",
                f"    #box(radius: 5pt, clip: true, stroke: 0.5pt + hair, {img_expr})",
            ]
            if cap.strip():
                cell_lines.append("    #v(-0.25em)")
                cell_lines.append(
                    f"    #text(size: 8.5pt, fill: ink-soft)[#sparkle(size: 5.5pt) #h(0.2em) {convert_inline(cap, is_list_or_heading=True)}]"
                )
            cell_lines.append("  ],")
            cells.append("\n".join(cell_lines))
        return (
            "#block(width: 100%, above: 1em, below: 1.2em, breakable: false, grid(\n"
            f"  columns: {col_spec},\n"
            "  column-gutter: 10pt,\n"
            "  align: top + center,\n"
            + "\n".join(cells)
            + "\n))"
        )

    return "\n\n".join(_single(cap, rel) for cap, rel in imgs)


def _split_md_table_row(line: str) -> list[str]:
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [c.strip() for c in s.split("|")]


def _render_md_table(header_line: str, body_lines: list[str]) -> str:
    headers = _split_md_table_row(header_line)
    ncols = len(headers)
    rows = [_split_md_table_row(ln) for ln in body_lines]
    # Compute smart column widths based on max text length per column
    max_lens = [len(h) for h in headers]
    for r in rows:
        for idx in range(min(ncols, len(r))):
            max_lens[idx] = max(max_lens[idx], len(r[idx]))
    cols: list[str] = []
    for ml in max_lens:
        if ml <= 8:
            cols.append("auto")
        else:
            cols.append("1fr")
    if all(c == "auto" for c in cols):
        cols[-1] = "1fr"
    col_spec = "(" + ", ".join(cols) + ")"
    header_spec = "(" + ", ".join(f"[{convert_inline(h, is_list_or_heading=True)}]" for h in headers) + (",)" if ncols == 1 else ")")
    out = [
        "#block(above: 0.9em, below: 1.0em, ruled-table(",
        f"  columns: {col_spec},",
        "  align: left + horizon,",
        f"  header: {header_spec},",
    ]
    for r in rows:
        padded = r + [""] * (ncols - len(r))
        cells = ", ".join(f"[{convert_inline(c, is_list_or_heading=True)}]" for c in padded[:ncols])
        out.append(f"  {cells},")
    out.append("))")
    return "\n".join(out)


def markdown_to_typst(
    body: str,
    heading_base: int,
    img_root: pathlib.Path,
) -> str:
    """
    Convert unified Markdown body to Typst markup.
    - heading_base=3 inside course review #thread (## -> depth 3 star node, ### -> depth 4, #### -> #sub-label)
    - heading_base=2 inside study/exchange articles (## -> depth 2 ruled section, ### -> depth 3 blue, #### -> depth 4)
    """
    lines = body.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    blocks: list[str] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        # Skip blank lines
        if not stripped:
            i += 1
            continue

        # 1. Headings ## / ### / ####
        hm = _HEADING_RE.match(stripped)
        if hm:
            hashes, htext = hm.group(1), hm.group(2)
            md_level = len(hashes)  # 2, 3, or 4
            typ_depth = heading_base + (md_level - 2)
            conv_h = convert_inline(htext, is_list_or_heading=True)
            if typ_depth <= 4:
                eqs = "=" * typ_depth
                blocks.append(f"{eqs} {conv_h}")
            else:
                blocks.append(f"#sub-label[{conv_h}]")
            i += 1
            continue

        # 2. Standalone image (possibly consecutive images separated by blank lines)
        im = _IMG_LINE_RE.match(stripped)
        if im:
            imgs: list[tuple[str, str]] = [(im.group(1), im.group(2))]
            j = i + 1
            while j < n:
                # Look ahead past blank lines for another standalone image
                k = j
                while k < n and not lines[k].strip():
                    k += 1
                if k < n:
                    im2 = _IMG_LINE_RE.match(lines[k].strip())
                    if im2:
                        imgs.append((im2.group(1), im2.group(2)))
                        j = k + 1
                        continue
                break
            blocks.append(_render_image_group(imgs, img_root))
            i = j
            continue

        # 3. GFM Table
        if "|" in stripped and i + 1 < n and _TABLE_SEP_RE.match(lines[i + 1].strip()):
            header_line = lines[i]
            j = i + 2
            body_rows: list[str] = []
            while j < n and lines[j].strip() and "|" in lines[j]:
                body_rows.append(lines[j])
                j += 1
            blocks.append(_render_md_table(header_line, body_rows))
            i = j
            continue

        # 4. Blockquote (> ...) including GitHub-style alert callouts (> [!WARNING] / [!NOTE] / [!TIP])
        bm = _BQ_RE.match(stripped)
        if bm:
            bq_lines: list[str] = []
            j = i
            while j < n:
                bm2 = _BQ_RE.match(lines[j].strip())
                if bm2:
                    bq_lines.append(bm2.group(1))
                    j += 1
                else:
                    break
            alert_m = re.match(r"^\[!(WARNING|NOTE|TIP|IMPORTANT)\]\s*(.*)$", bq_lines[0].strip()) if bq_lines else None
            if alert_m:
                akind = alert_m.group(1)
                atitle = alert_m.group(2).strip()
                rest_lines = [ln for ln in bq_lines[1:] if ln.strip()]
                inner = " \\\n  ".join(convert_inline(ln, is_list_or_heading=False) for ln in rest_lines)
                if akind in ("WARNING", "IMPORTANT"):
                    t_arg = f"title: {typ_content(atitle or '时效与使用提醒')}, "
                    blocks.append(f"#warn({t_arg}[\n  {inner}\n])")
                elif akind == "TIP":
                    t_arg = f"title: {typ_content(atitle or '心得 · TIPS')}, "
                    blocks.append(f"#tips({t_arg}[\n  {inner}\n])")
                else:
                    t_arg = f"title: {typ_content(atitle or '编者按')}, "
                    blocks.append(f"#note({t_arg}[\n  {inner}\n])")
            else:
                inner = " \\\n  ".join(
                    convert_inline(ln, is_list_or_heading=False) if ln.strip() else ""
                    for ln in bq_lines
                )
                blocks.append(f"#blockquote[\n  {inner}\n]")
            i = j
            continue

        # 5. Unordered list (- / * with optional indentation)
        um = _UL_RE.match(line)
        if um:
            ul_lines: list[str] = []
            j = i
            while j < n:
                um2 = _UL_RE.match(lines[j])
                if um2:
                    indent = "  " * (len(um2.group(1)) // 2)
                    item_txt = convert_inline(um2.group(2).strip(), is_list_or_heading=True)
                    ul_lines.append(f"{indent}- {item_txt}")
                    j += 1
                elif not lines[j].strip():
                    # Check if list continues on next non-blank line
                    k = j + 1
                    while k < n and not lines[k].strip():
                        k += 1
                    if k < n and _UL_RE.match(lines[k]):
                        j = k
                        continue
                    break
                else:
                    break
            blocks.append("\n".join(ul_lines))
            i = j
            continue

        # 6. Ordered list (1. 2. ...)
        om = _OL_RE.match(line)
        if om and int(om.group(2)) <= 30:
            ol_lines: list[str] = []
            j = i
            while j < n:
                om2 = _OL_RE.match(lines[j])
                if om2 and int(om2.group(2)) <= 30:
                    indent = "  " * (len(om2.group(1)) // 2)
                    num = om2.group(2)
                    item_txt = convert_inline(om2.group(3).strip(), is_list_or_heading=True)
                    ol_lines.append(f"{indent}{num}. {item_txt}")
                    j += 1
                elif not lines[j].strip():
                    k = j + 1
                    while k < n and not lines[k].strip():
                        k += 1
                    if k < n:
                        om3 = _OL_RE.match(lines[k])
                        if om3 and int(om3.group(2)) <= 30:
                            j = k
                            continue
                    break
                else:
                    break
            blocks.append("\n".join(ol_lines))
            i = j
            continue

        # 7. Special experiment-header line (PHY2005G 大物实验)
        if _EXP_ITEM_RE.match(stripped):
            blocks.append(f"#exp-item[{convert_inline(stripped, is_list_or_heading=True)}]")
            i += 1
            continue

        # 8. Regular paragraph (collect consecutive non-special lines)
        para_lines: list[str] = [stripped]
        j = i + 1
        while j < n:
            nxt = lines[j]
            ns = nxt.strip()
            if not ns:
                break
            if (
                _HEADING_RE.match(ns)
                or _IMG_LINE_RE.match(ns)
                or _BQ_RE.match(ns)
                or _UL_RE.match(nxt)
                or (_OL_RE.match(nxt) and int(_OL_RE.match(nxt).group(2)) <= 30)
                or _EXP_ITEM_RE.match(ns)
                or ("|" in ns and j + 1 < n and _TABLE_SEP_RE.match(lines[j + 1].strip()))
            ):
                break
            para_lines.append(ns)
            j += 1
        # Join multi-line paragraphs with Typst soft line break if intentional line breaks exist,
        # or single space if normal wrapped lines; here lines within one paragraph in our MD are
        # mostly single lines or deliberate short lines (e.g. bullet-like lines), so join with " \\\n"
        # when multiple lines appear inside a single paragraph block.
        if len(para_lines) == 1:
            blocks.append(convert_inline(para_lines[0], is_list_or_heading=False))
        else:
            joined = " \\\n".join(convert_inline(pl, is_list_or_heading=False) for pl in para_lines)
            blocks.append(joined)
        i = j

    return "\n\n".join(blocks)


# ---------------------------------------------------------------------------
# 4. Data Loading & Formatting Helpers
# ---------------------------------------------------------------------------


def parse_md_file(path: pathlib.Path) -> tuple[dict[str, Any], str]:
    txt = path.read_text(encoding="utf-8")
    if txt.startswith("---\n"):
        _, fm_s, body = txt.split("---\n", 2)
    elif txt.startswith("---\r\n"):
        _, fm_s, body = txt.split("---\r\n", 2)
    else:
        raise ValueError(f"Missing YAML frontmatter in {path}")
    fm = yaml.safe_load(fm_s) or {}
    return fm, body.strip()


def format_term_display(term: str | None) -> str | None:
    if not term:
        return None
    # "2025-2026学年秋冬" -> "2025-2026 秋冬"
    s = str(term).strip()
    s = re.sub(r"^(\d{4})-(\d{4})学年(.+)$", r"\1-\2 \3", s)
    return s


def format_grade_display(grade: Any) -> str | None:
    if grade is None:
        return None
    s = str(grade).strip()
    if not s:
        return None
    # Numeric ZJU 5.0 GPA -> "4.5/5.0"
    if re.match(r"^\d+(\.\d+)?$", s):
        return f"{s}/5.0"
    return s


def format_author_display(fm: dict[str, Any]) -> str:
    mode = fm.get("signatureMode")
    author = (fm.get("displayAuthor") or "").strip()
    if mode == "ANONYMOUS" or not author:
        return "匿名同学"
    return author


def format_source_typst(fm: dict[str, Any], on_dark: bool = False) -> str | None:
    url = (fm.get("sourceUrlOrCitation") or "").strip()
    note = (fm.get("sourceAttributionNote") or "").strip()
    stype = (fm.get("sourceType") or "").strip()

    if url.startswith(("http://", "https://")):
        link_lbl = "CC98 原帖" if "cc98.org" in url else "原帖链接"
        inner_lbl = f"#text(fill: white)[#underline[{link_lbl}]]" if on_dark else link_lbl
        base = f"#link({typ_str(url)})[{inner_lbl}]"
        # Add concise suffix only if note carries non-redundant info (deduplicate repeated segments)
        if note and note not in (link_lbl, "CC98 原帖", "CC98原帖", "原帖"):
            raw_parts = [p.strip() for p in re.split(r"\s*[·•]\s*", note) if p.strip()]
            dedup_parts: list[str] = []
            for p in raw_parts:
                if p in (link_lbl, "CC98 原帖", "CC98原帖", "原帖"):
                    continue
                if p not in dedup_parts:
                    dedup_parts.append(p)
            clean_note = " · ".join(dedup_parts)
            if clean_note:
                return f"[{base} · {typ_escape_plain(clean_note)}]"
        return f"[{base}]"

    if note:
        return typ_content(note)
    if stype == "ORIGINAL":
        return "[原创来稿]"
    if stype == "CC98_REPOST":
        return "[CC98 转载]"
    if stype == "AUTHORIZED_REPOST":
        return "[授权转载]"
    return None


def classify_appendix_b_source(fm: dict[str, Any]) -> tuple[str, str | None]:
    """Return (source_label, clickable_url_or_None) strictly respecting sourceType."""
    stype = (fm.get("sourceType") or "").strip()
    url = (fm.get("sourceUrlOrCitation") or "").strip()
    note = (fm.get("sourceAttributionNote") or "").strip()
    has_url = url.startswith(("http://", "https://"))
    link_url = url if has_url else None

    if stype == "ORIGINAL":
        if has_url:
            lbl = "原创来稿（CC98 同步）" if "cc98.org" in url else "原创来稿（附原帖）"
            return (lbl, link_url)
        return ("原创来稿", None)
    if stype == "CC98_REPOST":
        if has_url:
            return ("CC98 原帖", link_url)
        return (note or "CC98 转载", None)
    if stype == "AUTHORIZED_REPOST":
        if has_url:
            return ("授权转载（原帖）", link_url)
        return (note or "授权转载", None)
    if has_url:
        return ("CC98 原帖" if "cc98.org" in url else "原帖链接", link_url)
    return (note or "原创来稿", None)


def format_resource_title(r: dict[str, Any]) -> str:
    """Format resource title with accessCode and non-redundant accessNote."""
    rtitle = r["title"].strip()
    ac = (r.get("accessCode") or "").strip()
    an = (r.get("accessNote") or "").strip()
    extras: list[str] = []
    if ac and ac not in rtitle:
        extras.append(f"提取码：{ac}")
    if an and an not in ("浙大云盘公开分享", "公开分享") and an not in rtitle:
        extras.append(an)
    if extras:
        return f"{rtitle}（{'；'.join(extras)}）"
    return rtitle


def split_dest_school(dest_inst: str | None) -> tuple[str, str]:
    """Split destinationInstitution into concise boarding-pass (dest, school)."""
    if not dest_inst:
        return ("境外交流", "—")
    s = dest_inst.strip()
    # Multi-destination special strings like "新加坡 · 新加坡国立大学 / 香港 · 香港理工大学"
    if " / " in s and " · " in s:
        segs = [seg.strip() for seg in s.split(" / ")]
        dests, schools = [], []
        for seg in segs:
            if " · " in seg:
                d, sc = seg.split(" · ", 1)
                dests.append(d.strip())
                schools.append(sc.strip())
            else:
                dests.append(seg)
        return (" / ".join(dests), " / ".join(schools))
    if " · " in s:
        d, sc = s.split(" · ", 1)
        return (d.strip(), sc.strip())
    return (s, "")


def simplify_course_category(raw: str | None) -> str:
    """Simplify curriculum category hierarchy for PDF course-card display (SSOT courses.json stays full)."""
    if not raw:
        return "—"
    s = raw.strip()
    exact_map = {
        "专业基础课程／专业基础必修": "专业基础必修",
        "专业课程／专业必修课程": "专业必修",
        "专业课程／专业选修课程": "专业选修",
        "专业课程／专业方向课程／智能诊疗": "专业方向（智能诊疗）",
        "专业课程／专业选修课程／数字仪器": "专业选修（数字仪器）",
        "专业课程／专业选修课程／智能诊疗": "专业选修（智能诊疗）",
        "专业课程／实践教学环节／必修": "实践教学／必修",
        "专业课程／实践教学环节／必修／数字仪器": "实践教学／必修（数字仪器）",
        "专业课程／毕业论文（设计）／必修": "毕业论文（设计）／必修",
        "个性修读与其他必修环节／本专业进阶模块／选修": "本专业进阶／选修",
        "个性修读与其他必修环节／跨专业模块／推荐选修": "跨专业模块／推荐选修",
        "通识课程／自然科学通识类／必修": "自然科学通识／必修",
        "自然科学通识类／必修": "自然科学通识／必修",
        "通识课程／外语类／分层修读（指导性计划列必修，按外语分层学分要求修读）": "外语类／分层修读",
    }
    if s in exact_map:
        return exact_map[s]
    if s.startswith("通识课程／"):
        return s[len("通识课程／"):]
    return s


def safe_course_filename(code: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]", "_", code)


def safe_label_id(prefix: str, raw: str) -> str:
    return prefix + re.sub(r"[^A-Za-z0-9_-]", "-", raw)


# ---------------------------------------------------------------------------
# 5. Offline Build Helper Template
# ---------------------------------------------------------------------------

BUILD_PY_CONTENT = r'''#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Offline one-command Typst compiler for 《摘星手册》 (uses Python typst package)."""

import pathlib
import sys
import typst

ROOT = pathlib.Path(__file__).resolve().parent


def main() -> int:
    src = ROOT / "main.typ"
    out = ROOT / "main.pdf"
    pdf_bytes, warnings = typst.compile_with_warnings(
        str(src),
        root=str(ROOT),
        font_paths=[str(p) for p in (ROOT / "configuration", ROOT.parent / "fonts") if p.exists()],
        package_cache_path=str(ROOT / "vendor" / "typst-packages"),
    )
    out.write_bytes(pdf_bytes)
    print(f"Built {out} ({len(pdf_bytes) / (1024 * 1024):.2f} MB), warnings={len(warnings)}")
    for w in warnings[:20]:
        print("  WARNING:", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
'''


# ---------------------------------------------------------------------------
# 6. Main Generator Pipeline
# ---------------------------------------------------------------------------


def detect_body_font(font_dirs: list[pathlib.Path], explicit_font: str | None = None) -> str:
    """Resolve a single installed serif CJK font family to avoid Typst unknown-font-family warnings."""
    if explicit_font and explicit_font.strip():
        return explicit_font.strip()
    for fdir in font_dirs:
        if not fdir.exists():
            continue
        for fp in fdir.iterdir():
            if fp.suffix.lower() not in {".ttf", ".otf", ".ttc"}:
                continue
            lname = fp.name.lower()
            if "notoserifsc" in lname:
                return "Noto Serif SC"
            if "notoserifcjk" in lname:
                return "Noto Serif CJK SC"
    if shutil.which("fc-list"):
        try:
            proc = subprocess.run(
                ["fc-list", ":", "family"],
                capture_output=True,
                text=True,
                timeout=10,
                check=False,
            )
            families = {line.strip() for line in proc.stdout.replace(",", "\n").splitlines() if line.strip()}
            if "Noto Serif SC" in families:
                return "Noto Serif SC"
            if "Noto Serif CJK SC" in families:
                return "Noto Serif CJK SC"
        except Exception:
            pass
    return "Noto Serif SC"


def generate_handbook(out_dir: pathlib.Path, body_font: str = "Noto Serif SC") -> dict[str, Any]:
    courses_list: list[dict[str, Any]] = json.loads(
        (ROOT_DIR / "courses.json").read_text(encoding="utf-8")
    )["courses"]
    course_by_code = {c["code"]: c for c in courses_list}

    resources_raw: list[dict[str, Any]] = json.loads(
        (ROOT_DIR / "resources.json").read_text(encoding="utf-8")
    )

    # Load all reviews grouped by courseCode
    reviews_by_course: dict[str, list[tuple[dict[str, Any], str]]] = {}
    for p in sorted((ROOT_DIR / "reviews").rglob("*.md")):
        fm, body = parse_md_file(p)
        cc = fm["courseCode"]
        reviews_by_course.setdefault(cc, []).append((fm, body))
    # Sort reviews within each course by manuscriptCode
    for cc in reviews_by_course:
        reviews_by_course[cc].sort(key=lambda x: x[0]["manuscriptCode"])

    # Load resources grouped by courseCode (Ref IDs assigned after canonical course ordering)
    resources_by_course: dict[str, list[dict[str, Any]]] = {}
    general_resources: list[dict[str, Any]] = []
    for r in resources_raw:
        r_copy = dict(r)
        cc = r_copy.get("courseCode")
        if cc:
            resources_by_course.setdefault(cc, []).append(r_copy)
        else:
            general_resources.append(r_copy)

    # Load all articles indexed by slug
    study_articles: dict[str, tuple[dict[str, Any], str]] = {}
    exchange_articles: dict[str, tuple[dict[str, Any], str]] = {}
    for p in sorted((ROOT_DIR / "articles" / "study").glob("*.md")):
        fm, body = parse_md_file(p)
        study_articles[fm["slug"]] = (fm, body)
    for p in sorted((ROOT_DIR / "articles" / "exchange").glob("*.md")):
        fm, body = parse_md_file(p)
        exchange_articles[fm["slug"]] = (fm, body)

    # Determine active courses (have >=1 review OR >=1 resource link)
    active_codes = set(reviews_by_course.keys()) | set(resources_by_course.keys())

    # Dynamically include any future active courses not yet manually placed in PART1_GROUPS / PART2_GROUPS
    part1_groups_dyn: list[tuple[str, list[str]]] = [(g, list(cs)) for g, cs in PART1_GROUPS]
    part2_groups_dyn: list[tuple[str, list[str]]] = [(g, list(cs)) for g, cs in PART2_GROUPS]
    listed_codes = {c for _, cs in part1_groups_dyn + part2_groups_dyn for c in cs}
    unlisted_active = sorted(c for c in active_codes if c not in listed_codes)
    if unlisted_active:
        p1_map = {g: cs for g, cs in part1_groups_dyn}
        p2_map = {g: cs for g, cs in part2_groups_dyn}
        for cc in unlisted_active:
            c_info = course_by_code[cc]
            cat_str = str(c_info.get("courseCategory") or "")
            if cc.startswith("BME") or "专业" in cat_str:
                p1_map["专业方向与选修课程"].append(cc)
            elif cc.startswith("PPAE") or cc.startswith("481E"):
                p2_map["体育课程"].append(cc)
            elif cc.startswith("SIS") or cc.startswith("051F"):
                p2_map["外语课程"].append(cc)
            elif cc.startswith("MARX") or cc.startswith("ADMN"):
                p2_map["思政课程"].append(cc)
            else:
                p2_map["其他通识与交叉选修"].append(cc)
        print(f"[INFO] Auto-placed {len(unlisted_active)} ungrouped active courses: {unlisted_active}")

    # Assign deterministic, strictly monotonically increasing Ref IDs following book order

    next_new_idx = 1
    seen_res_ids: set[int] = set()
    for _, codes in part1_groups_dyn + part2_groups_dyn:
        # Process reviewed courses first, then compact (resource-only) courses within each group
        group_active = [c for c in codes if c in active_codes]
        group_ordered = [c for c in group_active if reviews_by_course.get(c)] + [
            c for c in group_active if not reviews_by_course.get(c)
        ]
        for cc in group_ordered:
            for r_copy in resources_by_course.get(cc, []):
                if id(r_copy) in seen_res_ids:
                    continue
                seen_res_ids.add(id(r_copy))
                if r_copy.get("legacyRefId"):
                    r_copy["_refId"] = str(r_copy["legacyRefId"])
                else:
                    r_copy["_refId"] = f"N-{next_new_idx:03d}"
                    next_new_idx += 1
    for r_copy in general_resources:
        if r_copy.get("legacyRefId"):
            r_copy["_refId"] = str(r_copy["legacyRefId"])
        else:
            r_copy["_refId"] = f"N-{next_new_idx:03d}"
            next_new_idx += 1

    # Detect duplicate course names among active courses so TOC titles stay unambiguous
    name_counts: dict[str, int] = {}
    for cc in active_codes:
        nm = course_by_code[cc]["name"]
        name_counts[nm] = name_counts.get(nm, 0) + 1

    COURSE_NICKNAMES = {
        "CS1001G": "C尖",
        "CS1002G": "C小",
    }

    def display_course_title(c: dict[str, Any]) -> str:
        nm = c["name"]
        nick = COURSE_NICKNAMES.get(c["code"])
        if nick:
            return f"{nm}（{nick}）"
        if name_counts.get(nm, 0) > 1:
            dept = (c.get("departmentName") or "").strip()
            if dept:
                return f"{nm}（{dept}）"
            return f"{nm}（{c['code']}）"
        return nm

    # Prepare clean output directory
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # Copy static template assets directly from self-contained handbook/template/
    for sub in ("lib", "book_local", "configuration", "images", "vendor"):
        shutil.copytree(TEMPLATE_DIR / sub, out_dir / sub)
    shutil.copytree(TEMPLATE_DIR / "body" / "front", out_dir / "body" / "front")
    if (TEMPLATE_DIR / "body" / "back").exists():
        shutil.copytree(TEMPLATE_DIR / "body" / "back", out_dir / "body" / "back")

    # Overlay unified data/assets/images (course, study, exchange photos)
    unified_assets_img = ROOT_DIR / "assets" / "images"
    if unified_assets_img.exists():
        shutil.copytree(unified_assets_img, out_dir / "images", dirs_exist_ok=True)

    # Copy build scripts
    for fname in ("build.cmd", "build.sh"):
        src_f = TEMPLATE_DIR / fname
        if src_f.exists():
            shutil.copy2(src_f, out_dir / fname)

    # Write offline Python compiler helper
    (out_dir / "build.py").write_text(BUILD_PY_CONTENT, encoding="utf-8")

    # Create body subdirectories
    course_out_dir = out_dir / "body" / "course"
    study_out_dir = out_dir / "body" / "study"
    exchange_out_dir = out_dir / "body" / "exchange"
    appendix_out_dir = out_dir / "body" / "appendix"
    for d in (course_out_dir, study_out_dir, exchange_out_dir, appendix_out_dir):
        d.mkdir(parents=True, exist_ok=True)

    img_root = out_dir / "images"

    # Track ordered lists for main.typ, Appendix A, and Appendix B
    ordered_active_courses: list[tuple[str, str, dict[str, Any]]] = []  # (part, group, course)
    appendix_b_course_rows: list[tuple[str, str, str | None, str, str | None]] = []  # (courseName, author, termDisp, sourceLabel, url)
    appendix_b_article_rows: list[tuple[str, str, str, str, str | None]] = []  # (section, author, title, sourceLabel, url)

    def build_course_file(part_name: str, group_name: str, code: str) -> str | None:
        if code not in active_codes:
            return None
        c = course_by_code[code]
        revs = reviews_by_course.get(code, [])
        ress = resources_by_course.get(code, [])
        ordered_active_courses.append((part_name, group_name, c))

        title = display_course_title(c)
        label_id = safe_label_id("c-", code)
        fname = safe_course_filename(code) + ".typ"

        # 6 mandatory course-card fields
        code_disp = c.get("displayCode") or code
        credits_val = c.get("credits")
        credit_disp = f"{float(credits_val):.1f}" if credits_val is not None else "—"
        term_disp = c.get("recommendedTerm") or "—"
        cat_disp = simplify_course_category(c.get("courseCategory"))
        prereq_disp = c.get("prerequisitesText") or "—"
        exam_disp = c.get("examFormat") or "—"

        # Collect distinct full teacher names mentioned across reviews of this course
        teachers_seen: list[str] = []
        for fm, _ in revs:
            t = (fm.get("teacherNamesText") or "").strip()
            if t:
                for piece in re.split(r"[、，,/]+", t):
                    piece = piece.strip()
                    if not piece:
                        continue
                    base = piece[:-1].strip() if piece.endswith("等") and len(piece) > 2 else piece
                    if base and base not in teachers_seen:
                        teachers_seen.append(base)

        card_lines = [
            "#course-card(",
            f"  code: {typ_content(code_disp)},",
            f"  credit: {typ_content(credit_disp)},",
            f"  term: {typ_term_content(term_disp)},",
            f"  category: {typ_content(cat_disp)},",
            f"  prereq: {typ_content(prereq_disp)},",
            f"  exam: {typ_content(exam_disp)},",
        ]
        if teachers_seen:
            t_disp = "、".join(teachers_seen[:12]) + (" 等" if len(teachers_seen) > 12 else "")
            card_lines.append(f"  teachers: {typ_content(t_disp)},")
        card_lines.append(f"  posts: {len(revs)}, files: {len(ress)},")
        card_lines.append(")")

        chunks: list[str] = [
            '#import "/lib/star.typ": *',
            "",
            f"= {typ_escape_plain(title)} <{label_id}>",
            "",
            "\n".join(card_lines),
        ]

        if revs:
            chunks.append("")
            # Only insert minitoc + pagebreak when there are multiple reviews (reduces wasted first-page whitespace)
            if len(revs) >= 2:
                chunks.append("#minitoc")
                chunks.append("#pagebreak()")
            else:
                chunks.append("#v(0.6em)")
            for fm, body in revs:
                author = format_author_display(fm)
                term_s = format_term_display(fm.get("term")) or (fm.get("termNote") or "").strip() or None
                teacher_s = (fm.get("teacherNamesText") or "").strip() or None
                campus_parts: list[str] = []
                if fm.get("teachingClass"):
                    campus_parts.append(str(fm["teachingClass"]).strip())
                if fm.get("campuses"):
                    campus_parts.append(" / ".join(str(x).strip() for x in fm["campuses"] if str(x).strip()))
                campus_s = " · ".join(p for p in campus_parts if p) or None
                grade_s = format_grade_display(fm.get("finalGrade"))
                source_typ = format_source_typst(fm)

                ratings = fm.get("ratings") or {}
                rated_items = [
                    f"{k}: {ratings[k]}"
                    for k in ("recommend", "difficulty", "workload", "exam", "gain")
                    if ratings.get(k) is not None
                ]
                scores_typ = "(" + ", ".join(rated_items) + (",)" if len(rated_items) == 1 else ")") if rated_items else "(:)"

                # Record Appendix B row strictly respecting sourceType
                src_lbl, src_url = classify_appendix_b_source(fm)
                appendix_b_course_rows.append((title, author, term_s, src_lbl, src_url))

                rev_args = [f"  {typ_content(author)},"]
                if term_s:
                    rev_args.append(f"  term: {typ_content(term_s)},")
                if teacher_s:
                    rev_args.append(f"  teacher: {typ_content(teacher_s)},")
                if campus_s:
                    rev_args.append(f"  campus: {typ_content(campus_s)},")
                if grade_s:
                    rev_args.append(f"  grade: {typ_content(grade_s)},")
                if source_typ:
                    rev_args.append(f"  source: {source_typ},")
                if rated_items:
                    rev_args.append(f"  scores: {scores_typ},")

                converted_body = markdown_to_typst(body, heading_base=3, img_root=img_root)
                chunks.append("")
                chunks.append(
                    "#review-free(\n"
                    + "\n".join(rev_args)
                    + "\n)[\n"
                    + converted_body
                    + "\n]"
                )
        else:
            chunks.append("")
            chunks.append("#v(0.8em)")

        if ress:
            chunks.append("")
            chunks.append("#v(-0.8em)")
            chunks.append("== 本课资料")
            chunks.append("")
            res_rows: list[str] = []
            for r in ress:
                rtitle = format_resource_title(r)
                rauthor = (r.get("displayAuthor") or "匿名同学").strip()
                rurl = r["externalUrl"].strip()
                res_rows.append(
                    f"  ({typ_str(r['_refId'])}, {typ_content(rtitle)}, {typ_content(rauthor)}, {typ_str(rurl)}),"
                )
            chunks.append(
                "#res-list(\n"
                "  row-pad: 0.44em,\n"
                "  columns: (auto, 2.6fr, auto, auto),\n"
                + "\n".join(res_rows)
                + "\n)"
            )

        (course_out_dir / fname).write_text("\n".join(chunks) + "\n", encoding="utf-8")
        return fname

    def build_compact_group_file(part_name: str, part_idx: int, group_idx: int, group_name: str, codes: list[str]) -> str:
        """Merge 0-review resource-only courses in a group into one compact reference chapter (Plan A)."""
        fname = f"compact-p{part_idx}-g{group_idx}.typ"
        short_g = group_name.replace("课程", "").replace("环节", "")
        sec_title = f"{short_g}·其余课程资料速查"
        chunks: list[str] = [
            '#import "/lib/star.typ": *',
            "",
            f"= {typ_escape_plain(sec_title)} <c-compact-p{part_idx}-g{group_idx}>",
            "",
            f"#note(title: [收录说明])[以下 {len(codes)} 门{short_g}相关课程暂未征集到文字评价，先行汇总历年卷与公开学习资料供速查；欢迎修读过的同学后续投稿补充课程心得。]",
        ]
        for code in codes:
            c = course_by_code[code]
            ress = resources_by_course.get(code, [])
            ordered_active_courses.append((part_name, group_name, c))
            title = display_course_title(c)
            label_id = safe_label_id("c-", code)
            code_disp = c.get("displayCode") or code
            credits_val = c.get("credits")
            credit_disp = f"{float(credits_val):.1f}" if credits_val is not None else "—"
            term_disp = c.get("recommendedTerm") or "—"
            cat_disp = simplify_course_category(c.get("courseCategory"))

            chunks.append("")
            block_inner: list[str] = [
                f"== {typ_escape_plain(title)} <{label_id}>",
                (
                    f"#compact-course-meta(code: {typ_content(code_disp)}, credit: {typ_content(credit_disp)}, "
                    f"term: {typ_content(term_disp)}, category: {typ_content(cat_disp)}, files: {len(ress)})"
                ),
            ]
            res_rows: list[str] = []
            for r in ress:
                rtitle = format_resource_title(r)
                rauthor = (r.get("displayAuthor") or "匿名同学").strip()
                rurl = r["externalUrl"].strip()
                res_rows.append(
                    f"  ({typ_str(r['_refId'])}, {typ_content(rtitle)}, {typ_content(rauthor)}, {typ_str(rurl)}),"
                )
            res_table_str = (
                "#res-list(\n"
                "  row-pad: 0.40em,\n"
                "  columns: (auto, 2.6fr, auto, auto),\n"
                + "\n".join(res_rows)
                + "\n)"
            )
            block_inner.append(res_table_str)
            # Keep short compact-course sections (<=4 links) indivisible so heading + meta + table never split across pages
            if len(ress) <= 4:
                chunks.append("#block(breakable: false, width: 100%)[\n" + "\n".join(block_inner) + "\n]")
            else:
                chunks.extend(block_inner)
        (course_out_dir / fname).write_text("\n".join(chunks) + "\n", encoding="utf-8")
        return fname

    # Generate Part 1 & Part 2 course files (reviewed courses standalone, 0-review courses compacted per group)
    compact_course_count = 0
    part1_includes: list[tuple[str, list[tuple[str, str]]]] = []  # (group_name, [(label_code, fname), ...])
    for g_idx, (gname, codes) in enumerate(part1_groups_dyn, 1):
        items: list[tuple[str, str]] = []
        empty_codes: list[str] = []
        for code in codes:
            if code not in active_codes:
                continue
            if reviews_by_course.get(code):
                fn = build_course_file("专业课程", gname, code)
                if fn:
                    items.append((code, fn))
            else:
                empty_codes.append(code)
        if empty_codes:
            cfn = build_compact_group_file("专业课程", 1, g_idx, gname, empty_codes)
            items.append((f"compact-p1-g{g_idx}", cfn))
            compact_course_count += len(empty_codes)
        if items:
            part1_includes.append((gname, items))

    part2_includes: list[tuple[str, list[tuple[str, str]]]] = []
    for g_idx, (gname, codes) in enumerate(part2_groups_dyn, 1):
        items = []
        empty_codes = []
        for code in codes:
            if code not in active_codes:
                continue
            if reviews_by_course.get(code):
                fn = build_course_file("公共课程", gname, code)
                if fn:
                    items.append((code, fn))
            else:
                empty_codes.append(code)
        if empty_codes:
            cfn = build_compact_group_file("公共课程", 2, g_idx, gname, empty_codes)
            items.append((f"compact-p2-g{g_idx}", cfn))
            compact_course_count += len(empty_codes)
        if items:
            part2_includes.append((gname, items))

    # Split general resources early so notes-method can include F-29/F-30 bidirectional tags
    reading_groups: dict[str, list[dict[str, Any]]] = {}
    notes_site_res: list[dict[str, Any]] = []
    for r in general_resources:
        sec = (r.get("handbookSection") or "").strip()
        if r.get("courseName") == "学习方法与笔记" or sec == "课程资料索引":
            notes_site_res.append(r)
        else:
            gname = (r.get("courseName") or "通用学习资料").strip()
            reading_groups.setdefault(gname, []).append(r)

    # Helper to build Part 3 study & exam article files
    def build_study_file(slug: str) -> str:
        fm, body = study_articles[slug]
        title = fm["title"]
        author = format_author_display(fm)
        source_typ = format_source_typst(fm)
        lbl = safe_label_id("s-", slug)

        # Record Appendix B row strictly respecting sourceType
        sec_label = fm.get("handbookSection") or "学习与备考"
        src_lbl, src_url = classify_appendix_b_source(fm)
        appendix_b_article_rows.append((sec_label, author, title, src_lbl, src_url))

        majors = (fm.get("applicableScope") or "不限").strip()
        tgrades = fm.get("targetGrades") or []
        if not tgrades or tgrades == ["不限"]:
            grades_expr = '"不限"'
        else:
            grades_expr = "(" + ", ".join(typ_str(str(g)) for g in tgrades) + (",)" if len(tgrades) == 1 else ")")
        topics = fm.get("topicTags") or []
        topics_expr = "(" + ", ".join(typ_content(str(t)) for t in topics) + (",)" if len(topics) == 1 else ")")
        sub_lbl = "专业学习经验分享" if slug == "notes-method" else "备考与校内测试经验"

        card_args = [
            f"  majors: {typ_content(majors)},",
            f"  grades: {grades_expr},",
        ]
        if topics:
            card_args.append(f"  topics: {topics_expr},")
        card_args.append(f"  author: {typ_content(author)},")
        if source_typ:
            card_args.append(f"  source: {source_typ},")
        card_args.append(f"  subtitle: {typ_content(sub_lbl)},")

        converted_body = markdown_to_typst(body, heading_base=2, img_root=img_root)
        extra_res_block = ""
        if slug == "notes-method" and notes_site_res:
            res_rows = [
                f"  ({typ_str(r['_refId'])}, {typ_content(format_resource_title(r))}, {typ_content((r.get('displayAuthor') or '匿名同学').strip())}, {typ_str(r['externalUrl'].strip())}),"
                for r in notes_site_res
            ]
            extra_res_block = (
                "\n\n#res-list(\n"
                "  row-pad: 0.45em,\n"
                "  columns: (auto, 2.6fr, auto, auto),\n"
                + "\n".join(res_rows)
                + "\n)"
            )
        fname = f"{slug}.typ"
        content = (
            '#import "/lib/star.typ": *\n\n'
            f"= {typ_escape_plain(title)} <{lbl}>\n\n"
            "#share-card(\n"
            + "\n".join(card_args)
            + "\n)\n\n"
            + converted_body
            + extra_res_block
            + "\n"
        )
        (study_out_dir / fname).write_text(content, encoding="utf-8")
        return fname

    # Build merged Part 3 (study + exam articles + public-reading-index)
    extra_study = [s for s in sorted(study_articles.keys()) if s not in PART3_STUDY_EXAM_ORDER]
    part3_files = [build_study_file(s) for s in PART3_STUDY_EXAM_ORDER if s in study_articles] + [
        build_study_file(s) for s in extra_study
    ]

    # Build public-reading-index.typ (general self-study resources from resources.json)

    pri_lines = [
        '#import "/lib/star.typ": *',
        "",
        "= 学习资料原帖索引 <s-public-reading-index>",
        "",
        "#show heading.where(depth: 2): it => block(above: 0.9em, below: 0.45em, sticky: true)[",
        "  #set text(size: 13pt, weight: \"bold\", fill: ink)",
        "  #if it.numbering != none {",
        "    text(counter(heading).display(), fill: star-blue)",
        "    h(0.4em)",
        "  }",
        "  #it.body",
        "  #v(-0.45em)",
        "  #line(stroke: 0.6pt + star-blue, length: 100%)",
        "  #place(dy: -0.9pt, line(stroke: 2.4pt + gold, length: 2.4em))",
        "]",
        "#v(-1.5em)",
        "",
    ]
    for gname, items in reading_groups.items():
        pri_lines.append(f"== {typ_escape_plain(gname)}")
        pri_lines.append("")
        pri_lines.append("#res-list(")
        pri_lines.append("  row-pad: 0.38em,")
        pri_lines.append("  columns: (auto, 2.6fr, auto, auto),")
        for r in items:
            rtitle = format_resource_title(r)
            rauthor = (r.get("displayAuthor") or "匿名同学").strip()
            pri_lines.append(
                f"  ({typ_str(r['_refId'])}, {typ_content(rtitle)}, {typ_content(rauthor)}, {typ_str(r['externalUrl'].strip())}),"
            )
        pri_lines.append(")")
        pri_lines.append("")
    (study_out_dir / "public-reading-index.typ").write_text("\n".join(pri_lines), encoding="utf-8")
    part3_files.append("public-reading-index.typ")

    # Build Part 4 exchange articles (merged from original Part 5)
    def build_exchange_file(slug: str) -> str:
        fm, body = exchange_articles[slug]
        title = fm["title"]
        author = format_author_display(fm)
        source_typ = format_source_typst(fm, on_dark=True)
        lbl = safe_label_id("e-", slug)

        # Record Appendix B row strictly respecting sourceType
        src_lbl, src_url = classify_appendix_b_source(fm)
        appendix_b_article_rows.append(("对外交流", author, title, src_lbl, src_url))

        dest, school = split_dest_school(fm.get("destinationInstitution"))
        prog = (fm.get("programName") or title).strip()
        kind_lbl = (fm.get("programTypeLabel") or "对外交流").strip()
        period = (fm.get("programPeriod") or "").strip() or None
        channel = (fm.get("programChannel") or "").strip() or None
        official_url = (fm.get("officialProgramUrl") or "").strip() or None

        pass_args = [
            f"  program: {typ_content(prog)},",
            f"  dest: {typ_content(dest)},",
            f"  school: {typ_content(school)},",
            f"  kind: {typ_content(kind_lbl)},",
        ]
        if period:
            pass_args.append(f"  period: {typ_content(period)},")
        if channel:
            pass_args.append(f"  channel: {typ_content(channel)},")
        if official_url:
            if official_url.startswith(("http://", "https://")):
                pass_args.append(f"  site: [#link({typ_str(official_url)})[项目官网]],")
            else:
                pass_args.append(f"  site: {typ_content(official_url)},")
        pass_args.append(f"  author: {typ_content(author)},")
        if source_typ:
            pass_args.append(f"  source: {source_typ},")

        converted_body = markdown_to_typst(body, heading_base=2, img_root=img_root)
        fname = f"{slug}.typ"
        content = (
            '#import "/lib/star.typ": *\n\n'
            f"= {typ_escape_plain(title)} <{lbl}>\n\n"
            "#exchange-pass(\n"
            + "\n".join(pass_args)
            + "\n)\n\n"
            + converted_body
            + "\n"
        )
        (exchange_out_dir / fname).write_text(content, encoding="utf-8")
        return fname

    ordered_ex_slugs = [s for s in PART4_EXCHANGE_ORDER if s in exchange_articles] + [
        s for s in sorted(exchange_articles.keys()) if s not in PART4_EXCHANGE_ORDER
    ]
    part4_files = [build_exchange_file(s) for s in ordered_ex_slugs]

    # Collect distinct named resource contributors for Appendix B.3 acknowledgement
    res_contributors: list[str] = []
    seen_contrib: set[str] = set()
    generic_authors = {"CC98 分享", "匿名同学", "未知", "—", ""}

    def _record_contrib(name: str) -> None:
        clean = name.strip()
        if clean in generic_authors:
            return
        norm = clean.lower()
        if norm not in seen_contrib:
            seen_contrib.add(norm)
            res_contributors.append(clean)

    # Generate Appendix A: 资料索引 (Plan A: short clickable links, complete bidirectional anchors)
    app_a_lines = [
        '#import "/lib/star.typ": *',
        "",
        "= 资料索引",
        "",
        "#show: body-style",
        "",
        "本附录统一汇总全书全部公开可访问的外部资料链接（CC98 原帖、个人笔记站点与公开网盘），按课程与板块顺序排列并与正文中的 #res-tag(\"F-04\") 等编号双向跳转；点击「链接」列可直接打开对应网页或网盘，通用自学资料同步收录于 Part 3「#link(<s-public-reading-index>)[学习资料原帖索引]」。",
        "",
    ]
    total_app_a_links = 0
    current_part_header = None
    for part_name, _, c in ordered_active_courses:
        code = c["code"]
        ress = resources_by_course.get(code, [])
        if not ress:
            continue
        if part_name != current_part_header:
            current_part_header = part_name
            app_a_lines.append(f"== {part_name}资料索引")
            app_a_lines.append("")
        title = display_course_title(c)
        course_key = safe_label_id("c-", code)
        app_a_lines.append("#res-index(")
        app_a_lines.append(f"  course: {typ_content(title)}, course-key: {typ_str(course_key)},")
        for r in ress:
            rtitle = format_resource_title(r)
            rcat = RESOURCE_CATEGORY_LABELS.get(r.get("category") or "", "资料")
            ryear = (r.get("term") or "—").strip() or "—"
            rauthor = (r.get("displayAuthor") or "匿名同学").strip()
            _record_contrib(rauthor)
            rurl = r["externalUrl"].strip()
            app_a_lines.append(
                f"  ({typ_str(r['_refId'])}, {typ_content(rtitle)}, {typ_content(rcat)}, {typ_content(ryear)}, {typ_table_author(rauthor)}, {typ_str(rurl)}),"
            )
            total_app_a_links += 1
        app_a_lines.append(")")
        app_a_lines.append("")

    # Export general reading resources so Part 3 public-reading-index #res("JSJ-...") tags resolve cleanly
    if reading_groups:
        app_a_lines.append("== 通用自学资料索引")
        app_a_lines.append("")
        for gname, items in reading_groups.items():
            app_a_lines.append("#res-index(")
            app_a_lines.append(f'  course: {typ_content(gname)}, course-key: "s-public-reading-index",')
            for r in items:
                rtitle = format_resource_title(r)
                rcat = RESOURCE_CATEGORY_LABELS.get(r.get("category") or "", "资料")
                ryear = (r.get("term") or "—").strip() or "—"
                rauthor = (r.get("displayAuthor") or "匿名同学").strip()
                _record_contrib(rauthor)
                rurl = r["externalUrl"].strip()
                app_a_lines.append(
                    f"  ({typ_str(r['_refId'])}, {typ_content(rtitle)}, {typ_content(rcat)}, {typ_content(ryear)}, {typ_content(rauthor)}, {typ_str(rurl)}),"
                )
                total_app_a_links += 1
            app_a_lines.append(")")
            app_a_lines.append("")

    if notes_site_res:
        app_a_lines.append("== 学习方法与个人笔记站")
        app_a_lines.append("")
        app_a_lines.append("#res-index(")
        app_a_lines.append('  course: [学习方法与笔记], course-key: "s-notes-method",')
        for r in notes_site_res:
            rcat = RESOURCE_CATEGORY_LABELS.get(r.get("category") or "", "笔记网站")
            ryear = (r.get("term") or "—").strip() or "—"
            rauthor = (r.get("displayAuthor") or "匿名同学").strip()
            _record_contrib(rauthor)
            rurl = r["externalUrl"].strip()
            app_a_lines.append(
                f"  ({typ_str(r['_refId'])}, {typ_content(r['title'])}, {typ_content(rcat)}, {typ_content(ryear)}, {typ_table_author(rauthor)}, {typ_str(rurl)}),"
            )
            total_app_a_links += 1
        app_a_lines.append(")")
        app_a_lines.append("")

    (appendix_out_dir / "a-resources.typ").write_text("\n".join(app_a_lines), encoding="utf-8")

    # Detect duplicate (course, author) rows in Appendix B.1 so term disambiguates them
    b1_pair_counts: dict[tuple[str, str], int] = {}
    for cname, author, _, _, _ in appendix_b_course_rows:
        b1_pair_counts[(cname, author)] = b1_pair_counts.get((cname, author), 0) + 1

    # Generate Appendix B: 出处与致谢 (unified column order + sourceType-accurate attribution + resource contributors)
    app_b_lines = [
        '#import "/lib/star.typ": *',
        "",
        "= 出处与致谢",
        "",
        "#show: body-style",
        "",
        f"本手册共收录课程评价 *{len(appendix_b_course_rows)}* 篇、学习与对外交流经验分享 *{len(appendix_b_article_rows)}* 篇，以及公开学习资料 *{total_app_a_links}* 条，全部整理自生仪学院同学实名/匿名原创投稿与 CC98 授权转载。谨在此按目录顺序列出出处，并向每一位慷慨分享的作者与资料贡献者致以诚挚感谢。",
        "",
        "== 课程评价出处",
        "",
        "#ruled-table(",
        "  columns: (auto, 1.8fr, 1.3fr, auto),",
        "  align: (center + horizon, left + horizon, left + horizon, center + horizon),",
        "  row-pad: 0.45em,",
        "  header: ([序号], [课程], [作者], [出处]),",
    ]
    for idx, (cname, author, term_s, src_lbl, url) in enumerate(appendix_b_course_rows, 1):
        disp_cname = f"{cname}（{term_s}）" if b1_pair_counts[(cname, author)] > 1 and term_s else cname
        src_cell = f"[#link({typ_str(url)})[{typ_escape_plain(src_lbl)}]]" if url else typ_content(src_lbl)
        app_b_lines.append(f"  [{idx}], {typ_content(disp_cname)}, {typ_content(author)}, {src_cell},")
    app_b_lines.append(")")
    app_b_lines.append("")
    app_b_lines.append("== 学习与对外交流分享出处")
    app_b_lines.append("")
    app_b_lines.append("#ruled-table(")
    app_b_lines.append("  columns: (auto, auto, 1.0fr, 2.3fr),")
    app_b_lines.append("  align: (center + horizon, center + horizon, left + horizon, left + horizon),")
    app_b_lines.append("  row-pad: 0.45em,")
    app_b_lines.append("  header: ([序号], [板块], [作者], [标题 / 出处]),")
    for idx, (sec_lbl, author, title_lbl, src_lbl, url) in enumerate(appendix_b_article_rows, 1):
        if url:
            t_cell = f"[{typ_escape_plain(title_lbl)}（#link({typ_str(url)})[{typ_escape_plain(src_lbl)}]）]"
        else:
            t_cell = f"[{typ_escape_plain(title_lbl)}（{typ_escape_plain(src_lbl)}）]"
        app_b_lines.append(f"  [{idx}], {typ_content(sec_lbl)}, {typ_content(author)}, {t_cell},")
    app_b_lines.append(")")
    app_b_lines.append("")
    if res_contributors:
        app_b_lines.append("== 资料贡献者名单")
        app_b_lines.append("")
        app_b_lines.append(
            "以下为本手册公开学习资料的署名贡献者名单（按收录顺序去重整理，不含匿名及未署名分享；部分同学同时贡献了课程评价或经验分享）："
        )
        app_b_lines.append("")
        contrib_text = "、".join(typ_escape_plain(c) for c in res_contributors)
        app_b_lines.append(f"#blockquote[\n  {contrib_text}\n]")
        app_b_lines.append("")
    (appendix_out_dir / "b-sources.typ").write_text("\n".join(app_b_lines), encoding="utf-8")

    # Generate main.typ (4 Parts: 专业课程 / 公共课程 / 学习与备考 / 对外交流)
    p1_intro = " · ".join(
        f"#link(<{safe_label_id('c-', items[0][0])}>)[{gname.replace('课程', '').replace('环节', '')}]"
        for gname, items in part1_includes
    )
    p2_intro = " · ".join(
        f"#link(<{safe_label_id('c-', items[0][0])}>)[{gname.replace('课程', '')}]"
        for gname, items in part2_includes
    )

    main_lines = [
        '#import "book_local/bookly.typ": *',
        '#import "lib/star.typ": *',
        '#import "lib/cover.typ": star-cover',
        "",
        "#show: bookly.with(",
        '  config-options: (part-numbering: "1"),',
        '  title: "摘星手册",',
        '  author: "浙江大学生物医学工程与仪器科学学院《摘星手册》编写组",',
        f'  fonts: (body: {typ_str(body_font)}, math: "New Computer Modern Math", raw: "DejaVu Sans Mono"),',
        "  colors: (primary: star-blue),",
        "  theme: star-theme,",
        "  title-page: star-cover(",
        '    title: "摘星手册",',
        '    subtitle: "课程学业指导手册（2026版）",',
        '    year: "2026",',
        '    author: "浙江大学生物医学工程与仪器科学学院《摘星手册》编写组",',
        '    series: "生仪学院本科生成长指导系列手册",',
        '    institution: "浙 江 大 学 生 物 医 学 工 程 与 仪 器 科 学 学 院",',
        '    logo: image("images/college-logo.png", width: 62%),',
        "  ),",
        '  lang: "zh",',
        ")",
        "",
        "#show: front-matter",
        '#states.localization.update(json("configuration/zhaixing.json"))',
        '#include "body/front/send_word.typ"',
        '#include "body/front/committee_list.typ"',
        '#include "body/front/preface.typ"',
        "",
        "#star-toc",
        "#pagebreak(weak: true)",
        "",
        "#show: main-matter",
        "#counter(page).update(1)",
        "",
        "#show: body-style",
        '#star-part(cat.course.name, accent: cat.course.color, seed: 5, kind: "课程", unit: "项",',
        "  groups: (),",
        f"  intro: [{p1_intro}],",
        ")",
        "",
        "#let course-group(title, first: false) = {",
        "  if not first { pagebreak() }",
        "  [#metadata(title)<course-group-mark>]",
        "  {",
        "    show heading: none",
        "    heading(level: 2, numbering: none, outlined: false, bookmarked: true, title)",
        "  }",
        "}",
        "",
        "#{",
        "set heading(offset: 2)",
    ]
    for g_idx, (gname, items) in enumerate(part1_includes):
        first_arg = ", first: true" if g_idx == 0 else ""
        main_lines.append(f"course-group([{gname}]{first_arg})")
        for _, fn in items:
            main_lines.append(f'include "body/course/{fn}"')
        main_lines.append("")
    main_lines.append("}")
    main_lines.append("")
    main_lines.append("#metadata(none)<course-group-mark>")
    main_lines.append('#star-part([公共课程], accent: cat.course.color, seed: 13, kind: "课程", unit: "项",')
    main_lines.append("  groups: (),")
    main_lines.append(f"  intro: [{p2_intro}],")
    main_lines.append(")")
    main_lines.append("")
    main_lines.append("#{")
    main_lines.append("set heading(offset: 2)")
    for g_idx, (gname, items) in enumerate(part2_includes):
        first_arg = ", first: true" if g_idx == 0 else ""
        main_lines.append(f"course-group([{gname}]{first_arg})")
        for _, fn in items:
            main_lines.append(f'include "body/course/{fn}"')
        main_lines.append("")
    main_lines.append("}")
    main_lines.append("")
    main_lines.append("#metadata(none)<course-group-mark>")
    main_lines.append('#star-part([学习与备考], accent: cat.study.color, seed: 8, kind: "分享", unit: "项",')
    main_lines.append("  columns: 2, index-y: 59%,")
    main_lines.append("  intro: [专业学习与笔记方法、语言及校内测试备考经验与通用自学资料；测试政策请以当年官方通知为准。])")
    main_lines.append("#{")
    main_lines.append("set heading(offset: 1)")
    for fn in part3_files:
        main_lines.append(f'include "body/study/{fn}"')
    main_lines.append("}")
    main_lines.append("")
    main_lines.append('#star-part(cat.exchange.name, accent: cat.exchange.color, seed: 21, kind: "交流", unit: "篇",')
    main_lines.append("  columns: 2, index-y: 57%,")
    main_lines.append("  intro: [海外暑研、学期交换、短期访学、报销实务与国际竞赛的一手申请攻略。])")
    main_lines.append("#{")
    main_lines.append("set heading(offset: 1)")
    for fn in part4_files:
        main_lines.append(f'include "body/exchange/{fn}"')
    main_lines.append("}")
    main_lines.append("")
    main_lines.append('#[#metadata("part")<star-part-mark>]')
    main_lines.append("#show: appendix")
    main_lines.append("#pagebreak(weak: true)")
    main_lines.append("#{")
    main_lines.append("  show heading: none")
    main_lines.append("  heading(level: 1, numbering: none, outlined: false, bookmarked: true)[附录]")
    main_lines.append("}")
    main_lines.append("#{")
    main_lines.append("set heading(offset: 1)")
    main_lines.append('include "body/appendix/a-resources.typ"')
    main_lines.append('include "body/appendix/b-sources.typ"')
    main_lines.append("}")
    main_lines.append("")
    if (out_dir / "body" / "back" / "postscript.typ").exists():
        main_lines.append("#{")
        main_lines.append("set heading(numbering: none)")
        main_lines.append("states.isappendix.update(false)")
        main_lines.append('include "body/back/postscript.typ"')
        main_lines.append("}")
        main_lines.append("")
    main_lines.append("#back-cover(")
    main_lines.append("  resume: none, abstract: none,")
    main_lines.append('  logo: (block(width: 100%, align(center, image("images/college-logo.png", width: 68%))),),')
    main_lines.append(")")
    main_lines.append("")
    (out_dir / "main.typ").write_text("\n".join(main_lines), encoding="utf-8")

    summary = {
        "outDir": str(out_dir),
        "part1Chapters": sum(len(items) for _, items in part1_includes),
        "part2Chapters": sum(len(items) for _, items in part2_includes),
        "totalActiveCourses": len(ordered_active_courses),
        "compactedResourceOnlyCourses": compact_course_count,
        "totalReviews": len(appendix_b_course_rows),
        "part3StudyExamItems": len(part3_files),
        "part4ExchangeArticles": len(part4_files),
        "appendixALinks": total_app_a_links,
        "generalReadingLinks": sum(len(v) for v in reading_groups.values()),
        "resourceContributors": len(res_contributors),
    }
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate unified Typst handbook from data/ and handbook/template/.")
    parser.add_argument("--out", type=pathlib.Path, default=DEFAULT_OUT_DIR, help="Output Typst project directory")
    parser.add_argument("--font-dir", type=pathlib.Path, action="append", default=[], help="Extra font directories")
    parser.add_argument("--body-font", type=str, default=None, help="Explicit Typst body font family (auto-detected if omitted)")
    parser.add_argument("--pdf-out", type=pathlib.Path, default=None, help="Custom output PDF path (default: <out>/main.pdf)")
    parser.add_argument("--compile", action="store_true", help="Compile main.typ to PDF after generating")
    parser.add_argument("--strict-warnings", action="store_true", help="Exit non-zero if Typst emits any warnings")
    args = parser.parse_args()

    font_dirs = [TEMPLATE_DIR / "configuration", FONTS_DIR, *args.font_dir]
    body_font = detect_body_font(font_dirs, args.body_font)
    summary = generate_handbook(args.out, body_font=body_font)
    summary["bodyFont"] = body_font
    print(json.dumps(summary, ensure_ascii=False, indent=2))

    if args.compile:
        import typst

        src = args.out / "main.typ"
        pdf_out = args.pdf_out or (args.out / "main.pdf")
        pdf_out.parent.mkdir(parents=True, exist_ok=True)
        compile_font_dirs = [args.out / "configuration", FONTS_DIR, *args.font_dir]
        valid_font_paths = [str(d) for d in compile_font_dirs if d.exists()]
        pdf_bytes, warnings = typst.compile_with_warnings(
            str(src),
            root=str(args.out),
            font_paths=valid_font_paths,
            package_cache_path=str(args.out / "vendor" / "typst-packages"),
        )
        pdf_out.write_bytes(pdf_bytes)
        print(f"Compiled PDF: {pdf_out} ({len(pdf_bytes) / (1024 * 1024):.2f} MB), warnings={len(warnings)}")
        for w in warnings[:30]:
            print("  WARNING:", w)
        if args.strict_warnings and warnings:
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
