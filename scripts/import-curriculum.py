"""读取生仪课程总览，导出 JSON / PostgreSQL SQL，或直接导入 PostgreSQL。"""
import argparse
import importlib
import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

from openpyxl import load_workbook


PROJECT_ROOT = Path(__file__).resolve().parents[1]
COLLEGE = {
    "code": "CBEIS",
    "name": "生物医学工程与仪器科学学院",
    "shortName": "生仪学院",
    "isPrimary": True,
}
DEMO_TABLES = (
    "ContentReport", "ReviewVote", "AuditLog", "Review", "CourseResource", "CourseRelation",
    "CourseTeacher", "Teacher", "CurriculumCourse", "CurriculumModule",
    "CurriculumPlan", "CourseCode", "Course", "Article", "ManuscriptSequence",
)
DEMO_USER_IDS = ("3230100001", "3220100008", "3230100002")
SPLIT_CONFIG_PATH = PROJECT_ROOT / "src" / "data" / "course-code-splits.json"


def sheet_records(sheet, columns, optional_columns=()):
    rows = sheet.iter_rows(min_row=5, values_only=True)
    header = next(rows)
    indexes = [header.index(column) for column in columns]
    opt_indexes = [header.index(column) if column in header else None for column in optional_columns]
    for row in rows:
        if any(value is not None for value in row):
            yield [row[index] for index in indexes] + [
                row[index] if index is not None else None for index in opt_indexes
            ]


def optional_text(value):
    return None if value in (None, "") else str(value).strip()


def load_force_split_codes():
    if not SPLIT_CONFIG_PATH.is_file():
        return set()
    parsed = json.loads(SPLIT_CONFIG_PATH.read_text(encoding="utf-8"))
    raw = parsed.get("forceSplitCodes", []) if isinstance(parsed, dict) else []
    return {str(code).strip().upper() for code in raw if isinstance(code, str) and code.strip()}


def infer_code_system(code, raw_system):
    text = optional_text(raw_system) or ""
    if "新" in text or text.upper() == "NEW":
        return "NEW"
    if "老" in text or "旧" in text or text.upper() == "OLD":
        return "OLD"
    return "NEW" if re.match(r"^[A-Z]{2,}", code) else "OLD"


def read_curriculum(path):
    force_split_codes = load_force_split_codes()
    workbook = load_workbook(path, read_only=True, data_only=True)
    try:
        raw_courses = []
        raw_course_by_code = {}
        for code, name, credits, department, raw_system in sheet_records(
            workbook["代码与培养方案"],
            ["课程代码", "教务课程名称", "教务学分", "开课部门"],
            optional_columns=["代码体系"],
        ):
            code = optional_text(code)
            name = optional_text(name)
            if not code or code in raw_course_by_code or not name:
                raise ValueError("课程代码或名称为空，或课程代码有重复")
            credits = float(credits) if credits is not None else math.nan
            if not math.isfinite(credits):
                raise ValueError(f"课程 {code} 的教务学分无效")
            item = {
                "code": code,
                "name": name,
                "credits": credits,
                "departmentName": optional_text(department) or "",
                "codeSystem": infer_code_system(code, raw_system),
            }
            raw_course_by_code[code] = item
            raw_courses.append(item)
        if not raw_courses:
            raise ValueError("课程代码清单为空")

        plans = {}
        raw_mappings = []
        plans_by_code = {}
        for pos, (code, plan, module, category, credits, term) in enumerate(
            sheet_records(workbook["各届修读要求"], [
                "课程代码", "培养方案", "课程模块", "课程类别", "方案学分", "建议修读学期",
            ]), start=1,
        ):
            code = optional_text(code)
            match = re.fullmatch(r"(\d{4})级(.*)", plan) if isinstance(plan, str) else None
            if code not in raw_course_by_code or not match or not module:
                raise ValueError(f"无法匹配培养方案第 {pos + 5} 行")
            year, track = match.groups()
            year = int(year)
            track = "" if track == "普通班" else track
            title = f"生物医学工程 {plan} 培养方案"
            entry = plans.setdefault((year, track), {
                "entryYear": year, "track": track, "title": title,
            })
            if entry["title"] != title:
                raise ValueError(f"培养方案第 {pos + 5} 行的方案名称冲突")
            plans_by_code.setdefault(code, set()).add((year, track))
            raw_mappings.append({
                "rawCode": code,
                "entryYear": year,
                "track": track,
                "moduleName": str(module).strip(),
                "category": optional_text(category) or "",
                "planCredits": optional_text(credits),
                "recommendedTerm": optional_text(term),
                "sortOrder": pos,
                "isRequired": True if "必修" in (optional_text(category) or "")
                else False if "选修" in (optional_text(category) or "")
                else None,
            })
        if not raw_mappings:
            raise ValueError("培养方案映射为空")

        raw_openings = []
        if "开课记录" in workbook.sheetnames:
            for code, year_text, sem_text, teacher_text in sheet_records(
                workbook["开课记录"], ["课程代码", "学年", "学期", "授课教师"],
            ):
                code = optional_text(code)
                teacher_text = optional_text(teacher_text)
                if not code or code not in raw_course_by_code or not teacher_text:
                    continue
                yr = optional_text(year_text) or ""
                sem = optional_text(sem_text) or ""
                term = f"{yr}学年{sem}" if yr else (sem or None)
                raw_openings.append({
                    "rawCode": code,
                    "term": term,
                    "teacherText": teacher_text,
                })
    finally:
        workbook.close()

    # 按「同名 + 同开课院系 + 同届培养方案不并存」自动归并新旧代码，forceSplitCodes 显式跳过归并。
    grouped_candidates = {}
    for item in raw_courses:
        key = (item["name"], item["departmentName"])
        grouped_candidates.setdefault(key, []).append(item)

    merged_groups = []
    for members in grouped_candidates.values():
        forced = [m for m in members if m["code"].upper() in force_split_codes]
        eligible = [m for m in members if m["code"].upper() not in force_split_codes]
        for item in forced:
            merged_groups.append([item])
        if len(eligible) <= 1:
            if eligible:
                merged_groups.append(eligible)
            continue

        has_same_plan_overlap = False
        seen_plans = set()
        for item in eligible:
            item_plans = plans_by_code.get(item["code"], set())
            if seen_plans & item_plans:
                has_same_plan_overlap = True
                break
            seen_plans |= item_plans

        if has_same_plan_overlap:
            for item in eligible:
                merged_groups.append([item])
        else:
            merged_groups.append(eligible)

    def code_rank(item):
        years = [yr for yr, _ in plans_by_code.get(item["code"], set())]
        return (
            1 if item["codeSystem"] == "NEW" else 0,
            max(years) if years else 0,
            min(years) if years else 0,
            item["code"],
        )

    courses = []
    course_codes = []
    code_to_primary = {}
    for group in merged_groups:
        ordered = sorted(group, key=code_rank, reverse=True)
        primary = ordered[0]
        courses.append({
            "code": primary["code"],
            "name": primary["name"],
            "credits": primary["credits"],
            "departmentName": primary["departmentName"],
        })
        for idx, item in enumerate(ordered):
            code_to_primary[item["code"]] = primary["code"]
            course_codes.append({
                "code": item["code"],
                "primaryCourseCode": primary["code"],
                "codeSystem": item["codeSystem"],
                "credits": item["credits"],
                "isPrimary": idx == 0,
                "sortOrder": idx,
            })

    mappings = []
    mapping_keys = set()
    for item in raw_mappings:
        primary_code = code_to_primary[item["rawCode"]]
        key = (item["entryYear"], item["track"], item["moduleName"], primary_code, item["category"])
        if key in mapping_keys:
            raise ValueError(
                f"归并后培养方案修读要求重复：{item['entryYear']}级{item['track']} {item['moduleName']} {primary_code} ({item['rawCode']})"
            )
        mapping_keys.add(key)
        mappings.append({
            "courseCode": primary_code,
            "planCourseCode": item["rawCode"],
            "entryYear": item["entryYear"],
            "track": item["track"],
            "moduleName": item["moduleName"],
            "category": item["category"],
            "planCredits": item["planCredits"],
            "recommendedTerm": item["recommendedTerm"],
            "sortOrder": item["sortOrder"],
            "isRequired": item["isRequired"],
        })

    course_dept_by_primary = {c["code"]: c["departmentName"] for c in courses}
    teacher_keys = {}
    course_teacher_map = {}
    for opening in raw_openings:
        primary_code = code_to_primary.get(opening["rawCode"])
        if not primary_code:
            continue
        dept_name = course_dept_by_primary.get(primary_code, "")
        for part in re.split(r"[、,，;；/]+", opening["teacherText"]):
            teacher_name = re.sub(r"\s+", " ", part).strip()
            if not teacher_name or teacher_name in ("无", "-", "未知"):
                continue
            t_key = (teacher_name, dept_name)
            if t_key not in teacher_keys:
                teacher_keys[t_key] = {"name": teacher_name, "departmentName": dept_name}
            ct_key = (primary_code, teacher_name, dept_name)
            prev_term = course_teacher_map.get(ct_key)
            next_term = opening["term"]
            if ct_key not in course_teacher_map or (next_term and (not prev_term or next_term > prev_term)):
                course_teacher_map[ct_key] = next_term

    teachers = sorted(teacher_keys.values(), key=lambda t: (t["departmentName"], t["name"]))
    course_teachers = [
        {
            "courseCode": primary_code,
            "teacherName": teacher_name,
            "departmentName": dept_name,
            "recentTerm": recent_term,
        }
        for (primary_code, teacher_name, dept_name), recent_term in sorted(course_teacher_map.items())
    ]

    return {
        "college": COLLEGE,
        "courses": courses,
        "courseCodes": course_codes,
        "teachers": teachers,
        "courseTeachers": course_teachers,
        "plans": list(plans.values()),
        "mappings": mappings,
    }


def sql_value(value):
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, str):
        if "\x00" in value:
            raise ValueError("工作簿包含 PostgreSQL 文本字段不支持的空字符")
        return "E'" + value.replace("\\", "\\\\").replace("'", "''") + "'"
    return str(value)


def insert_rows(table, records, fields):
    rows = (", ".join(sql_value(record[field]) for field in fields) for record in records)
    return f"INSERT INTO {table} VALUES\n(" + "),\n(".join(rows) + ");\n"


def build_sql(data, clean_demo=False, schema=None, allow_wipe_submissions=False):
    sql = "BEGIN;\n"
    if schema is not None:
        identifier = '"' + schema.replace('"', '""') + '"'
        sql += f"SET LOCAL search_path TO {identifier};\n"
    if clean_demo:
        if not allow_wipe_submissions:
            sql += (
                "DO $$\nBEGIN\n"
                "  IF EXISTS (SELECT 1 FROM \"Review\")\n"
                "     OR EXISTS (SELECT 1 FROM \"CourseResource\")\n"
                "     OR EXISTS (SELECT 1 FROM \"AuditLog\") THEN\n"
                "    RAISE EXCEPTION '拒绝执行 --clean-demo：目标库已包含评价/资料/审计日志，如确为演示库需显式传入 --force-wipe-submissions';\n"
                "  END IF;\nEND $$;\n"
            )
        sql += "".join(f'DELETE FROM "{table}";\n' for table in DEMO_TABLES)
        users = ", ".join(map(sql_value, DEMO_USER_IDS))
        sql += f'DELETE FROM "User" WHERE "zjuId" IN ({users});\n'
    sql += """
CREATE TEMP TABLE courses_in (code text PRIMARY KEY, name text, credits double precision, department text)
ON COMMIT DROP;
CREATE TEMP TABLE course_codes_in (code text PRIMARY KEY, primary_code text, code_system text, credits double precision, is_primary boolean, sort_order int)
ON COMMIT DROP;
CREATE TEMP TABLE plans_in (yr int, track text, title text, PRIMARY KEY (yr, track))
ON COMMIT DROP;
CREATE TEMP TABLE map_in (code text, plan_code text, yr int, track text, module text, category text,
                          credits text, term text, pos int, required boolean,
                          PRIMARY KEY (yr, track, module, code, category))
ON COMMIT DROP;
"""
    sql += insert_rows("courses_in", data["courses"], ("code", "name", "credits", "departmentName"))
    sql += insert_rows("course_codes_in", data["courseCodes"], ("code", "primaryCourseCode", "codeSystem", "credits", "isPrimary", "sortOrder"))
    sql += insert_rows("plans_in", data["plans"], ("entryYear", "track", "title"))
    sql += insert_rows("map_in", data["mappings"], (
        "courseCode", "planCourseCode", "entryYear", "track", "moduleName", "category", "planCredits",
        "recommendedTerm", "sortOrder", "isRequired",
    ))
    values = ", ".join(sql_value(data["college"][field]) for field in ("code", "name", "shortName", "isPrimary"))
    sql += f"""
INSERT INTO "College" (id,code,name,"shortName","isPrimary")
VALUES (gen_random_uuid()::text,{values})
ON CONFLICT (code) DO UPDATE SET name=excluded.name, "shortName"=excluded."shortName",
  "isPrimary"=excluded."isPrimary";
"""
    sql += """
INSERT INTO "Course" (id,code,name,credits,"departmentName","departmentId","campusesJson","createdAt","updatedAt")
SELECT gen_random_uuid()::text, i.code, i.name, i.credits, i.department, d.id, '[]', now(), now()
FROM courses_in i
LEFT JOIN LATERAL (
  SELECT c.id FROM "College" c WHERE i.department IN (c.name,c."shortName")
  ORDER BY (i.department=c.name) DESC, c.code LIMIT 1
) d ON true
ON CONFLICT (code) DO UPDATE SET name=excluded.name, credits=excluded.credits,
  "departmentName"=excluded."departmentName", "departmentId"=excluded."departmentId", "updatedAt"=now();

-- 若目标库中存在历史单码建档的旧 Course 行，无损合并其关联评价/资料/教师/关系到主 Course 后再清理冗余旧行
CREATE TEMP TABLE legacy_merge ON COMMIT DROP AS
SELECT old_c.id AS old_id, old_c.code AS old_code, new_c.id AS target_id
FROM course_codes_in cc
JOIN "Course" old_c ON old_c.code = cc.code
JOIN "Course" new_c ON new_c.code = cc.primary_code
WHERE old_c.id <> new_c.id;

UPDATE "Review" r
SET "courseCodeSnapshot" = COALESCE(r."courseCodeSnapshot", lm.old_code),
    "courseId" = lm.target_id
FROM legacy_merge lm
WHERE r."courseId" = lm.old_id;

UPDATE "CourseResource" cr
SET "courseCodeSnapshot" = COALESCE(cr."courseCodeSnapshot", lm.old_code),
    "courseId" = lm.target_id
FROM legacy_merge lm
WHERE cr."courseId" = lm.old_id;

INSERT INTO "CourseTeacher" (id,"courseId","teacherId","recentTerm")
SELECT gen_random_uuid()::text, lm.target_id, ct."teacherId", ct."recentTerm"
FROM "CourseTeacher" ct
JOIN legacy_merge lm ON ct."courseId" = lm.old_id
ON CONFLICT ("courseId","teacherId") DO NOTHING;

DELETE FROM "CourseTeacher" ct
USING legacy_merge lm
WHERE ct."courseId" = lm.old_id;

INSERT INTO "CourseRelation" (id,"courseId","relatedCourseId","relationType",note)
SELECT gen_random_uuid()::text,
       COALESCE(lm1.target_id, rel."courseId"),
       COALESCE(lm2.target_id, rel."relatedCourseId"),
       rel."relationType",
       rel.note
FROM "CourseRelation" rel
LEFT JOIN legacy_merge lm1 ON rel."courseId" = lm1.old_id
LEFT JOIN legacy_merge lm2 ON rel."relatedCourseId" = lm2.old_id
WHERE (lm1.old_id IS NOT NULL OR lm2.old_id IS NOT NULL)
  AND COALESCE(lm1.target_id, rel."courseId") <> COALESCE(lm2.target_id, rel."relatedCourseId")
ON CONFLICT ("courseId","relatedCourseId","relationType") DO NOTHING;

DELETE FROM "CourseRelation" rel
USING legacy_merge lm
WHERE rel."courseId" = lm.old_id OR rel."relatedCourseId" = lm.old_id;

DELETE FROM "CurriculumCourse" cc
USING legacy_merge lm
WHERE cc."courseId" = lm.old_id;

DELETE FROM "Course" c
USING legacy_merge lm
WHERE c.id = lm.old_id;

INSERT INTO "CourseCode" (id,"courseId",code,"codeSystem",credits,"isPrimary","sortOrder","createdAt","updatedAt")
SELECT gen_random_uuid()::text, c.id, cc.code, cc.code_system, cc.credits, cc.is_primary, cc.sort_order, now(), now()
FROM course_codes_in cc
JOIN "Course" c ON c.code = cc.primary_code
ON CONFLICT (code) DO UPDATE SET
  "courseId"=excluded."courseId",
  "codeSystem"=excluded."codeSystem",
  credits=excluded.credits,
  "isPrimary"=excluded."isPrimary",
  "sortOrder"=excluded."sortOrder",
  "updatedAt"=now();

INSERT INTO "CurriculumPlan" (id,"collegeId","entryYear",track,title,"updatedAt")
SELECT gen_random_uuid()::text,c.id,p.yr,p.track,p.title,now()
FROM plans_in p JOIN "College" c ON c.code='CBEIS'
ON CONFLICT ("collegeId","entryYear",track) DO UPDATE SET title=excluded.title,"updatedAt"=now();

CREATE TEMP TABLE mapped_plans ON COMMIT DROP AS
SELECT m.*,p.id AS plan_id FROM map_in m
JOIN "College" c ON c.code='CBEIS'
JOIN "CurriculumPlan" p ON p."collegeId"=c.id AND p."entryYear"=m.yr AND p.track=m.track;

INSERT INTO "CurriculumModule" (id,"planId",name,"sortOrder")
SELECT gen_random_uuid()::text,plan_id,module,min(pos) FROM mapped_plans GROUP BY plan_id,module
ON CONFLICT ("planId",name) DO UPDATE SET "sortOrder"=excluded."sortOrder";

INSERT INTO "CurriculumCourse" (id,"moduleId","courseId","courseCode",category,"planCredits","recommendedTerm","sortOrder","isRequired")
SELECT gen_random_uuid()::text,cm.id,c.id,m.plan_code,m.category,m.credits,m.term,m.pos,m.required
FROM mapped_plans m JOIN "CurriculumModule" cm ON cm."planId"=m.plan_id AND cm.name=m.module
JOIN "Course" c ON c.code=m.code
ON CONFLICT ("moduleId","courseId",category) DO UPDATE SET
  "courseCode"=excluded."courseCode",
  "planCredits"=excluded."planCredits",
  "recommendedTerm"=excluded."recommendedTerm",
  "sortOrder"=excluded."sortOrder",
  "isRequired"=excluded."isRequired";
"""
    if data.get("teachers") and data.get("courseTeachers"):
        sql += """
CREATE TEMP TABLE teachers_in (name text, department text, PRIMARY KEY (name, department))
ON COMMIT DROP;
CREATE TEMP TABLE course_teachers_in (course_code text, teacher_name text, department text, recent_term text,
  PRIMARY KEY (course_code, teacher_name, department))
ON COMMIT DROP;
"""
        sql += insert_rows("teachers_in", data["teachers"], ("name", "departmentName"))
        sql += insert_rows("course_teachers_in", data["courseTeachers"], (
            "courseCode", "teacherName", "departmentName", "recentTerm",
        ))
        sql += """
INSERT INTO "Teacher" (id,name,"departmentName","createdAt")
SELECT gen_random_uuid()::text, t.name, t.department, now()
FROM teachers_in t
ON CONFLICT (name,"departmentName") DO NOTHING;

INSERT INTO "CourseTeacher" (id,"courseId","teacherId","recentTerm")
SELECT gen_random_uuid()::text, c.id, t.id, ct.recent_term
FROM course_teachers_in ct
JOIN "Course" c ON c.code = ct.course_code
JOIN "Teacher" t ON t.name = ct.teacher_name AND t."departmentName" = ct.department
ON CONFLICT ("courseId","teacherId") DO UPDATE SET
  "recentTerm" = CASE
    WHEN excluded."recentTerm" IS NOT NULL AND ("CourseTeacher"."recentTerm" IS NULL OR excluded."recentTerm" > "CourseTeacher"."recentTerm")
    THEN excluded."recentTerm"
    ELSE "CourseTeacher"."recentTerm"
  END;
"""
    sql += "COMMIT;\n"
    return sql


def emit(path, content):
    encoded = content.encode("utf-8")
    if path == Path("-"):
        sys.stdout.buffer.write(encoded)
    else:
        path.write_bytes(encoded)


def read_database_url():
    if "DATABASE_URL" in os.environ:
        return os.environ["DATABASE_URL"]
    env_file = PROJECT_ROOT / ".env"
    if env_file.is_file():
        for line in env_file.read_text(encoding="utf-8-sig").splitlines():
            match = re.match(r"^\s*(?:export\s+)?DATABASE_URL\s*=\s*(.*)$", line)
            if match:
                value = match[1].strip()
                if value and value[0] in "'\"":
                    quoted = re.fullmatch(r"""(['"])(.*?)\1\s*(?:#.*)?""", value)
                    return quoted[2] if quoted else ""
                return value.split("#", 1)[0].strip()
    return ""


def postgres_connection(url):
    if "\x00" in url or not re.match(r"^postgres(?:ql)?://", url, re.IGNORECASE):
        raise RuntimeError("请提供有效的 PostgreSQL DATABASE_URL。")
    base, _, query = url.partition("?")
    schema = None
    libpq_options = []
    prisma_options = {"connection_limit", "pool_timeout", "pgbouncer", "statement_cache_size", "socket_timeout"}
    for option in filter(None, query.split("&")):
        raw_key, _, raw_value = option.partition("=")
        key = unquote(raw_key)
        if key == "schema":
            value = unquote(raw_value)
            if not value or "\x00" in value:
                raise RuntimeError("PostgreSQL URL 中的 schema 参数无效。")
            schema = value
        elif key not in prisma_options:
            libpq_options.append(option)
    options = "&".join(libpq_options)
    return (f"{base}?{options}" if options else base), schema


def psql_connection(url):
    env = {**os.environ, "PGCLIENTENCODING": "UTF8"}
    base, _, query = url.partition("?")
    scheme, _, address = base.partition("://")
    authority, slash, path = address.partition("/")
    userinfo, at, host = authority.rpartition("@")
    user, colon, password = userinfo.partition(":")
    if at and colon:
        env["PGPASSWORD"] = unquote(password)
        base = f"{scheme}://{user}@{host}{slash}{path}"

    options = []
    for option in filter(None, query.split("&")):
        key, _, value = option.partition("=")
        if unquote(key) == "password":
            env["PGPASSWORD"] = unquote(value)
        else:
            options.append(option)
    return (base + "?" + "&".join(options) if options else base), env


def execute_postgres(url, sql):
    # Connection diagnostics can contain the original URL or password.
    psql_url, env = psql_connection(url)
    try:
        result = subprocess.run(
            ["psql", psql_url, "-X", "-v", "ON_ERROR_STOP=1", "-w"],
            input=sql.encode("utf-8"), env=env,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False,
        )
    except FileNotFoundError:
        pass
    except (OSError, ValueError):
        raise RuntimeError("无法启动 psql，请检查本机 psql 安装与连接配置。") from None
    else:
        if result.returncode:
            raise RuntimeError(f"psql 导入失败（退出码 {result.returncode}），请检查连接与目标 schema。")
        return

    for name in ("psycopg", "psycopg2"):
        try:
            driver = importlib.import_module(name)
        except ImportError:
            continue
        try:
            connection = driver.connect(url, client_encoding="UTF8")
            try:
                connection.autocommit = True  # SQL already contains BEGIN and COMMIT.
                with connection.cursor() as cursor:
                    cursor.execute(sql)
            finally:
                connection.close()
        except Exception as error:
            state = getattr(error, "sqlstate", None) or getattr(error, "pgcode", None)
            detail = f"（SQLSTATE {state}）" if isinstance(state, str) and re.fullmatch(r"[A-Z0-9]{5}", state) else ""
            raise RuntimeError(f"{name} 导入失败{detail}，请检查连接与目标 schema。") from None
        return
    raise RuntimeError(
        "本机未找到 psql、psycopg 或 psycopg2。请使用 --emit-sql，"
        "或运行 npx tsx scripts/import-curriculum-prisma.ts <workbook>。"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("workbook", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--docker", action="store_true", help="通过 Docker Compose 导入（默认）")
    mode.add_argument("--database-url", metavar="URL")
    mode.add_argument("--use-env-database-url", action="store_true")
    mode.add_argument("--emit-sql", type=Path, metavar="PATH")
    mode.add_argument("--emit-json", type=Path, metavar="PATH")
    parser.add_argument("--clean-demo", action="store_true")
    parser.add_argument("--force-wipe-submissions", action="store_true")
    parser.add_argument("--yes", action="store_true")
    args = parser.parse_args()
    if args.clean_demo and not args.yes:
        parser.error("--clean-demo 必须同时显式传入 --yes")

    try:
        data = read_curriculum(args.workbook)
        if args.emit_json is not None:
            emit(args.emit_json, json.dumps(data, ensure_ascii=False, indent=2) + "\n")
            return
        if args.emit_sql is not None:
            emit(args.emit_sql, build_sql(data, args.clean_demo, allow_wipe_submissions=args.force_wipe_submissions))
            return
        if args.database_url is not None or args.use_env_database_url:
            url = read_database_url() if args.use_env_database_url else args.database_url
            url, schema = postgres_connection(url)
            execute_postgres(url, build_sql(data, args.clean_demo, schema, args.force_wipe_submissions))
        else:
            subprocess.run(
                ["docker", "compose", "exec", "-T", "db", "psql", "-X", "-v", "ON_ERROR_STOP=1",
                 "-U", "zhaixing", "-d", "zhaixing"],
                input=build_sql(data, args.clean_demo, allow_wipe_submissions=args.force_wipe_submissions).encode("utf-8"),
                cwd=PROJECT_ROOT, check=True,
            )
    except (KeyError, ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"导入失败：{error}\n")
    print(f"已导入 {len(data['courses'])} 门课程（覆盖 {len(data['courseCodes'])} 个课程号）、{len(data['mappings'])} 条修读要求。")


if __name__ == "__main__":
    main()
