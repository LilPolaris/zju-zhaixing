import 'dotenv/config';
import { PrismaClient, type Prisma } from '@prisma/client';
import { historicalArticle, historicalReview } from '../src/lib/publication';
import { normalizeTerm } from '../src/lib/terms';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');

async function reconcile(tx: Prisma.TransactionClient) {
  const [linked, surveys, articles] = await Promise.all([
    tx.review.findMany({
      where: { authorUserId: { not: null }, supplementTo: null },
      select: {
        id: true, manuscriptCode: true, authorUserId: true, courseId: true, term: true, ratingTerm: true,
        ratingExcluded: true, status: true, createdAt: true, course: { select: { code: true } },
      },
      orderBy: [{ createdAt: 'asc' }, { manuscriptCode: 'asc' }],
    }),
    tx.review.findMany({ where: historicalReview, orderBy: { manuscriptCode: 'asc' } }),
    tx.article.findMany({ where: historicalArticle, orderBy: { manuscriptCode: 'asc' } }),
  ]);
  const demote = (row: typeof surveys[number] | typeof articles[number]) =>
    row.status === 'PUBLISHED' && (!row.websiteAuthorization?.trim() ||
      ((row.submissionMode === 'DOCUMENT_FILE' || row.documentFileUrl || row.documentFileName) && !row.watermarkChecked));
  const stagedReviewIds = new Set(surveys.filter(demote).map((item) => item.id));
  type Review = typeof linked[number];
  const groups = new Map<string, { term: string; rows: Review[] }>();
  const invalidTerms: string[] = [];

  for (const row of linked) {
    const term = normalizeTerm(row.term);
    if (!term) {
      if (!row.ratingExcluded) {
        invalidTerms.push(row.manuscriptCode);
        if (apply) await tx.review.update({ where: { id: row.id }, data: { ratingExcluded: true, ratingTerm: null } });
      }
      continue;
    }
    const key = JSON.stringify([row.authorUserId, row.courseId, term]);
    const group = groups.get(key) ?? { term, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  }

  const ratingConflicts = [];
  let ratingUpdates = 0;
  for (const { term, rows } of groups.values()) {
    const eligible = rows.filter((item) => !item.ratingExcluded);
    const winner = eligible.find((item) => item.ratingTerm === term) ??
      eligible.find((item) => item.status === 'PUBLISHED' && !stagedReviewIds.has(item.id)) ?? eligible[0];
    if (!winner) continue;
    if (rows.length > 1) {
      ratingConflicts.push({
        courseCode: winner.course.code, term, counted: winner.manuscriptCode,
        retainedWithoutRating: rows.filter((item) => item.id !== winner.id).map((item) => item.manuscriptCode),
      });
    }
    // 先释放旧占位，再登记唯一计分稿。保留原 term、分数、作者、稿号和正文。
    for (const row of rows.filter((item) => item.id !== winner.id && (!item.ratingExcluded || item.ratingTerm))) {
      ratingUpdates += 1;
      if (apply) await tx.review.update({ where: { id: row.id }, data: { ratingExcluded: true, ratingTerm: null } });
    }
    if (winner.ratingTerm !== term) {
      ratingUpdates += 1;
      if (apply) await tx.review.update({ where: { id: winner.id }, data: { ratingTerm: term } });
    }
  }

  const publicationChanges = [];
  for (const [kind, entries] of [['REVIEW', surveys], ['ARTICLE', articles]] as const) {
    for (const row of entries) {
      const question = 'category' in row ? (row.category === 'EXCHANGE_EXPERIENCE' ? 'Q23' : 'Q20') : 'Q27';
      const handbookAuthorization = row.handbookAuthorization ??
        (row.rightsConfirmed ? '历史问卷 ' + question + ' 已确认手册编写、审核及发布' : null);
      const staged = Boolean(demote(row));
      if (!staged && handbookAuthorization === row.handbookAuthorization) continue;
      publicationChanges.push({ kind, manuscriptCode: row.manuscriptCode, handbookRecorded: Boolean(handbookAuthorization), reStaged: staged });
      if (!apply) continue;
      const data = { handbookAuthorization, ...(staged ? { status: 'STAGED' } : {}) };
      const where = { id: row.id };
      if (kind === 'REVIEW') await tx.review.update({ where, data });
      else await tx.article.update({ where, data });
      await tx.auditLog.create({
        data: {
          action: 'HISTORICAL_EVIDENCE_BACKFILLED', targetType: kind, targetId: row.id,
          summary: JSON.stringify({ manuscriptCode: row.manuscriptCode, handbookAuthorization,
            originalStatus: row.status, reStaged: staged, websiteAuthorization: row.websiteAuthorization,
            watermarkChecked: row.watermarkChecked }),
        },
      });
    }
  }
  return { applied: apply, ratingUpdates, ratingConflicts, invalidTerms, publicationChanges };
}

async function main() {
  const report = await prisma.$transaction(reconcile, { timeout: 90_000 });
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
