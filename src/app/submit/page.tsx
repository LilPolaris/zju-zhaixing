import { requirePageAccess } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SubmitStarterForm } from '@/components/submit/SubmitStarterForm';

export const dynamic = 'force-dynamic';

/**
 * 核心开发专属目录：src/app/submit/
 */
export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePageAccess('member');
  const [sp, courses] = await Promise.all([
    searchParams,
    prisma.course.findMany({
      orderBy: { code: 'asc' },
      select: { code: true, name: true },
    }),
  ]);

  const defaultCourseCode = typeof sp.course === 'string' ? sp.course : undefined;

  return (
    <div className="max-w-4xl space-y-5">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
          核心开发 · src/app/submit/ & src/components/submit/
        </span>
        <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
          写评价与上传学习资料
        </h1>
        <p className="mt-1 text-[13px] text-[#647080]">
          严格对齐《问卷—投稿页—导入工具字段对照表》。下方表单已接通{' '}
          <code className="font-mono text-[#003F88]">POST /api/reviews</code>，核心开发可在此基础上继续开发附件上传与「我的投稿与返修」面板。
        </p>
      </div>

      <SubmitStarterForm courses={courses} defaultCourseCode={defaultCourseCode} />
    </div>
  );
}
