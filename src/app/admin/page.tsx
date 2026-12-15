import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { getModerationMode } from '@/lib/moderation';
import { AdminQueueClient } from './AdminQueueClient';

export const dynamic = 'force-dynamic';

/**
 * 组长专属目录：src/app/admin/
 * 后台审核工作台与批量导入管理端（受管理员会话保护，严禁未鉴权暴露 internal* 字段）
 */
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [admin, sp] = await Promise.all([getAdminSession().catch(() => null), searchParams]);
  const lookupCode = typeof sp.code === 'string' ? sp.code.trim().toUpperCase() : '';

  if (!admin) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-[#E8ECF1] bg-white p-7 text-center">
        <h1 className="font-serif text-[20px] font-bold text-[#16202C]">
          需要管理员登录
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
          前台浏览课程与投稿均免登录；仅审核管理端（含内部联系信息与发奖核对字段）需要管理员口令访问。
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-[#003F88] px-5 text-[13.5px] font-medium text-white hover:bg-[#00326D]"
        >
          前往管理员登录
        </Link>
      </div>
    );
  }

  // 待核举报队列直接以 ContentReport 实际记录为准，不依赖缓存计数字段，避免并发漏投诉
  const activeReports = await prisma.contentReport.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      targetType: true,
      targetId: true,
      reason: true,
      detail: true,
      createdAt: true,
    },
  });

  const reportedReviewIds = Array.from(
    new Set(activeReports.filter((r) => r.targetType === 'REVIEW').map((r) => r.targetId)),
  );
  const reportedResourceIds = Array.from(
    new Set(activeReports.filter((r) => r.targetType === 'RESOURCE').map((r) => r.targetId)),
  );

  const [
    queueReviews,
    publishedReviews,
    reportedReviews,
    lookupReview,
    queueResources,
    publishedResources,
    reportedResources,
    lookupResource,
    publishedCounts,
    stagedArticles,
  ] = await Promise.all([
    prisma.review.findMany({
      where: { status: { in: ['PENDING', 'STAGED', 'NEEDS_REVISION'] } },
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { code: true, name: true } } },
    }),
    prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 200,
      include: { course: { select: { code: true, name: true } } },
    }),
    reportedReviewIds.length > 0
      ? prisma.review.findMany({
          where: { id: { in: reportedReviewIds } },
          include: { course: { select: { code: true, name: true } } },
        })
      : Promise.resolve([]),
    lookupCode
      ? prisma.review.findUnique({
          where: { manuscriptCode: lookupCode },
          include: { course: { select: { code: true, name: true } } },
        })
      : Promise.resolve(null),
    prisma.courseResource.findMany({
      where: { status: { in: ['PENDING', 'STAGED', 'NEEDS_REVISION'] } },
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { code: true, name: true } } },
    }),
    prisma.courseResource.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 200,
      include: { course: { select: { code: true, name: true } } },
    }),
    reportedResourceIds.length > 0
      ? prisma.courseResource.findMany({
          where: { id: { in: reportedResourceIds } },
          include: { course: { select: { code: true, name: true } } },
        })
      : Promise.resolve([]),
    lookupCode
      ? prisma.courseResource.findUnique({
          where: { manuscriptCode: lookupCode },
          include: { course: { select: { code: true, name: true } } },
        })
      : Promise.resolve(null),
    Promise.all([
      prisma.review.count({ where: { status: 'PUBLISHED' } }),
      prisma.courseResource.count({ where: { status: 'PUBLISHED' } }),
    ]),
    prisma.article.count(),
  ]);

  const dedupeById = <T extends { id: string }>(items: Array<T | null>): T[] => {
    const map = new Map<string, T>();
    for (const item of items) {
      if (item && !map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values());
  };

  const allReviews = dedupeById([
    lookupReview,
    ...reportedReviews,
    ...queueReviews,
    ...publishedReviews,
  ]);
  const allResources = dedupeById([
    lookupResource,
    ...reportedResources,
    ...queueResources,
    ...publishedResources,
  ]);

  const reportsByKey = new Map<
    string,
    Array<{ id: string; reason: string; detail: string | null; createdAt: string }>
  >();
  for (const rep of activeReports) {
    const key = `${rep.targetType}:${rep.targetId}`;
    const list = reportsByKey.get(key) ?? [];
    list.push({
      id: rep.id,
      reason: rep.reason,
      detail: rep.detail,
      createdAt: rep.createdAt.toISOString(),
    });
    reportsByKey.set(key, list);
  }

  const siteFeedbacks = activeReports
    .filter((rep) => rep.targetType === 'SITE_FEEDBACK')
    .map((rep) => {
      let content = rep.detail ?? '';
      let reference: string | null = null;
      let contact: string | null = null;
      if (rep.detail) {
        try {
          const parsed = JSON.parse(rep.detail) as {
            content?: unknown;
            reference?: unknown;
            contact?: unknown;
          };
          if (typeof parsed.content === 'string') content = parsed.content;
          if (typeof parsed.reference === 'string' && parsed.reference.trim()) {
            reference = parsed.reference.trim();
          }
          if (typeof parsed.contact === 'string' && parsed.contact.trim()) {
            contact = parsed.contact.trim();
          }
        } catch {
          content = rep.detail;
        }
      }
      return {
        id: rep.id,
        ticketId: rep.targetId,
        category: rep.reason,
        content,
        reference,
        contact,
        createdAt: rep.createdAt.toISOString(),
      };
    });

  const moderationMode = getModerationMode();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E8ECF1] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
              后台审核与批量导入管理端
            </h1>
            <span
              className={[
                'rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium',
                moderationMode === 'auto'
                  ? 'border-[#BDE5D4] bg-[#E8F6EF] text-[#168A5C]'
                  : 'border-[#F5DFB0] bg-[#FEF6E6] text-[#C97A00]',
              ].join(' ')}
            >
              {moderationMode === 'auto'
                ? 'MODERATION_MODE=auto（先发后审）'
                : 'MODERATION_MODE=manual（全量先审）'}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[#647080]">
            当前操作员：{admin.name}（{admin.isMock ? 'DEV_ADMIN_MOCK' : admin.role}） · 已发布评价{' '}
            {publishedCounts[0]} 篇 · 已发布资料 {publishedCounts[1]} 份 · 二期专栏预留{' '}
            {stagedArticles} 篇
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/export-rewards"
            download
            className="inline-flex h-8 items-center rounded-lg bg-[#003F88] px-3 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
          >
            导出已发布核奖 CSV
          </a>
          <Link
            href="/login"
            className="inline-flex h-8 items-center rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#424D5C] hover:bg-[#F7F9FB]"
          >
            管理会话 / 退出
          </Link>
        </div>
      </div>

      <AdminQueueClient
        lookupCode={lookupCode}
        feedbacks={siteFeedbacks}
        reviews={allReviews.map((item) => {
          const parseJsonStringArray = (raw: string): string[] => {
            try {
              const parsed = JSON.parse(raw);
              return Array.isArray(parsed)
                ? parsed.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
                : [];
            } catch {
              return [];
            }
          };
          return {
            id: item.id,
            manuscriptCode: item.manuscriptCode,
            courseCode: item.course.code,
            courseName: item.course.name,
            term: item.term,
            teacherNamesText: item.teacherNamesText,
            teachingClass: item.teachingClass,
            campuses: parseJsonStringArray(item.campusesJson),
            campusOther: item.campusOther,
            enrollmentRole: item.enrollmentRole,
            enrollmentRoleOther: item.enrollmentRoleOther,
            signatureMode: item.signatureMode,
            displayAuthor: item.displayAuthor,
            rewardEligible: item.rewardEligible,
            internalName: item.internalName,
            internalStudentId: item.internalStudentId,
            internalContact: item.internalContact,
            submissionMode: item.submissionMode,
            contentMarkdown: item.contentMarkdown,
            externalContentUrl: item.externalContentUrl,
            externalAccessNote: item.externalAccessNote,
            recommendedResources: item.recommendedResources,
            tags: parseJsonStringArray(item.tagsJson),
            ratingRecommend: item.ratingRecommend,
            ratingDifficulty: item.ratingDifficulty,
            ratingWorkload: item.ratingWorkload,
            ratingExam: item.ratingExam,
            ratingGain: item.ratingGain,
            sourceType: item.sourceType,
            sourceUrlOrCitation: item.sourceUrlOrCitation,
            sourceAttributionNote: item.sourceAttributionNote,
            internalNote: item.internalNote,
            status: item.status,
            revisionCount: item.revisionCount,
            reportCount: (reportsByKey.get(`REVIEW:${item.id}`) ?? []).length,
            reports: reportsByKey.get(`REVIEW:${item.id}`) ?? [],
            reviewComment: item.reviewComment,
            createdAt: item.createdAt.toISOString(),
            publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
          };
        })}
        resources={allResources.map((res) => ({
          id: res.id,
          manuscriptCode: res.manuscriptCode,
          courseCode: res.course.code,
          courseName: res.course.name,
          title: res.title,
          category: res.category,
          term: res.term,
          externalUrl: res.externalUrl,
          accessCode: res.accessCode,
          accessNote: res.accessNote,
          signatureMode: res.signatureMode,
          displayAuthor: res.displayAuthor,
          rewardEligible: res.rewardEligible,
          internalName: res.internalName,
          internalStudentId: res.internalStudentId,
          internalContact: res.internalContact,
          status: res.status,
          revisionCount: res.revisionCount,
          reportCount: (reportsByKey.get(`RESOURCE:${res.id}`) ?? []).length,
          reports: reportsByKey.get(`RESOURCE:${res.id}`) ?? [],
          reviewComment: res.reviewComment,
          createdAt: res.createdAt.toISOString(),
          publishedAt: res.publishedAt ? res.publishedAt.toISOString() : null,
        }))}
      />
    </div>
  );
}
