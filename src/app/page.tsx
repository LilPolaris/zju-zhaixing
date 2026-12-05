import { getVoterKey } from '@/lib/security';
import { getHomeData } from '@/lib/queries';
import { HomeOverview } from '@/components/home/HomeOverview';

export const dynamic = 'force-dynamic';

/**
 * 前端包 A 专属文件：src/app/page.tsx
 */
export default async function HomePage() {
  const voterKey = await getVoterKey();
  const data = await getHomeData(voterKey);
  return <HomeOverview data={data} />;
}
