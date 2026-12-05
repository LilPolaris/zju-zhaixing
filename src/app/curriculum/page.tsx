import { getCurriculum } from '@/lib/queries';
import { CurriculumTreeView } from '@/components/curriculum/CurriculumTreeView';

export const dynamic = 'force-dynamic';

/**
 * 前端包 B 专属目录：src/app/curriculum/
 */
export default async function CurriculumPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const collegeCode = typeof sp.college === 'string' ? sp.college : undefined;
  const rawYear = typeof sp.year === 'string' ? Number(sp.year) : undefined;
  const entryYear = rawYear && Number.isFinite(rawYear) ? rawYear : undefined;

  const planId = typeof sp.plan === 'string' ? sp.plan : undefined;
  const data = await getCurriculum({ collegeCode, entryYear, planId });
  return <CurriculumTreeView data={data} />;
}
