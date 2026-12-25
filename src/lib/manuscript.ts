import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export type ManuscriptKind = 'REVIEW' | 'RESOURCE';

/**
 * 带重试的事务封装（处理并发写入导致的 P2002 / P2034 冲突）
 */
export async function manuscriptTransaction<T>(
  write: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await prisma.$transaction(write, { maxWait: 5000, timeout: 10000 });
    } catch (error) {
      const retryable =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2002', 'P2034', 'P1008', 'P2028'].includes(error.code);
      if (!retryable || attempt >= 3) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, 25 * 2 ** attempt + Math.random() * 25),
      );
    }
  }
}

export function currentManuscriptYear(): number {
  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
  }).format(new Date());
  const parsed = Number(formatted);
  return Number.isInteger(parsed) && parsed >= 2026 ? parsed : new Date().getFullYear();
}

/**
 * 事务内原子分配唯一稿件编号（移植自 PR #5，彻底杜绝并发投稿撞稿号）：
 * - 课程评价：ZX-YYYY-0001
 * - 独立资料：ZX-FILE-YYYY-0001
 */
export async function allocateManuscriptCode(
  tx: Prisma.TransactionClient,
  kind: ManuscriptKind,
  year = currentManuscriptYear(),
): Promise<string> {
  const prefix = kind === 'REVIEW' ? `ZX-${year}-` : `ZX-FILE-${year}-`;

  const takeNext = (step: number) =>
    tx.manuscriptSequence.upsert({
      where: { prefix },
      create: { prefix, number: step },
      update: { number: { increment: step } },
    });

  let { number } = await takeNext(1);

  // 首次初始化序列时，校准已有历史最大编号，防止与既有数据撞号
  if (number === 1) {
    const query = {
      where: { manuscriptCode: { startsWith: prefix } },
      select: { manuscriptCode: true },
    } as const;
    const existing =
      kind === 'REVIEW'
        ? await tx.review.findMany(query)
        : await tx.courseResource.findMany(query);

    const highest = existing.reduce((max, entry) => {
      const suffix = entry.manuscriptCode?.slice(prefix.length);
      return suffix && /^\d+$/.test(suffix) && Number(suffix) < 2_147_483_000
        ? Math.max(max, Number(suffix))
        : max;
    }, 0);

    if (highest >= number) {
      ({ number } = await takeNext(highest));
    }
  }

  for (let guard = 0; guard < 20; guard += 1) {
    const candidate = `${prefix}${String(number).padStart(4, '0')}`;
    const used =
      kind === 'REVIEW'
        ? await tx.review.count({ where: { manuscriptCode: candidate } })
        : await tx.courseResource.count({ where: { manuscriptCode: candidate } });
    if (used === 0) return candidate;
    ({ number } = await takeNext(1));
  }

  return `${prefix}${Date.now().toString().slice(-6)}`;
}

export async function generateReviewManuscriptCode(
  year = currentManuscriptYear(),
): Promise<string> {
  return manuscriptTransaction((tx) => allocateManuscriptCode(tx, 'REVIEW', year));
}

export async function generateResourceManuscriptCode(
  year = currentManuscriptYear(),
): Promise<string> {
  return manuscriptTransaction((tx) => allocateManuscriptCode(tx, 'RESOURCE', year));
}
