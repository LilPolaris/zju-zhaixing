import { getCurrentUser } from '@/lib/auth';
import { getHomeData } from '@/lib/queries';
import { HomeOverview } from '@/components/home/HomeOverview';

export const dynamic = 'force-dynamic';

/**
 * 前端包 A 专属文件：src/app/page.tsx
 */
export default async function HomePage() {
  const user = await getCurrentUser().catch(() => null);
  const data = await getHomeData(user?.id);
  return <HomeOverview data={data} />;
}
