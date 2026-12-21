import { getModerationMode, isRewardIdentityCollectionEnabled } from '@/lib/moderation';
import { prisma } from '@/lib/prisma';
import { findCourseByAnyCode } from '@/lib/queries';
import { SubmitStarterForm } from '@/components/submit/SubmitStarterForm';

export const dynamic = 'force-dynamic';

/**
 * 核心开发专属目录：src/app/submit/
 * 免登录双模式投稿：写课程评价（POST /api/reviews）与分享资料外链（POST /api/resources）
 */
export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, coursesRaw] = await Promise.all([
    searchParams,
    prisma.course.findMany({
      orderBy: { code: 'asc' },
      select: {
        code: true,
        name: true,
        departmentName: true,
        credits: true,
        codes: {
          orderBy: { sortOrder: 'asc' },
          select: { code: true, isPrimary: true },
        },
        teachers: {
          include: {
            teacher: {
              select: { name: true },
            },
          },
        },
      },
    }),
  ]);

  const courses = coursesRaw.map((c) => ({
    code: c.code,
    name: c.name,
    departmentName: c.departmentName,
    credits: c.credits,
    formerCodes: c.codes
      .filter((item) => !item.isPrimary && item.code !== c.code)
      .map((item) => item.code),
    teachers: c.teachers.map((t) => t.teacher.name),
  }));

  const rawCourseCode = typeof sp.course === 'string' ? sp.course.trim() : undefined;
  const resolvedCourse = rawCourseCode ? await findCourseByAnyCode(rawCourseCode) : null;
  const defaultCourseCode = resolvedCourse?.code ?? rawCourseCode;
  const defaultMode = sp.mode === 'files' ? 'files' : 'review';
  const rewardCollectionEnabled = isRewardIdentityCollectionEnabled();
  const moderationMode = getModerationMode();

  const moderationSummary =
    moderationMode === 'manual'
      ? '当前处于全量人工先审后发模式，课程评价与学习资料外链提交后将进入管理员审核队列，过审后展示。'
      : '课程评价与学习资料外链默认直接发布上线，仅触发风控词或短时高频投稿时转入管理员复核。';

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-[#0B5CAD]">
          CONTRIBUTE · 免登录投稿与外链分享
        </span>
        <h1 className="mt-1.5 font-serif text-[23px] font-bold text-[#16202C]">
          写课程评价与分享学习资料
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-[#647080]">
          点开即用，无需注册登录：{moderationSummary}
          {rewardCollectionEnabled
            ? '内部姓名、学号与联系方式仅后台可见，严禁前台公开。'
            : '网页端当前暂不收集姓名、学号与联系方式。'}
        </p>
      </div>

      <SubmitStarterForm
        courses={courses}
        defaultCourseCode={defaultCourseCode}
        defaultMode={defaultMode}
        rewardCollectionEnabled={rewardCollectionEnabled}
        moderationMode={moderationMode}
      />
    </div>
  );
}
