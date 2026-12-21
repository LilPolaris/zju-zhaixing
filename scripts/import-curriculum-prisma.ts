import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

type College = { code: 'CBEIS'; name: string; shortName: string; isPrimary: boolean };
type Course = { code: string; name: string; credits: number; departmentName: string };
type CourseCodeRecord = {
  code: string;
  primaryCourseCode: string;
  codeSystem: 'NEW' | 'OLD';
  credits: number;
  isPrimary: boolean;
  sortOrder: number;
};
type TeacherRecord = { name: string; departmentName: string };
type CourseTeacherRecord = {
  courseCode: string;
  teacherName: string;
  departmentName: string;
  recentTerm: string | null;
};
type PlanKey = { entryYear: number; track: string };
type Plan = PlanKey & { title: string };
type Module = PlanKey & { moduleName: string; sortOrder: number };
type Mapping = Module & {
  courseCode: string;
  planCourseCode: string;
  category: string;
  planCredits: string | null;
  recommendedTerm: string | null;
  isRequired: boolean | null;
};
type Curriculum = {
  college: College;
  courses: Course[];
  courseCodes: CourseCodeRecord[];
  teachers: TeacherRecord[];
  courseTeachers: CourseTeacherRecord[];
  plans: Plan[];
  modules: Module[];
  mappings: Mapping[];
};

const DEMO_USER_IDS = ['3230100001', '3220100008', '3230100002'];
const BATCH_SIZE = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && !value.includes('\0');
}

function isNonemptyText(value: unknown): value is string {
  return isText(value) && value.trim().length > 0;
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

function isCollege(value: unknown): value is College {
  return isRecord(value) && value.code === 'CBEIS' && isNonemptyText(value.name)
    && isNonemptyText(value.shortName) && typeof value.isPrimary === 'boolean';
}

function isCourse(value: unknown): value is Course {
  return isRecord(value) && isNonemptyText(value.code) && isNonemptyText(value.name)
    && isText(value.departmentName) && typeof value.credits === 'number' && Number.isFinite(value.credits);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2_147_483_647;
}

function isCourseCodeRecord(value: unknown): value is CourseCodeRecord {
  return isRecord(value)
    && isNonemptyText(value.code)
    && isNonemptyText(value.primaryCourseCode)
    && (value.codeSystem === 'NEW' || value.codeSystem === 'OLD')
    && typeof value.credits === 'number'
    && Number.isFinite(value.credits)
    && typeof value.isPrimary === 'boolean'
    && isNonNegativeInt(value.sortOrder);
}

function isPlan(value: unknown): value is Plan {
  return isRecord(value) && isPositiveInt(value.entryYear) && isText(value.track)
    && isNonemptyText(value.title);
}

function isMapping(value: unknown): value is Mapping {
  return isRecord(value) && isPositiveInt(value.entryYear) && isText(value.track)
    && isNonemptyText(value.moduleName) && isNonemptyText(value.courseCode)
    && isNonemptyText(value.planCourseCode) && isText(value.category)
    && (value.planCredits === null || isText(value.planCredits))
    && (value.recommendedTerm === null || isText(value.recommendedTerm))
    && (value.isRequired === null || typeof value.isRequired === 'boolean')
    && isPositiveInt(value.sortOrder);
}

function isTeacherRecord(value: unknown): value is TeacherRecord {
  return isRecord(value) && isNonemptyText(value.name) && isText(value.departmentName);
}

function isCourseTeacherRecord(value: unknown): value is CourseTeacherRecord {
  return isRecord(value)
    && isNonemptyText(value.courseCode)
    && isNonemptyText(value.teacherName)
    && isText(value.departmentName)
    && (value.recentTerm === null || isText(value.recentTerm));
}

function readOptionalRows<T>(value: unknown, field: string, validate: (row: unknown) => row is T): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new Error(field + ' 必须是数组。');
  }
  return value.map((row: unknown, index) => {
    if (!validate(row)) throw new Error(field + ' 第 ' + (index + 1) + ' 条数据无效。');
    return row;
  });
}

function readRows<T>(value: unknown, field: string, validate: (row: unknown) => row is T): T[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(field + ' 必须是非空数组。');
  }
  return value.map((row: unknown, index) => {
    if (!validate(row)) throw new Error(field + ' 第 ' + (index + 1) + ' 条数据无效。');
    return row;
  });
}

function planKey({ entryYear, track }: PlanKey): string {
  return JSON.stringify([entryYear, track]);
}

function moduleKey({ entryYear, track, moduleName }: Module): string {
  return JSON.stringify([entryYear, track, moduleName]);
}

function validateCurriculum(value: unknown): Curriculum {
  if (!isRecord(value) || !isCollege(value.college)) {
    throw new Error('JSON 缺少有效的 CBEIS 学院信息。');
  }
  const { code, name, shortName, isPrimary } = value.college;
  const college: College = { code, name, shortName, isPrimary };
  const courses = readRows(value.courses, 'courses', isCourse);
  const courseCodes = readRows(value.courseCodes, 'courseCodes', isCourseCodeRecord);
  const teachers = readOptionalRows(value.teachers, 'teachers', isTeacherRecord);
  const courseTeachers = readOptionalRows(value.courseTeachers, 'courseTeachers', isCourseTeacherRecord);
  const plans = readRows(value.plans, 'plans', isPlan);
  const mappings = readRows(value.mappings, 'mappings', isMapping);
  const primaryCourseCodeSet = new Set(courses.map((course) => course.code));
  const allCodeSet = new Set(courseCodes.map((item) => item.code));
  const planKeys = new Set(plans.map(planKey));
  if (
    primaryCourseCodeSet.size !== courses.length
    || allCodeSet.size !== courseCodes.length
    || planKeys.size !== plans.length
  ) {
    throw new Error('JSON 中的课程代码或方案键有重复。');
  }
  for (const [index, codeRow] of courseCodes.entries()) {
    if (!primaryCourseCodeSet.has(codeRow.primaryCourseCode)) {
      throw new Error('courseCodes 第 ' + (index + 1) + ' 条引用的主课程不存在。');
    }
  }

  const modules = new Map<string, Module>();
  const mappingKeys = new Set<string>();
  for (const [index, mapping] of mappings.entries()) {
    const { entryYear, track, moduleName, sortOrder, courseCode, planCourseCode, category } = mapping;
    const key = moduleKey(mapping);
    const mappingKey = JSON.stringify([entryYear, track, moduleName, courseCode, category]);
    if (
      !primaryCourseCodeSet.has(courseCode)
      || !allCodeSet.has(planCourseCode)
      || !planKeys.has(planKey(mapping))
      || mappingKeys.has(mappingKey)
    ) {
      throw new Error('mappings 第 ' + (index + 1) + ' 条引用不存在或与其他修读要求重复。');
    }
    mappingKeys.add(mappingKey);
    const existingModule = modules.get(key);
    if (!existingModule || sortOrder < existingModule.sortOrder) {
      modules.set(key, { entryYear, track, moduleName, sortOrder });
    }
  }
  return {
    college,
    courses,
    courseCodes,
    teachers,
    courseTeachers,
    plans,
    mappings,
    modules: [...modules.values()],
  };
}

function readWorkbook(path: string, python?: string): string {
  const script = resolve(__dirname, 'import-curriculum.py');
  let failure = '找不到指定的 Python 命令。';
  for (const command of python === undefined ? ['python', 'python3'] : [python]) {
    try {
      return execFileSync(command, [script, path, '--emit-json', '-'], {
        encoding: 'utf8',
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
        maxBuffer: 32 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      if (isRecord(error) && error.code === 'ENOENT') continue;
      const stderr = isRecord(error) && typeof error.stderr === 'string' ? error.stderr.trim() : '';
      failure = stderr || 'Python 未能解析工作簿。';
    }
  }
  throw new Error(failure);
}

function readCurriculum(path: string, python?: string): Curriculum {
  const extension = extname(path).toLowerCase();
  if (extension !== '.json' && extension !== '.xlsx') {
    throw new Error('输入文件必须是 .xlsx 或 .json。');
  }
  const source = extension === '.json' ? readFileSync(path, 'utf8') : readWorkbook(path, python);
  const parsed: unknown = JSON.parse(source.replace(/^\uFEFF/, ''));
  return validateCurriculum(parsed);
}

function summarize(data: Curriculum): void {
  const mergedCount = data.courseCodes.length - data.courses.length;
  console.log(
    '课程 %d 门（覆盖 %d 个教务代码，已归并 %d 个历史/同课代码），教师 %d 人（%d 条授课关联），方案 %d 个，模块 %d 个，修读要求 %d 条。',
    data.courses.length,
    data.courseCodes.length,
    mergedCount,
    data.teachers.length,
    data.courseTeachers.length,
    data.plans.length,
    data.modules.length,
    data.mappings.length,
  );
  const perPlan = new Map<string, number>();
  for (const mapping of data.mappings) {
    const key = planKey(mapping);
    perPlan.set(key, (perPlan.get(key) ?? 0) + 1);
  }
  const plans = [...data.plans].sort((a, b) => a.entryYear - b.entryYear || a.track.localeCompare(b.track));
  for (const plan of plans) {
    console.log('  %d 级 %s · %d 条修读要求', plan.entryYear, plan.track || '普通班', perPlan.get(planKey(plan)) ?? 0);
  }
}

async function clearDemo(
  tx: Prisma.TransactionClient,
  allowWipeSubmissions: boolean,
): Promise<void> {
  const [reviewCount, resourceCount, reportCount, auditCount] = await Promise.all([
    tx.review.count(),
    tx.courseResource.count(),
    tx.contentReport.count(),
    tx.auditLog.count(),
  ]);
  const hasUserContent = reviewCount + resourceCount + reportCount + auditCount > 0;
  if (hasUserContent && !allowWipeSubmissions) {
    throw new Error(
      `拒绝执行 --clean-demo：目标库已包含评价(${reviewCount})/资料(${resourceCount})/举报(${reportCount})/审计日志(${auditCount})。` +
        '为防止误删真实稿件，默认禁止清库；仅确认是演示库且确需整表清空时，再额外传入 --force-wipe-submissions。',
    );
  }

  await tx.contentReport.deleteMany();
  await tx.reviewVote.deleteMany();
  await tx.auditLog.deleteMany();
  await tx.review.deleteMany();
  await tx.courseResource.deleteMany();
  await tx.courseRelation.deleteMany();
  await tx.courseTeacher.deleteMany();
  await tx.teacher.deleteMany();
  await tx.curriculumCourse.deleteMany();
  await tx.curriculumModule.deleteMany();
  await tx.curriculumPlan.deleteMany();
  await tx.courseCode.deleteMany();
  await tx.course.deleteMany();
  await tx.article.deleteMany();
  await tx.manuscriptSequence.deleteMany();
  await tx.user.deleteMany({ where: { zjuId: { in: DEMO_USER_IDS } } });
}

function* batches<T>(rows: T[]): Generator<T[]> {
  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    yield rows.slice(start, start + BATCH_SIZE);
  }
}

function getId(ids: Map<string, string>, key: string): string {
  const id = ids.get(key);
  if (id === undefined) throw new Error('导入记录缺少数据库 ID。');
  return id;
}

async function upsertCurriculum(tx: Prisma.TransactionClient, data: Curriculum): Promise<void> {
  const { code, ...college } = data.college;
  const { id: collegeId } = await tx.college.upsert({
    where: { code },
    create: data.college,
    update: college,
    select: { id: true },
  });
  const departments = await tx.college.findMany({
    orderBy: { code: 'asc' },
    select: { id: true, name: true, shortName: true },
  });
  const byName = new Map(departments.map(({ name, id }) => [name, id]));
  const byShortName = new Map<string, string>();
  for (const { shortName, id } of departments) {
    if (!byShortName.has(shortName)) byShortName.set(shortName, id);
  }

  // Both providers support multi-row ON CONFLICT. This keeps remote round trips
  // proportional to the number of batches and preserves existing record IDs.
  const courseIds = new Map<string, string>();
  for (const batch of batches(data.courses)) {
    const rows = batch.map(({ code, name, credits, departmentName }) => {
      const departmentId = byName.get(departmentName) ?? byShortName.get(departmentName) ?? null;
      return Prisma.sql`(${randomUUID()}, ${code}, ${name}, ${credits}, ${departmentName}, ${departmentId}, CURRENT_TIMESTAMP)`;
    });
    const saved = await tx.$queryRaw<{ code: string; id: string }[]>`
      INSERT INTO "Course" (id, code, name, credits, "departmentName", "departmentId", "updatedAt")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT (code) DO UPDATE SET name=excluded.name, credits=excluded.credits,
        "departmentName"=excluded."departmentName", "departmentId"=excluded."departmentId",
        "updatedAt"=excluded."updatedAt"
      RETURNING id, code
    `;
    for (const { code, id } of saved) courseIds.set(code, id);
  }

  // 若数据库此前按单代码存有旧 Course 行，先将其下属评价/资料/教师/关系无损合并到主 Course，再删除冗余旧行。
  const legacyToPrimary = new Map<string, string>();
  for (const codeRow of data.courseCodes) {
    if (codeRow.code !== codeRow.primaryCourseCode) {
      legacyToPrimary.set(codeRow.code, codeRow.primaryCourseCode);
    }
  }
  if (legacyToPrimary.size > 0) {
    const legacyCourses = await tx.course.findMany({
      where: { code: { in: [...legacyToPrimary.keys()] } },
      select: { id: true, code: true },
    });
    const oldIdToTargetId = new Map<string, string>();
    for (const oldCourse of legacyCourses) {
      const primaryCode = legacyToPrimary.get(oldCourse.code);
      if (!primaryCode) continue;
      const targetId = getId(courseIds, primaryCode);
      if (targetId !== oldCourse.id) {
        oldIdToTargetId.set(oldCourse.id, targetId);
      }
    }

    if (oldIdToTargetId.size > 0) {
      const legacyIds = [...oldIdToTargetId.keys()];
      const remap = (id: string) => oldIdToTargetId.get(id) ?? id;

      for (const oldCourse of legacyCourses) {
        const targetId = oldIdToTargetId.get(oldCourse.id);
        if (!targetId) continue;

        await tx.review.updateMany({
          where: { courseId: oldCourse.id, courseCodeSnapshot: null },
          data: { courseCodeSnapshot: oldCourse.code },
        });
        await tx.review.updateMany({
          where: { courseId: oldCourse.id },
          data: { courseId: targetId },
        });

        await tx.courseResource.updateMany({
          where: { courseId: oldCourse.id, courseCodeSnapshot: null },
          data: { courseCodeSnapshot: oldCourse.code },
        });
        await tx.courseResource.updateMany({
          where: { courseId: oldCourse.id },
          data: { courseId: targetId },
        });

        const oldTeachers = await tx.courseTeacher.findMany({
          where: { courseId: oldCourse.id },
          select: { teacherId: true, recentTerm: true },
        });
        for (const t of oldTeachers) {
          await tx.courseTeacher.upsert({
            where: { courseId_teacherId: { courseId: targetId, teacherId: t.teacherId } },
            create: { courseId: targetId, teacherId: t.teacherId, recentTerm: t.recentTerm },
            update: {},
          });
        }
        await tx.courseTeacher.deleteMany({ where: { courseId: oldCourse.id } });
      }

      const oldRelations = await tx.courseRelation.findMany({
        where: { OR: [{ courseId: { in: legacyIds } }, { relatedCourseId: { in: legacyIds } }] },
        select: { id: true, courseId: true, relatedCourseId: true, relationType: true, note: true },
      });
      for (const rel of oldRelations) {
        const nextCourseId = remap(rel.courseId);
        const nextRelatedId = remap(rel.relatedCourseId);
        if (nextCourseId !== nextRelatedId) {
          await tx.courseRelation.upsert({
            where: {
              courseId_relatedCourseId_relationType: {
                courseId: nextCourseId,
                relatedCourseId: nextRelatedId,
                relationType: rel.relationType,
              },
            },
            create: {
              courseId: nextCourseId,
              relatedCourseId: nextRelatedId,
              relationType: rel.relationType,
              note: rel.note,
            },
            update: {},
          });
        }
      }
      if (oldRelations.length > 0) {
        await tx.courseRelation.deleteMany({
          where: { id: { in: oldRelations.map((r) => r.id) } },
        });
      }

      await tx.curriculumCourse.deleteMany({ where: { courseId: { in: legacyIds } } });
      await tx.course.deleteMany({ where: { id: { in: legacyIds } } });
    }
  }

  for (const batch of batches(data.courseCodes)) {
    const rows = batch.map((codeRow) =>
      Prisma.sql`(${randomUUID()}, ${getId(courseIds, codeRow.primaryCourseCode)}, ${codeRow.code},
        ${codeRow.codeSystem}, ${codeRow.credits}, ${codeRow.isPrimary}, ${codeRow.sortOrder}, CURRENT_TIMESTAMP)`,
    );
    await tx.$executeRaw`
      INSERT INTO "CourseCode" (id, "courseId", code, "codeSystem", credits, "isPrimary", "sortOrder", "updatedAt")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT (code) DO UPDATE SET
        "courseId"=excluded."courseId",
        "codeSystem"=excluded."codeSystem",
        credits=excluded.credits,
        "isPrimary"=excluded."isPrimary",
        "sortOrder"=excluded."sortOrder",
        "updatedAt"=excluded."updatedAt"
    `;
  }

  const planIds = new Map<string, string>();
  for (const batch of batches(data.plans)) {
    const rows = batch.map(({ entryYear, track, title }) =>
      Prisma.sql`(${randomUUID()}, ${collegeId}, ${entryYear}, ${track}, ${title}, CURRENT_TIMESTAMP)`);
    const saved = await tx.$queryRaw<(PlanKey & { id: string })[]>`
      INSERT INTO "CurriculumPlan" (id, "collegeId", "entryYear", track, title, "updatedAt")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT ("collegeId", "entryYear", track) DO UPDATE SET
        title=excluded.title, "updatedAt"=excluded."updatedAt"
      RETURNING id, "entryYear", track
    `;
    for (const plan of saved) planIds.set(planKey(plan), plan.id);
  }

  const moduleIdsByPlan = new Map<string, Map<string, string>>();
  for (const batch of batches(data.modules)) {
    const rows = batch.map((module) =>
      Prisma.sql`(${randomUUID()}, ${getId(planIds, planKey(module))}, ${module.moduleName}, ${module.sortOrder})`);
    const saved = await tx.$queryRaw<{ id: string; planId: string; name: string }[]>`
      INSERT INTO "CurriculumModule" (id, "planId", name, "sortOrder")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT ("planId", name) DO UPDATE SET "sortOrder"=excluded."sortOrder"
      RETURNING id, "planId", name
    `;
    for (const { id, planId, name } of saved) {
      const modules = moduleIdsByPlan.get(planId) ?? new Map<string, string>();
      modules.set(name, id);
      moduleIdsByPlan.set(planId, modules);
    }
  }

  for (const batch of batches(data.mappings)) {
    const rows = batch.map((mapping) => {
      const {
        moduleName,
        courseCode,
        planCourseCode,
        category,
        planCredits,
        recommendedTerm,
        sortOrder,
        isRequired,
      } = mapping;
      const planId = getId(planIds, planKey(mapping));
      const moduleId = moduleIdsByPlan.get(planId)?.get(moduleName);
      if (moduleId === undefined) throw new Error('修读要求缺少所属模块的数据库 ID。');
      return Prisma.sql`(${randomUUID()}, ${moduleId}, ${getId(courseIds, courseCode)}, ${planCourseCode},
        ${category}, ${planCredits}, ${recommendedTerm}, ${sortOrder}, ${isRequired})`;
    });
    await tx.$executeRaw`
      INSERT INTO "CurriculumCourse" (id, "moduleId", "courseId", "courseCode", category, "planCredits",
                                    "recommendedTerm", "sortOrder", "isRequired")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT ("moduleId", "courseId", category) DO UPDATE SET
        "courseCode"=excluded."courseCode",
        "planCredits"=excluded."planCredits",
        "recommendedTerm"=excluded."recommendedTerm",
        "sortOrder"=excluded."sortOrder",
        "isRequired"=excluded."isRequired"
    `;
  }

  if (data.teachers.length > 0 && data.courseTeachers.length > 0) {
    const teacherKey = (name: string, dept: string) => JSON.stringify([name, dept]);
    const teacherIds = new Map<string, string>();
    for (const batch of batches(data.teachers)) {
      const rows = batch.map(({ name, departmentName }) =>
        Prisma.sql`(${randomUUID()}, ${name}, ${departmentName}, CURRENT_TIMESTAMP)`,
      );
      const saved = await tx.$queryRaw<{ id: string; name: string; departmentName: string | null }[]>`
        INSERT INTO "Teacher" (id, name, "departmentName", "createdAt")
        VALUES ${Prisma.join(rows)}
        ON CONFLICT (name, "departmentName") DO UPDATE SET name=excluded.name
        RETURNING id, name, "departmentName"
      `;
      for (const row of saved) {
        teacherIds.set(teacherKey(row.name, row.departmentName ?? ''), row.id);
      }
    }

    for (const batch of batches(data.courseTeachers)) {
      const rows = batch
        .map((ct) => {
          const courseId = courseIds.get(ct.courseCode);
          const teacherId = teacherIds.get(teacherKey(ct.teacherName, ct.departmentName));
          if (!courseId || !teacherId) return null;
          return Prisma.sql`(${randomUUID()}, ${courseId}, ${teacherId}, ${ct.recentTerm})`;
        })
        .filter((row): row is Prisma.Sql => row !== null);
      if (rows.length === 0) continue;
      await tx.$executeRaw`
        INSERT INTO "CourseTeacher" (id, "courseId", "teacherId", "recentTerm")
        VALUES ${Prisma.join(rows)}
        ON CONFLICT ("courseId", "teacherId") DO UPDATE SET
          "recentTerm" = CASE
            WHEN excluded."recentTerm" IS NOT NULL AND ("CourseTeacher"."recentTerm" IS NULL OR excluded."recentTerm" > "CourseTeacher"."recentTerm")
            THEN excluded."recentTerm"
            ELSE "CourseTeacher"."recentTerm"
          END
      `;
    }
  }
}

async function writeCurriculum(
  data: Curriculum,
  cleanDemo: boolean,
  allowWipeSubmissions: boolean,
): Promise<void> {
  const client = new PrismaClient();
  try {
    const url = process.env.DATABASE_URL ?? '';
    const schema = /^postgres(?:ql)?:\/\//i.test(url)
      ? new URL(url).searchParams.get('schema') ?? 'public'
      : undefined;
    await client.$transaction(async (tx) => {
      if (schema !== undefined) {
        await tx.$queryRaw`SELECT set_config('search_path', quote_ident(${schema}), true)`;
      }
      if (cleanDemo) await clearDemo(tx, allowWipeSubmissions);
      await upsertCurriculum(tx, data);
    }, { maxWait: 15_000, timeout: 120_000 });
  } finally {
    await client.$disconnect();
  }
}

const USAGE = '用法  npx tsx scripts/import-curriculum-prisma.ts <workbook.xlsx|workbook.json> '
  + '[--dry-run] [--clean-demo --yes [--force-wipe-submissions]] [--python <cmd>]';

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      'dry-run': { type: 'boolean' },
      'clean-demo': { type: 'boolean' },
      'force-wipe-submissions': { type: 'boolean' },
      yes: { type: 'boolean' },
      python: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(USAGE);
    return;
  }
  if (values['clean-demo'] && !values.yes) throw new Error('--clean-demo 必须同时显式传入 --yes。');
  if (positionals.length !== 1) throw new Error(USAGE);

  const data = readCurriculum(resolve(positionals[0]), values.python);
  if (values['dry-run']) {
    summarize(data);
    return;
  }
  try {
    await writeCurriculum(
      data,
      values['clean-demo'] === true,
      values['force-wipe-submissions'] === true,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('拒绝执行 --clean-demo')) {
      throw error;
    }
    const code = isRecord(error) ? error.code ?? error.errorCode : undefined;
    const detail = typeof code === 'string' && /^P\d{4}$/.test(code) ? '（' + code + '）' : '';
    throw new Error('数据库导入失败' + detail + '。请检查 DATABASE_URL、Prisma Client 的 provider 和目标 schema。');
  }
  summarize(data);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : '导入失败。');
  process.exitCode = 1;
});
