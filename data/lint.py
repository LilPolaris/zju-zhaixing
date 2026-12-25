# -*- coding: utf-8 -*-
"""Unified Data Linter for data/.
Checks schema compliance, ZJU 5.0 GPA format, courseCode integrity, privacy boundaries,
clean URLs, image references, and zero leftover Typst syntax.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path
import yaml

DATA_DIR = Path(__file__).resolve().parent
REPO_DIR = DATA_DIR.parent
TEMPLATE_DIR = REPO_DIR / "handbook" / "template"

VALID_SIG = {"REAL_NAME", "NICKNAME", "ANONYMOUS"}
VALID_SRC = {"ORIGINAL", "CC98_REPOST", "AUTHORIZED_REPOST"}
VALID_ROLE = {"MAJOR_REQUIRED", "MAJOR_ELECTIVE", "CROSS_MAJOR_ELECTIVE", "MINOR", "GENERAL_ELECTIVE", "OTHER"}
VALID_CAMPUS = {"紫金港", "玉泉", "西溪", "华家池", "之江", "舟山", "海宁", "其他/线上", "其他·线上"}
VALID_TAGS = {"闭卷", "开卷", "半开卷", "大作业", "实验重", "小组汇报", "考勤点名", "不点名", "给分好", "论文考核"}
VALID_RES_CAT = {"SLIDES_SYLLABUS", "STUDY_NOTES", "PAST_EXAMS", "LAB_GUIDE", "CC98_LINK", "OTHER"}
VALID_ART_CAT = {"MAJOR_EXPERIENCE", "EXCHANGE_EXPERIENCE"}

TERM_RE = re.compile(r"^\d{4}-\d{4}学年(?:秋冬|春夏|秋|冬|春|夏|短学期)$")
GPA_RE = re.compile(r"^(?:[0-4]\.\d|5\.0)(?:–(?:[0-4]\.\d|5\.0))?$|^通过$|^不通过$")
URL_RE = re.compile(r"^https?://[^\s<>\"'，。；、]+$", re.I)
PHONE_RE = re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)")
LEFTOVER_TYPST_RE = re.compile(r"#(?:set|show|let|import|text|link|block|review|tips|warn|ratio-bar|ruled-table|rating-row|facts|photo|link-list|blockquote|note|h|v|linebreak|sparkle|tag|underline|highlight|context)\b|counter\(page\)|<fig-|<bu-")
TYPST_PLUS_LIST_RE = re.compile(r"(?:^|\n)\+\s+")
EMPTY_MD_LINK_RE = re.compile(r"\[[^\]]+\]\(none\)", re.I)
NOISE_RE = re.compile(r"点击下载文件|［原帖配图：|复制本链接到浏览器或者打开【CC98】微信小程序查看")


def split_frontmatter(path: Path) -> tuple[dict | None, str]:
    txt = path.read_text(encoding="utf-8")
    if not txt.startswith("---\n"):
        return None, txt
    end = txt.find("\n---\n", 4)
    if end == -1:
        return None, txt
    fm = yaml.safe_load(txt[4:end])
    body = txt[end + 5:].strip()
    return fm, body


def main():
    errors = []
    warnings = []

    cdata = json.loads((DATA_DIR / "courses.json").read_text(encoding="utf-8"))
    courses_by_code = {c["code"]: c for c in cdata["courses"]}

    seen_codes = set()
    rev_files = sorted((DATA_DIR / "reviews").rglob("*.md"))
    grade_dist = Counter()
    term_note_count = 0
    courses_with_reviews = set()

    for p in rev_files:
        rel = str(p.relative_to(DATA_DIR))
        fm, body = split_frontmatter(p)
        if not isinstance(fm, dict):
            errors.append(f"{rel}: 缺少合法 YAML Frontmatter")
            continue

        mc = fm.get("manuscriptCode")
        if not mc or not re.fullmatch(r"ZX-\d{4}-\d{4}", str(mc)):
            errors.append(f"{rel}: manuscriptCode 非法 ({mc})")
        elif mc in seen_codes:
            errors.append(f"{rel}: manuscriptCode 重复 ({mc})")
        seen_codes.add(mc)

        cc = fm.get("courseCode")
        if cc not in courses_by_code:
            errors.append(f"{rel}: courseCode 未命中 courses.json ({cc})")
        else:
            courses_with_reviews.add(cc)
            if fm.get("courseName") != courses_by_code[cc]["name"]:
                errors.append(f"{rel}: courseName({fm.get('courseName')}) 与 courses.json({courses_by_code[cc]['name']}) 不一致")

        term = fm.get("term")
        if term is not None and not TERM_RE.match(str(term)):
            errors.append(f"{rel}: term 格式不规范 ({term})")
        if fm.get("termNote"):
            term_note_count += 1

        fg = fm.get("finalGrade")
        if fg is not None:
            if not GPA_RE.match(str(fg)):
                errors.append(f"{rel}: finalGrade 未归一为五分制 ({fg})")
            else:
                grade_dist[str(fg)] += 1

        sm = fm.get("signatureMode")
        da = fm.get("displayAuthor")
        if sm not in VALID_SIG:
            errors.append(f"{rel}: signatureMode 非法 ({sm})")
        if sm == "ANONYMOUS" and da is not None:
            errors.append(f"{rel}: 匿名稿件 displayAuthor 必须为 null ({da})")
        if sm != "ANONYMOUS" and not da:
            errors.append(f"{rel}: 非匿名稿件缺少 displayAuthor")
        if da and (PHONE_RE.search(str(da)) or "cc98账号" in str(da).lower()):
            errors.append(f"{rel}: displayAuthor 含手机号或杂质 ({da})")

        st = fm.get("sourceType")
        if st not in VALID_SRC:
            errors.append(f"{rel}: sourceType 非法 ({st})")
        url = fm.get("sourceUrlOrCitation")
        if url and (not URL_RE.match(str(url)) or "复制本链接" in str(url)):
            errors.append(f"{rel}: sourceUrlOrCitation 含脏字符或非标准 URL ({url})")

        role = fm.get("enrollmentRole")
        if role is not None and role not in VALID_ROLE:
            errors.append(f"{rel}: enrollmentRole 非法 ({role})")

        for cp in fm.get("campuses") or []:
            if cp not in VALID_CAMPUS:
                errors.append(f"{rel}: 非法校区 ({cp})")

        for tg in fm.get("tags") or []:
            if tg not in VALID_TAGS:
                errors.append(f"{rel}: 非法标签 ({tg})")

        ratings = fm.get("ratings") or {}
        for rk, rv in ratings.items():
            if rv is not None and (
                isinstance(rv, bool)
                or not isinstance(rv, (int, float))
                or not (0.5 <= float(rv) <= 5.0)
            ):
                errors.append(f"{rel}: 评分 {rk} 非 0.5..5.0 数值 ({rv})")

        if not body:
            errors.append(f"{rel}: 正文为空")
        if LEFTOVER_TYPST_RE.search(str(fm.get("title") or "")):
            errors.append(f"{rel}: title 残留 Typst 宏 ({fm.get('title')})")
        if LEFTOVER_TYPST_RE.search(body):
            matches = LEFTOVER_TYPST_RE.findall(body)
            errors.append(f"{rel}: 正文残留 Typst 宏 {matches[:5]}")
        if TYPST_PLUS_LIST_RE.search(body):
            errors.append(f"{rel}: 正文残留 Typst `+ ` 编号列表语法")
        if EMPTY_MD_LINK_RE.search(body):
            errors.append(f"{rel}: 正文存在空链接 [...](none)")
        if NOISE_RE.search(body):
            errors.append(f"{rel}: 正文残留平台占位符/噪声 ({NOISE_RE.findall(body)[:3]})")
        if PHONE_RE.search(body):
            warnings.append(f"{rel}: 正文检测到疑似 11 位手机号，请核查是否隐私")

    # Check articles
    art_files = sorted((DATA_DIR / "articles").rglob("*.md"))
    for p in art_files:
        rel = str(p.relative_to(DATA_DIR))
        fm, body = split_frontmatter(p)
        if not isinstance(fm, dict):
            errors.append(f"{rel}: 缺少合法 YAML Frontmatter")
            continue
        mc = fm.get("manuscriptCode")
        if not mc or not re.fullmatch(r"ZX-ART-\d{4}-\d{4}", str(mc)):
            errors.append(f"{rel}: manuscriptCode 非法 ({mc})")
        elif mc in seen_codes:
            errors.append(f"{rel}: manuscriptCode 重复 ({mc})")
        seen_codes.add(mc)
        if fm.get("category") not in VALID_ART_CAT:
            errors.append(f"{rel}: category 非法 ({fm.get('category')})")
        if not body:
            errors.append(f"{rel}: 正文为空")
        if LEFTOVER_TYPST_RE.search(str(fm.get("title") or "")):
            errors.append(f"{rel}: title 残留 Typst 宏 ({fm.get('title')})")
        if LEFTOVER_TYPST_RE.search(body):
            errors.append(f"{rel}: 正文残留 Typst 宏 {LEFTOVER_TYPST_RE.findall(body)[:5]}")
        if TYPST_PLUS_LIST_RE.search(body):
            errors.append(f"{rel}: 正文残留 Typst `+ ` 编号列表语法")
        if EMPTY_MD_LINK_RE.search(body):
            errors.append(f"{rel}: 正文存在空链接 [...](none)")
        if NOISE_RE.search(body):
            errors.append(f"{rel}: 正文残留平台占位符/噪声 ({NOISE_RE.findall(body)[:3]})")
        # Verify referenced images exist in data/assets/ or handbook/template/
        for im in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", body):
            if not im.startswith("http") and not (DATA_DIR / "assets" / im).exists() and not (TEMPLATE_DIR / im).exists():
                errors.append(f"{rel}: 引用图片不存在 ({im})")

    # Check resources.json
    res_list = json.loads((DATA_DIR / "resources.json").read_text(encoding="utf-8"))
    for idx, r in enumerate(res_list, 1):
        mc = r.get("manuscriptCode")
        if not mc or not re.fullmatch(r"ZX-FILE-\d{4}-\d{4}", str(mc)):
            errors.append(f"resources[{idx}]: manuscriptCode 非法 ({mc})")
        elif mc in seen_codes:
            errors.append(f"resources[{idx}]: manuscriptCode 重复 ({mc})")
        seen_codes.add(mc)
        cc = r.get("courseCode")
        if cc is not None and cc not in courses_by_code:
            errors.append(f"resources[{idx}]: courseCode 未命中 courses.json ({cc})")
        if r.get("category") not in VALID_RES_CAT:
            errors.append(f"resources[{idx}]: category 非法 ({r.get('category')})")
        url = r.get("externalUrl") or ""
        if not URL_RE.match(url):
            errors.append(f"resources[{idx}]: externalUrl 非法 ({url})")

    print("=== 摘星统一数据（data/）Linter 体检报告 ===")
    print(f"课程总表: {len(courses_by_code)} 门标准课程（已有评价覆盖 {len(courses_with_reviews)} 门）")
    print(f"课程评价: {len(rev_files)} 篇（含规范五分制成绩 {sum(grade_dist.values())} 篇: {dict(grade_dist.most_common())}）")
    print(f"  - 相对年级学期备注（termNote 如大二秋冬，term=null）: {term_note_count} 篇")
    print(f"经验专栏: {len(art_files)} 篇")
    print(f"公开外链: {len(res_list)} 条")
    print(f"错误 (ERRORS): {len(errors)}")
    print(f"提醒 (WARNINGS): {len(warnings)}")
    if errors:
        print("\n--- ERRORS ---")
        for e in errors[:40]:
            print("  [ERR]", e)
    if warnings:
        print("\n--- WARNINGS ---")
        for w in warnings[:20]:
            print("  [WARN]", w)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
