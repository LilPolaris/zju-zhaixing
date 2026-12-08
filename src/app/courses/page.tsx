import { getCourses } from '@/lib/queries';
import { CoursePoolView } from '@/components/courses/CoursePoolView';
import type { CoursesFilterParams } from '@/types/domain';

export const dynamic = 'force-dynamic';

/**
 * 前端包 A 专属文件：src/app/courses/page.tsx
 */
export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string): string | undefined => {
    const v = sp[k];
    return typeof v === 'string' && v.trim() !== '' ? v : undefined;
  };
  const pickNumber = (k: string): number | undefined => {
    const raw = pick(k);
    if (raw === undefined) return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  };

  const filters: CoursesFilterParams = {
    q: pick('q'),
    department: pick('department'),
    campus: pick('campus'),
    credits: pickNumber('credits'),
    hasReviews: pick('hasReviews') === '1',
    hasResources: pick('hasResources') === '1',
    sort: (pick('sort') as CoursesFilterParams['sort']) || 'hot',
  };

  const result = await getCourses(filters);
  const initialView = pick('view') === 'list' ? 'list' : 'grid';
  return <CoursePoolView result={result} filters={filters} initialView={initialView} />;
}
