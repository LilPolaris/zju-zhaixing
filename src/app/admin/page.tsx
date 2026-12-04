import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { REVIEW_STATUS_LABELS, SIGNATURE_MODE_LABELS, SUBMISSION_MODE_LABELS } from '@/types/domain';
import type { ReviewStatus, SignatureMode, SubmissionMode } from '@/types/domain';

export const dynamic = 'force-dynamic';

/**
 * 组长专属目录：src/app/admin/
 * 后台审核工作台、批量导入台与系统权限设置占位
 */
export default async function AdminPage() {
  const [user, queueReviews, stagedArticles] = await Promise.all([
    getCurrentUser().catch(() => null),
    prisma.review.findMany({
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
            当前操作员：{user ? `${user.name} (${user.zjuId} · ${user.role})` : '未登录'} · 二期经验专栏预留稿件数：{stagedArticles}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[#E8ECF1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            待审核与待发布队列（{queueReviews.length}）
          </h2>
          <span className="text-[12px] text-[#647080]">
            核心开发提交的评价会实时出现在此队列中
          </span>
        </div>

        <div className="divide-y divide-[#F0F2F5]">
          {queueReviews.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#647080]">
              当前暂无待审核或待发布稿件。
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
                      内部学号：{item.internalStudentId ?? '未填（需联络组核对）'}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[11.5px] text-[#8C96A4]">{item.term}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
