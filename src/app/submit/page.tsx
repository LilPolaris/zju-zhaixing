import { prisma } from '@/lib/prisma';
import { SubmitStarterForm } from '@/components/submit/SubmitStarterForm';

export const dynamic = 'force-dynamic';

/**
 * 核心开发专属目录：src/app/submit/
 * 已接通免登录双模式投稿：写课程评价（POST /api/reviews）与分享资料外链（POST /api/resources）
 */
export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, courses] = await Promise.all([
    searchParams,
    prisma.course.findMany({
      orderBy: { code: 'asc' },
      select: { code: true, name: true },
    }),
  ]);

  const defaultCourseCode = typeof sp.course === 'string' ? sp.course : undefined;
  const defaultMode = sp.mode === 'files' ? 'files' : 'review';

  return (
    <div className="max-w-4xl space-y-5">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
          核心开发 · src/app/submit/ &amp; src/components/submit/
        </span>
        <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
          写评价与分享学习资料
        </h1>
        <p className="mt-1 text-[13px] text-[#647080]">
          无需登录即可投稿：写课程评价进入 <code className="font-mono text-[#003F88]">POST /api/reviews</code>，分享网盘/文档资料外链进入{' '}
          <code className="font-mono text-[#003F88]">POST /api/resources</code>，审核通过后展示于课程详情页。
        </p>
      </div>

      <SubmitStarterForm
        courses={courses}
        defaultCourseCode={defaultCourseCode}
        defaultMode={defaultMode}
      />
    </div>
  );
}
