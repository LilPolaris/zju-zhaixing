import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { AdminQueueClient } from './AdminQueueClient';

export const dynamic = 'force-dynamic';

/**
 * 组长专属目录：src/app/admin/
 * 后台审核工作台与批量导入管理端（受管理员会话保护，严禁未鉴权暴露 internal* 字段）
 */
export default async function AdminPage() {
  const admin = await getAdminSession().catch(() => null);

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

  const [queueReviews, queueResources, publishedCounts, stagedArticles] = await Promise.all([
    prisma.review.findMany({
      where: { status: { in: ['PENDING', 'STAGED', 'NEEDS_REVISION'] } },
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { code: true, name: true } } },
    }),
    prisma.courseResource.findMany({
      where: { status: { in: ['PENDING', 'STAGED', 'NEEDS_REVISION'] } },
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { code: true, name: true } } },
    }),
    Promise.all([
      prisma.review.count({ where: { status: 'PUBLISHED' } }),
      prisma.courseResource.count({ where: { status: 'PUBLISHED' } }),
    ]),
    prisma.article.count(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E8ECF1] pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
            组长模块 · src/app/admin/
          </span>
          <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
            后台审核与批量导入管理端
          </h1>
          <p className="mt-1 text-[13px] text-[#647080]">
            当前操作员：{admin.name}（{admin.isMock ? 'DEV_ADMIN_MOCK' : admin.role}） · 已发布评价{' '}
            {publishedCounts[0]} 篇 · 已发布资料 {publishedCounts[1]} 份 · 二期专栏预留{' '}
            {stagedArticles} 篇
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex h-8 items-center rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#424D5C] hover:bg-[#F7F9FB]"
        >
          管理会话 / 退出
        </Link>
      </div>

      <AdminQueueClient
        reviews={queueReviews.map((item) => ({
          id: item.id,
          manuscriptCode: item.manuscriptCode,
          courseCode: item.course.code,
          courseName: item.course.name,
          term: item.term,
          teacherNamesText: item.teacherNamesText,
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
          sourceType: item.sourceType,
          sourceUrlOrCitation: item.sourceUrlOrCitation,
          status: item.status,
          revisionCount: item.revisionCount,
          reviewComment: item.reviewComment,
          createdAt: item.createdAt.toISOString(),
        }))}
        resources={queueResources.map((res) => ({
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
          reviewComment: res.reviewComment,
          createdAt: res.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
