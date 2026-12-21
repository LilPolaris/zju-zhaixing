import Link from 'next/link';
import { LatestReviewsFeed } from '@/components/home/LatestReviewsFeed';
import { LatestResourcesFeed } from '@/components/home/LatestResourcesFeed';
import type { HomeData } from '@/types/domain';

/**
 * 首页总览：四栏收录台账、年级模块速览、动态流、热门课程表
 */
export function HomeOverview({ data }: { data: HomeData }) {
  const curriculumHref = data.defaultCollegeCode
    ? `/curriculum?college=${encodeURIComponent(data.defaultCollegeCode)}&year=${data.defaultEntryYear}`
    : `/curriculum?year=${data.defaultEntryYear}`;
  const minorCurriculumHref = `${curriculumHref}&scope=minor`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E8ECF1] pb-4">
        <div>
          <h1 className="font-serif text-[24px] font-bold text-[#16202C]">
            摘星课程导航
          </h1>
          <p className="mt-1 text-[13px] text-[#647080]">
            查课程评价、培养方案与学习资料。
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/courses"
            className="rounded-lg border border-[#D5DCE4] px-3 py-1.5 text-[13px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
          >
            浏览全部课程
          </Link>
          <Link
            href={curriculumHref}
            className="rounded-lg bg-[#003F88] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#00326D]"
          >
            查看培养方案树
          </Link>
        </div>
      </div>

      {/* 四栏收录台账 */}
      <section className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        {[
          { label: '已建档课程', value: data.stats.totalCourses, unit: '门' },
          { label: '已发布评价', value: data.stats.totalReviews, unit: '篇' },
          { label: '共享学习资料', value: data.stats.totalResources, unit: '份' },
          { label: '待审/待发队列', value: data.stats.pendingReviews, unit: '件' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#E8ECF1] bg-white px-4 py-3.5"
          >
            <div className="text-[12px] text-[#647080]">{stat.label}</div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="font-mono text-[24px] font-bold text-[#16202C]">
                {stat.value}
              </span>
              <span className="text-[12px] text-[#8C96A4]">{stat.unit}</span>
            </div>
          </div>
        ))}
      </section>

      {/* 培养方案快捷入口 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#16202C]">
            培养方案速览（{data.defaultEntryYear} 级主修）
          </h2>
          <div className="flex items-center gap-3 text-[12.5px] font-medium">
            <Link
              href={minorCurriculumHref}
              className="text-[#647080] hover:text-[#003F88] hover:underline"
            >
              微辅修 / 辅修
            </Link>
            <Link
              href={curriculumHref}
              className="text-[#0B5CAD] hover:underline"
            >
              切换 2021–2026 级 →
            </Link>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {data.curriculumPreview.map((mod) => (
            <div
              key={mod.moduleId}
              className="rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[#16202C]">
                  {mod.moduleName}
                </span>
                <span className="font-mono text-[11px] text-[#647080]">
                  {mod.courseCount} 门
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {mod.courses.map((c) => (
                  <li key={c.mappingId}>
                    <Link
                      href={`/courses/${c.code}?${data.defaultCollegeCode ? `college=${encodeURIComponent(data.defaultCollegeCode)}&` : ''}year=${data.defaultEntryYear}&mapping=${c.mappingId}`}
                      className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-[12.5px] text-[#424D5C] hover:bg-white hover:text-[#003F88]"
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[#C97A00]">
                        {c.recommendAverage !== null ? `${c.recommendAverage}` : '样本<4'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 最新过审评价（任务 2） */}
      <LatestReviewsFeed reviews={data.latestReviews} />

      {/* 近期新增资料（任务 3） */}
      <LatestResourcesFeed resources={data.latestResources} />

      {/* 热门课程表 */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-[#16202C]">近期热门课程</h2>
        <div className="overflow-x-auto rounded-xl border border-[#E8ECF1]">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E8ECF1] bg-[#F7F9FB] text-[12px] text-[#647080]">
              <tr>
                <th className="px-4 py-2.5 font-medium">课程号 / 课程名</th>
                <th className="px-4 py-2.5 font-medium">开课院系</th>
                <th className="px-4 py-2.5 font-medium">学分</th>
                <th className="px-4 py-2.5 font-medium">推荐程度</th>
                <th className="px-4 py-2.5 font-medium">评价 / 资料</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5]">
              {data.hotCourses.map((c) => (
                <tr key={c.code} className="hover:bg-[#F7F9FB]">
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/courses/${c.code}`}
                      className="font-medium text-[#16202C] hover:text-[#003F88]"
                    >
                      <span className="mr-2 font-mono text-[12px] text-[#647080]">
                        {c.code}
                      </span>
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-[#647080]">{c.departmentName}</td>
                  <td className="px-4 py-2.5 font-mono">{c.credits.toFixed(1)}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {c.recommendAverage !== null ? (
                      <span className="font-semibold text-[#C97A00]">
                        {c.recommendAverage.toFixed(1)} / 5.0
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#8C96A4]">不足 4 份</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#647080]">
                    {c.reviewCount} 评 · {c.resourceCount} 资料
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
