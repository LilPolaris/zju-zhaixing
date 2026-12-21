import { getVoterKey } from '@/lib/security';
import { getHomeData } from '@/lib/queries';
import { HomeOverview } from '@/components/home/HomeOverview';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const voterKey = await getVoterKey();
  const data = await getHomeData(voterKey);
  return <HomeOverview data={data} />;
}
