import { getModerationMode, isRewardIdentityCollectionEnabled } from '@/lib/moderation';
import { prisma } from '@/lib/prisma';
import { findCourseByAnyCode } from '@/lib/queries';
import {
  collectFrequentReviewTeachers,
  mergeCourseTeachers,
} from '@/lib/teacher-utils';
import { SubmitStarterForm } from '@/components/submit/SubmitStarterForm';

export const dynamic = 'force-dynamic';

/**
 * 免登录双模式投稿：写课程评价（POST /api/reviews）与分享资料外链（POST /api/resources）
 */
export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, coursesRaw, publishedReviewTeachers] = await Promise.all([
    searchParams,
    prisma.course.findMany({
      orderBy: { code: 'asc' },
      select: {
        id: true,
        code: true,
        name: true,
        departmentName: true,
        credits: true,
        codes: {
          orderBy: { sortOrder: 'asc' },
          select: { code: true, isPrimary: true },
        },
        teachers: {
          orderBy: [{ recentTerm: 'desc' }, { teacher: { name: 'asc' } }],
          include: {
            teacher: {
              select: { name: true },
            },
          },
        },
      },
    }),
    prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      select: { courseId: true, teacherNamesText: true },
    }),
  ]);

  const frequentTeachersByCourse = collectFrequentReviewTeachers(publishedReviewTeachers);

  const courses = coursesRaw.map((c) => ({
    code: c.code,
    name: c.name,
    departmentName: c.departmentName,
    credits: c.credits,
    formerCodes: c.codes
      .filter((item) => !item.isPrimary && item.code !== c.code)
      .map((item) => item.code),
    teachers: mergeCourseTeachers(
      c.teachers.map((t) => t.teacher.name),
      frequentTeachersByCourse.get(c.id),
    ),
  }));

  const rawCourseCode = typeof sp.course === 'string' ? sp.course.trim() : undefined;
  const resolvedCourse = rawCourseCode ? await findCourseByAnyCode(rawCourseCode) : null;
  const defaultCourseCode = resolvedCourse?.code ?? rawCourseCode;
  const defaultMode = sp.mode === 'files' ? 'files' : 'review';
  const rewardCollectionEnabled = isRewardIdentityCollectionEnabled();
  const moderationMode = getModerationMode();

  const moderationSummary =
    moderationMode === 'manual'
      ? '无需登录，提交后由管理员审核展示。'
      : '无需登录，提交后默认直接发布，异常内容会转人工复核。';

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <h1 className="font-serif text-[23px] font-bold text-[#16202C]">
          写评价 / 分享资料
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-[#647080]">
          {moderationSummary}
          {rewardCollectionEnabled
            ? ' 内部核对用的姓名、学号与联系方式仅后台可见，不会公开（与下方自选的前台署名分开处理）。'
            : ''}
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
