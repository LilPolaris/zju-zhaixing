import Link from 'next/link';
import type { CurriculumResult } from '@/types/domain';

/**
 * 前端包 B 专属目录：src/components/curriculum/
 * 学院-年份动态培养方案树占位（卡片点击携带学院与年级上下文跳转详情页）
 */
export function CurriculumTreeView({ data }: { data: CurriculumResult }) {
  const collegeCode = data.selectedCollege?.code ?? 'CBEIS';

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
          前端包 B · src/app/curriculum/ & src/components/curriculum/
        </span>
        <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
          {data.planTitle ?? '培养方案导航'}
        </h1>
        <p className="mt-1 text-[13px] text-[#647080]">
          已接入 <code className="font-mono text-[#003F88]">getCurriculum()</code>：按实际导入模块动态渲染（含微辅修、建议修读学期与变更角标）。
        </p>
      </div>

      {/* 学院与年级联动切换器 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#647080]">学院：</span>
          {data.colleges.map((col) => (
            <Link
              key={col.code}
              href={`/curriculum?college=${col.code}`}
              className={[
                'rounded-lg px-2.5 py-1 text-[12.5px] font-medium transition-colors',
                col.code === collegeCode
                  ? 'bg-[#003F88] text-white'
                  : 'border border-[#D5DCE4] bg-white text-[#424D5C] hover:text-[#16202C]',
              ].join(' ')}
            >
              {col.shortName}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-medium text-[#647080]">年级：</span>
          {data.plans.map((plan) => (
            <a
              key={plan.id}
              href={`/curriculum?college=${collegeCode}&year=${plan.entryYear}&plan=${plan.id}`}
              className={[
                'rounded-md px-2.5 py-1 font-mono text-[12px] font-medium transition-colors',
                plan.id === data.selectedPlanId
                  ? 'bg-[#EEF5FD] text-[#003F88] ring-1 ring-[#0B5CAD]/30'
                  : 'bg-white text-[#424D5C] hover:bg-[#F2F5F9]',
              ].join(' ')}
            >
              {plan.entryYear}级{plan.track || (data.plans.some((p) => p.entryYear === plan.entryYear && p.track) ? '普通班' : '')}
            </a>
          ))}
        </div>
      </div>

      {/* 动态模块树 */}
      <div className="space-y-6">
        {data.modules.map((mod) => (
          <section key={mod.id} className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#F0F2F5] pb-2">
              <h2 className="text-[15.5px] font-semibold text-[#16202C]">
                {mod.name}
              </h2>
              <span className="font-mono text-[12px] text-[#647080]">
                {mod.courses.length} 门课程
                {mod.creditRequirement ? ` · 要求 ${mod.creditRequirement} 学分` : ''}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {mod.courses.map((course) => (
                <a
                  key={course.mappingId}
                  href={`/courses/${course.code}?college=${collegeCode}&year=${data.selectedYear ?? ''}&mapping=${course.mappingId}`}
                  className="rounded-xl border border-[#E8ECF1] bg-white p-4 transition-colors hover:border-[#0B5CAD]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] text-[#647080]">
                      {course.code}
                    </span>
                    {course.recommendedTerm && (
                      <span className="rounded bg-[#EEF5FD] px-2 py-0.5 text-[11px] font-medium text-[#003F88]">
                        {course.recommendedTerm}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[14.5px] font-semibold text-[#16202C]">
                    {course.name}
                    {course.category && <small className="ml-2 text-[#647080]">{course.category}</small>}
                  </div>
                  {course.changeBadge && (
                    <div className="mt-1.5 inline-block rounded border border-[#F5DFB0] bg-[#FEF6E6] px-2 py-0.5 text-[11px] font-medium text-[#C97A00]">
                      {course.changeBadge}
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between text-[12px] text-[#647080]">
                    <span className="font-mono">{course.credits.toFixed(1)} 学分</span>
                    <span className="font-mono">
                      {course.recommendAverage !== null
                        ? `推荐 ${course.recommendAverage.toFixed(1)}`
                        : '有效打分不足 4 份'}{' '}
                      · {course.reviewCount} 评
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
