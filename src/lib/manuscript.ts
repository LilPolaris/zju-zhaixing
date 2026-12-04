import { prisma } from '@/lib/prisma';

/**
 * 生成唯一稿件编号：
 * - 课程评价：ZX-2026-0001
 * - 独立资料：ZX-FILE-2026-0001
 */
export async function generateReviewManuscriptCode(year = 2026): Promise<string> {
  const prefix = `ZX-${year}-`;
  const count = await prisma.review.count({
    where: { manuscriptCode: { startsWith: prefix } },
  });

  for (let offset = 1; offset <= 50; offset += 1) {
    const candidate = `${prefix}${String(count + offset).padStart(4, '0')}`;
    const exists = await prisma.review.findUnique({
      where: { manuscriptCode: candidate },
      select: { id: true },
    });
    if (!exists) {
      return candidate;
    }
  }
  return `${prefix}${Date.now().toString().slice(-6)}`;
}

export async function generateResourceManuscriptCode(year = 2026): Promise<string> {
  const prefix = `ZX-FILE-${year}-`;
  const count = await prisma.courseResource.count({
    where: { manuscriptCode: { startsWith: prefix } },
  });

  for (let offset = 1; offset <= 50; offset += 1) {
    const candidate = `${prefix}${String(count + offset).padStart(4, '0')}`;
    const exists = await prisma.courseResource.findUnique({
      where: { manuscriptCode: candidate },
      select: { id: true },
    });
    if (!exists) {
      return candidate;
    }
  }
  return `${prefix}${Date.now().toString().slice(-6)}`;
}
