"""把生仪课程总览导入本项目本地 Compose 中的 PostgreSQL。需要 openpyxl。"""
import argparse
import csv
import io
import re
import subprocess
from pathlib import Path

from openpyxl import load_workbook


def sheet_records(sheet, columns):
    rows = sheet.iter_rows(min_row=5, values_only=True)
    header = next(rows)
    indexes = [header.index(column) for column in columns]
    for row in rows:
        if any(value is not None for value in row):
            yield [row[index] for index in indexes]


def copy_rows(table, rows):
    output = io.StringIO()
    output.write(f"COPY {table} FROM STDIN WITH (FORMAT CSV);\n")
    writer = csv.writer(output, lineterminator="\n", quoting=csv.QUOTE_ALL)
    writer.writerows(rows)
    output.write("\\.\n")
    return output.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    args = parser.parse_args()
    workbook = load_workbook(args.workbook, read_only=True, data_only=True)
    try:
        courses = list(sheet_records(workbook["代码与培养方案"], [
            "课程代码", "教务课程名称", "教务学分", "开课部门",
        ]))
        course_codes = {row[0] for row in courses}
        if not courses or len(course_codes) != len(courses):
            raise ValueError("课程代码清单为空或有重复")
        mappings = []
        for pos, (code, plan, module, category, credits, term) in enumerate(
            sheet_records(workbook["各届修读要求"], [
                "课程代码", "培养方案", "课程模块", "课程类别", "方案学分", "建议修读学期",
            ]), start=1,
        ):
            match = re.fullmatch(r"(\d{4})级(.*)", plan)
            if code not in course_codes or not match or not module:
                raise ValueError(f"无法匹配培养方案第 {pos + 5} 行")
            year, track = match.groups()
            mappings.append((code, year, "" if track == "普通班" else track,
                             plan, module, category, credits, term, pos))
        if not mappings:
            raise ValueError("培养方案映射为空")
    finally:
        workbook.close()

    sql = """
BEGIN;
CREATE TEMP TABLE courses_in (code text PRIMARY KEY, name text, credits numeric, department text);
CREATE TEMP TABLE map_in (code text REFERENCES courses_in, yr int, track text, title text,
                          module text, category text, credits text, term text, pos int,
                          PRIMARY KEY (yr, track, module, code, category));
"""
    sql += copy_rows("courses_in", courses)
    sql += copy_rows("map_in", mappings)
    sql += """
INSERT INTO "College" (id,code,name,"shortName","isPrimary")
VALUES (gen_random_uuid()::text,'CBEIS','生物医学工程与仪器科学学院','生仪学院',true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO "Course" (id,code,name,credits,"departmentName","updatedAt")
SELECT gen_random_uuid()::text, code, name, credits, department, now() FROM courses_in
ON CONFLICT (code) DO UPDATE SET name=excluded.name, credits=excluded.credits,
  "departmentName"=excluded."departmentName", "updatedAt"=now();

INSERT INTO "CurriculumPlan" (id,"collegeId","entryYear",track,title,"updatedAt")
SELECT gen_random_uuid()::text,c.id,p.yr,p.track,'生物医学工程 ' || p.title || ' 培养方案',now()
FROM (SELECT DISTINCT yr,track,title FROM map_in) p JOIN "College" c ON c.code='CBEIS'
ON CONFLICT ("collegeId","entryYear",track) DO UPDATE SET title=excluded.title,"updatedAt"=now();

CREATE TEMP VIEW mapped_plans AS
SELECT m.*,p.id AS plan_id FROM map_in m
JOIN "College" c ON c.code='CBEIS'
JOIN "CurriculumPlan" p ON p."collegeId"=c.id AND p."entryYear"=m.yr AND p.track=m.track;

INSERT INTO "CurriculumModule" (id,"planId",name,"sortOrder")
SELECT gen_random_uuid()::text,plan_id,module,min(pos) FROM mapped_plans GROUP BY plan_id,module
ON CONFLICT ("planId",name) DO UPDATE SET "sortOrder"=excluded."sortOrder";

INSERT INTO "CurriculumCourse" (id,"moduleId","courseId",category,"planCredits","recommendedTerm","sortOrder","isRequired")
SELECT gen_random_uuid()::text,cm.id,c.id,m.category,m.credits,NULLIF(m.term,''),m.pos,
       CASE WHEN m.category LIKE '%必修%' THEN true WHEN m.category LIKE '%选修%' THEN false END
FROM mapped_plans m JOIN "CurriculumModule" cm ON cm."planId"=m.plan_id AND cm.name=m.module
JOIN "Course" c ON c.code=m.code
ON CONFLICT ("moduleId","courseId",category) DO UPDATE SET "planCredits"=excluded."planCredits",
  "recommendedTerm"=excluded."recommendedTerm","sortOrder"=excluded."sortOrder","isRequired"=excluded."isRequired";
COMMIT;
"""
    subprocess.run(
        ["docker", "compose", "exec", "-T", "db", "psql", "-X", "-v", "ON_ERROR_STOP=1",
         "-U", "zhaixing", "-d", "zhaixing"],
        input=sql.encode("utf-8"), cwd=Path(__file__).resolve().parents[1], check=True,
    )
    print(f"已导入 {len(courses)} 个课程号、{len(mappings)} 条修读要求。")


if __name__ == "__main__":
    main()
