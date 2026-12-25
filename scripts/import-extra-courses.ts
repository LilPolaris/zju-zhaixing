import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

type ExtraCourseCode = {
  code: string;
  codeSystem: 'NEW' | 'OLD';
  credits: number;
  isPrimary: boolean;
  sortOrder: number;
};

type ExtraCourse = {
  code: string;
  name: string;
  englishName?: string | null;
  credits: number;
  departmentName: string;
  campuses?: string[];
  description?: string | null;
  codes: ExtraCourseCode[];
};

const USAGE = '用法: npx tsx scripts/import-extra-courses.ts <extra-courses.json> [--dry-run]';

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || positionals.length !== 1) {
    console.log(USAGE);
    process.exit(values.help ? 0 : 1);
  }

  const inputPath = resolve(positionals[0]);
  const dryRun = values['dry-run'];
  const courses: ExtraCourse[] = JSON.parse(readFileSync(inputPath, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(courses) || courses.length === 0) {
    throw new Error('输入 JSON 须为非空课程数组。');
  }

  const prisma = new PrismaClient();
  try {
    let createdCourses = 0;
    let existingCourses = 0;
    let createdCodes = 0;
    let existingCodes = 0;

    for (const item of courses) {
      const primaryCode = item.code.trim().toUpperCase();
      const allCodes = item.codes.map((c) => c.code.trim().toUpperCase());

      // Check if course already exists by primary code or any alias code
      let course = await prisma.course.findUnique({ where: { code: primaryCode } });
      if (!course) {
        const aliasHit = await prisma.courseCode.findFirst({
          where: { code: { in: allCodes } },
          include: { course: true },
        });
        course = aliasHit?.course ?? null;
      }

      if (course) {
        existingCourses += 1;
      } else {
        createdCourses += 1;
        if (!dryRun) {
          course = await prisma.course.create({
            data: {
              code: primaryCode,
              name: item.name.trim(),
              englishName: item.englishName ?? null,
              departmentName: item.departmentName.trim(),
              credits: item.credits,
              campusesJson: JSON.stringify(item.campuses ?? []),
              description: item.description ?? null,
            },
          });
        }
      }

      for (const cc of item.codes) {
        const codeStr = cc.code.trim().toUpperCase();
        const exists = await prisma.courseCode.findUnique({ where: { code: codeStr } });
        if (exists) {
          existingCodes += 1;
        } else {
          createdCodes += 1;
          if (!dryRun && course) {
            await prisma.courseCode.create({
              data: {
                courseId: course.id,
                code: codeStr,
                codeSystem: cc.codeSystem,
                credits: cc.credits,
                isPrimary: cc.isPrimary && course.code === codeStr,
                sortOrder: cc.sortOrder,
              },
            });
          }
        }
      }
    }

    console.log(JSON.stringify({
      dryRun,
      inputCount: courses.length,
      createdCourses,
      existingCourses,
      createdCodes,
      existingCodes,
    }, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
