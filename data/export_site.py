# -*- coding: utf-8 -*-
"""Export data/ into ready-to-import JSON bundles for 摘星网站 (zju-zhaixing).
Outputs under data/exports/site/ (gitignored):
  - extra-courses.json  (all canonical courses & old/new CourseCode mappings)
  - reviews.json        (all course reviews, zero internal PII, compatible with import-submissions.ts --kind review)
  - resources.json      (all course-bound public external links, compatible with import-submissions.ts --kind resource)
  - export-summary.json (counts & skipped general links without courseCode)
"""
import json
from pathlib import Path
import yaml

DATA_DIR = Path(__file__).resolve().parent
OUT_DIR = DATA_DIR / "exports" / "site"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def split_fm(path: Path) -> tuple[dict, str]:
    txt = path.read_text(encoding="utf-8")
    end = txt.find("\n---\n", 4)
    return yaml.safe_load(txt[4:end]), txt[end + 5:].strip()


def main():
    cdata = json.loads((DATA_DIR / "courses.json").read_text(encoding="utf-8"))
    courses = cdata["courses"]

    # 1. All canonical courses & old/new CourseCodes (idempotent upsert: creates missing extra courses
    #    and attaches any newly supplemented old codes like 101C0350/101C0360/101C0251 onto existing courses)
    extra_courses = []
    for c in courses:
        extra_courses.append({
            "code": c["code"],
            "name": c["name"],
            "englishName": c.get("englishName"),
            "credits": float(c["credits"]),
            "departmentName": c["departmentName"],
            "campuses": c.get("campuses") or [],
            "description": c.get("courseCategory") or None,
            "codes": [
                {
                    "code": cc["code"],
                    "codeSystem": cc["codeSystem"],
                    "credits": float(cc["credits"]),
                    "isPrimary": bool(cc["isPrimary"]),
                    "sortOrder": idx,
                }
                for idx, cc in enumerate(c["codes"])
            ],
        })
    (OUT_DIR / "extra-courses.json").write_text(
        json.dumps(extra_courses, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # 2. Course Reviews (compatible with scripts/import-submissions.ts --kind review)
    rev_rows = []
    for p in sorted((DATA_DIR / "reviews").rglob("*.md")):
        fm, body = split_fm(p)
        sig = fm["signatureMode"]
        src_type = fm["sourceType"]
        src_cite = fm.get("sourceUrlOrCitation")
        if src_type != "ORIGINAL" and not src_cite:
            src_cite = fm.get("sourceAttributionNote") or "CC98 论坛整理稿"
        ratings = fm.get("ratings") or {}

        row = {
            "manuscriptCode": fm["manuscriptCode"],
            "courseCode": fm["courseCode"],
            "term": fm.get("term") or "未知",
            "teacherNamesText": fm.get("teacherNamesText") or "未知",
            "teachingClass": fm.get("teachingClass"),
            "campusesJson": json.dumps(fm.get("campuses") or [], ensure_ascii=False),
            "enrollmentRole": fm.get("enrollmentRole"),
            "finalGrade": fm.get("finalGrade"),
            "signatureMode": sig,
            "displayAuthor": None if sig == "ANONYMOUS" else fm.get("displayAuthor"),
            "authorCollege": fm.get("authorCollege") or "",
            "sourceType": src_type,
            "sourceUrlOrCitation": src_cite,
            "sourceAttributionNote": fm.get("sourceAttributionNote"),
            "ratingRecommend": ratings.get("recommend"),
            "ratingDifficulty": ratings.get("difficulty"),
            "ratingWorkload": ratings.get("workload"),
            "ratingExam": ratings.get("exam"),
            "ratingGain": ratings.get("gain"),
            "submissionMode": "INLINE_TEXT",
            "contentMarkdown": body,
            "recommendedResources": fm.get("recommendedResources"),
            "rightsConfirmed": bool(fm.get("rightsConfirmed", True)),
            "watermarkChecked": True,
        }
        rev_rows.append(row)

    # Sort deterministically by manuscriptCode
    rev_rows.sort(key=lambda r: r["manuscriptCode"])
    (OUT_DIR / "reviews.json").write_text(
        json.dumps(rev_rows, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # 3. Course-bound Public External Resources (compatible with --kind resource)
    raw_res = json.loads((DATA_DIR / "resources.json").read_text(encoding="utf-8"))
    res_rows = []
    skipped_general = []
    for r in raw_res:
        if not r.get("courseCode"):
            skipped_general.append({"manuscriptCode": r["manuscriptCode"], "title": r["title"], "url": r["externalUrl"]})
            continue
        sig = r.get("signatureMode") or "ANONYMOUS"
        res_rows.append({
            "manuscriptCode": r["manuscriptCode"],
            "courseCode": r["courseCode"],
            "title": r["title"],
            "category": r["category"],
            "externalUrl": r["externalUrl"],
            "accessCode": r.get("accessCode"),
            "accessNote": r.get("accessNote"),
            "term": r.get("term"),
            "signatureMode": sig,
            "displayAuthor": None if sig == "ANONYMOUS" else r.get("displayAuthor"),
            "rightsConfirmed": bool(r.get("rightsConfirmed", True)),
            "watermarkChecked": True,
        })
    (OUT_DIR / "resources.json").write_text(
        json.dumps(res_rows, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    summary = {
        "extraCoursesCount": len(extra_courses),
        "reviewsCount": len(rev_rows),
        "resourcesCount": len(res_rows),
        "skippedGeneralResourcesWithoutCourseCode": len(skipped_general),
        "skippedGeneralDetails": skipped_general,
    }
    (OUT_DIR / "export-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps({k: v for k, v in summary.items() if k != "skippedGeneralDetails"}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
