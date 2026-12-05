import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  RESOURCE_CATEGORY_LABELS,
  REVIEW_STATUS_LABELS,
  SIGNATURE_MODE_LABELS,
  SUBMISSION_MODE_LABELS,
} from '@/types/domain';
import type {
  ResourceCategory,
  ReviewStatus,
  SignatureMode,
  SubmissionMode,
} from '@/types/domain';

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

  const [queueReviews, queueResources, stagedArticles] = await Promise.all([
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
            当前操作员：{admin.name}（{admin.isMock ? 'DEV_ADMIN_MOCK' : admin.role}） · 二期经验专栏预留稿件数：{stagedArticles}
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex h-8 items-center rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#424D5C] hover:bg-[#F7F9FB]"
        >
          管理会话 / 退出
        </Link>
      </div>

      {/* 待审核课程评价 */}
      <section className="rounded-xl border border-[#E8ECF1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            待审核与待发布评价（{queueReviews.length}）
          </h2>
          <span className="text-[12px] text-[#647080]">
            免登录投稿的课程评价将实时出现在此队列
          </span>
        </div>

        <div className="divide-y divide-[#F0F2F5]">
          {queueReviews.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#647080]">
              当前暂无待审核或待发布评价。
            </div>
          ) : (
            queueReviews.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-[#003F88]">
                      {item.manuscriptCode}
                    </span>
                    <span className="rounded-full border border-[#F5DFB0] bg-[#FEF6E6] px-2 py-0.5 text-[11px] font-medium text-[#C97A00]">
                      {REVIEW_STATUS_LABELS[item.status as ReviewStatus] ?? item.status}
                    </span>
                    <span className="font-medium text-[#16202C]">
                      {item.course.code} {item.course.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[12px] text-[#647080]">
                    <span>
                      署名：{SIGNATURE_MODE_LABELS[item.signatureMode as SignatureMode] ?? item.signatureMode}
                      {item.displayAuthor ? `（${item.displayAuthor}）` : ''}
                      {item.rewardEligible ? ' [可发奖]' : ' [免发奖]'}
                    </span>
                    <span>
                      形态：{SUBMISSION_MODE_LABELS[item.submissionMode as SubmissionMode] ?? item.submissionMode}
                    </span>
                    <span>
                      内部核对：{item.internalName || item.internalStudentId || item.internalContact
                        ? [item.internalName, item.internalStudentId, item.internalContact].filter(Boolean).join(' / ')
                        : '未填'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[11.5px] text-[#8C96A4]">{item.term}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 待审核学习资料外链 */}
      <section className="rounded-xl border border-[#E8ECF1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            待审核学习资料外链（{queueResources.length}）
          </h2>
          <span className="text-[12px] text-[#647080]">
            通过 POST /api/resources 提交的外链与提取码
          </span>
        </div>

        <div className="divide-y divide-[#F0F2F5]">
          {queueResources.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#647080]">
              当前暂无待审核资料外链。
            </div>
          ) : (
            queueResources.map((res) => (
              <div
                key={res.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-[#003F88]">
                      {res.manuscriptCode || res.id}
                    </span>
                    <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11px] text-[#424D5C]">
                      {RESOURCE_CATEGORY_LABELS[res.category as ResourceCategory] ?? res.category}
                    </span>
                    <span className="font-medium text-[#16202C]">{res.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[12px] text-[#647080]">
                    <span>
                      课程：{res.course.code} {res.course.name}
                    </span>
                    {res.externalUrl && (
                      <a
                        href={res.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0B5CAD] underline"
                      >
                        测试外链
                      </a>
                    )}
                    {res.accessCode && (
                      <span className="font-mono text-[#16202C]">提取码：{res.accessCode}</span>
                    )}
                    <span>
                      内部核对：{res.internalName || res.internalStudentId || res.internalContact
                        ? [res.internalName, res.internalStudentId, res.internalContact].filter(Boolean).join(' / ')
                        : '未填'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
