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
  const pick = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);

  const filters: CoursesFilterParams = {
    q: pick('q'),
    department: pick('department'),
    campus: pick('campus'),
    hasReviews: pick('hasReviews') === '1',
    hasResources: pick('hasResources') === '1',
    sort: (pick('sort') as CoursesFilterParams['sort']) || 'hot',
  };

  const result = await getCourses(filters);
  return <CoursePoolView result={result} filters={filters} />;
}
