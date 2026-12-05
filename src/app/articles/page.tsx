import { requirePageAccess } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { publishedArticle } from '@/lib/publication';

export const dynamic = 'force-dynamic';

/**
 * 二期预留专栏：/articles
 * 对应问卷 B「专业学习经验分享」与问卷 C「对外交流经验分享」
 */
export default async function ArticlesPlaceholderPage() {
  await requirePageAccess('member');
  const articles = await prisma.article.findMany({
    where: publishedArticle,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      manuscriptCode: true,
      category: true,
      title: true,
      status: true,
      programName: true,
      applicableScope: true,
    },
  });

  return (
    <div className="space-y-4">
      <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
        二期预留路由 · /articles
      </span>
      <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
        专业学习与对外交流经验专栏（二期预留）
      </h1>
      <p className="text-[13.5px] text-[#647080]">
        数据库 `Article` 表已按《专业学习经验分享》《对外交流经验分享》两份问卷完整建表，一期先聚焦课程评价与资料库闭环，二期可随时在左侧导航开启本专栏。
      </p>
      <div className="rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-4 text-[13px] text-[#424D5C]">
        已发布稿件：{articles.length} 篇（
        {articles.map((a) => `${a.manuscriptCode} ${a.title}`).join(' / ') || '暂无'}）
      </div>
    </div>
  );
}
