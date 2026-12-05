import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export type ManuscriptKind = 'REVIEW' | 'RESOURCE';

export async function manuscriptTransaction<T>(write: (tx: Prisma.TransactionClient) => Promise<T>) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await prisma.$transaction(write, { maxWait: 5000, timeout: 10000 });
    } catch (error) {
      const retryable = error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2002', 'P2034', 'P1008', 'P2028'].includes(error.code);
      if (!retryable || attempt >= 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt + Math.random() * 25));
    }
  }
}

export async function allocateManuscriptCodes(tx: Prisma.TransactionClient, kind: ManuscriptKind, size: number) {
  const year = new Date().toLocaleString('en-US', { year: 'numeric', timeZone: 'Asia/Shanghai' });
  const prefix = kind === 'REVIEW' ? `ZX-${year}-` : `ZX-FILE-${year}-`;
  const takeNumbers = (step: number) => tx.manuscriptSequence.upsert({
    where: { prefix },
    create: { prefix, number: step },
    update: { number: { increment: step } },
  });
  let { number } = await takeNumbers(size);
  if (number === size) {
    const query = { where: { manuscriptCode: { startsWith: prefix } }, select: { manuscriptCode: true } } as const;
    const existing = await (kind === 'REVIEW' ? tx.review.findMany(query) : tx.courseResource.findMany(query));
    const highest = existing.reduce((max, entry) => {
      const suffix = entry.manuscriptCode?.slice(prefix.length);
      return suffix && /^\d+$/.test(suffix) && Number(suffix) < 2_147_483_647 - size
        ? Math.max(max, Number(suffix)) : max;
    }, 0);
    if (highest) ({ number } = await takeNumbers(highest));
  }

  const buildCodes = () => Array.from({ length: size }, (_, index) =>
    prefix + String(number - size + index + 1).padStart(4, '0'));
  let codes = buildCodes();
  for (;;) {
    const where = { manuscriptCode: { in: codes } };
    const used = kind === 'REVIEW' ? await tx.review.count({ where }) : await tx.courseResource.count({ where });
    if (!used) return codes;
    ({ number } = await takeNumbers(size));
    codes = buildCodes();
  }
}
