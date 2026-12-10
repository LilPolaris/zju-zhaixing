import Link from 'next/link';
import type { CurriculumResult } from '@/types/domain';

/**
 * 前端包 B 专属目录：src/components/curriculum/
 * 学院-年份动态培养方案树占位（卡片点击携带学院与年级上下文跳转详情页）
 */
export function CurriculumTreeView({ data }: { data: CurriculumResult }) {
  const collegeCode = data.selectedCollege?.code ?? '';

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
          按学院、入学年级与班型动态渲染培养方案模块（含微辅修、建议修读学期与变更角标），点击课程卡片携带方案上下文进入详情页。
        </p>
      </div>

      {/* 学院与年级联动切换器 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#647080]">学院：</span>
          {data.colleges.length > 0 ? (
            data.colleges.map((col) => (
              <Link
                key={col.code}
                href={`/curriculum?college=${encodeURIComponent(col.code)}`}
                className={[
                  'rounded-lg px-2.5 py-1 text-[12.5px] font-medium transition-colors',
                  col.code === collegeCode
                    ? 'bg-[#003F88] text-white'
                    : 'border border-[#D5DCE4] bg-white text-[#424D5C] hover:text-[#16202C]',
                ].join(' ')}
              >
                {col.shortName}
              </Link>
            ))
          ) : (
            <span className="text-[12px] text-[#9AA3AF]">暂无可选学院</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-medium text-[#647080]">年级：</span>
          {data.plans.length > 0 ? (
            data.plans.map((plan) => {
              const trackLabel =
                plan.track ||
                (data.plans.some(
                  (p) => p.entryYear === plan.entryYear && p.track,
                )
                  ? '普通班'
                  : '');
              return (
                <Link
                  key={plan.id}
                  href={`/curriculum?college=${encodeURIComponent(collegeCode)}&year=${plan.entryYear}&plan=${encodeURIComponent(plan.id)}`}
                  className={[
                    'rounded-md px-2.5 py-1 font-mono text-[12px] font-medium transition-colors',
                    plan.id === data.selectedPlanId
                      ? 'bg-[#EEF5FD] text-[#003F88] ring-1 ring-[#0B5CAD]/30'
                      : 'bg-white text-[#424D5C] hover:bg-[#F2F5F9]',
                  ].join(' ')}
                >
                  {plan.entryYear}级{trackLabel}
                </Link>
              );
            })
          ) : (
            <span className="text-[12px] text-[#9AA3AF]">暂无可用培养方案</span>
          )}
        </div>
      </div>

      {/* 动态模块树 */}
      {data.modules.length > 0 ? (
        <div className="space-y-6">
          {data.modules.map((mod) => (
            <section key={mod.id} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#F0F2F5] pb-2">
                <h2 className="text-[15.5px] font-semibold text-[#16202C]">
                  {mod.name}
                </h2>
                <span className="font-mono text-[12px] text-[#647080]">
                  {mod.courses.length} 门课程
                  {mod.creditRequirement
                    ? ` · 要求 ${mod.creditRequirement} 学分`
                    : ''}
                </span>
              </div>

              {mod.courses.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {mod.courses.map((course) => {
                    const qs = new URLSearchParams();
                    if (collegeCode) qs.set('college', collegeCode);
                    if (data.selectedYear !== null) {
                      qs.set('year', String(data.selectedYear));
                    }
                    if (course.mappingId) qs.set('mapping', course.mappingId);
                    const queryString = qs.toString();
                    const href = `/courses/${encodeURIComponent(course.code)}${
                      queryString ? `?${queryString}` : ''
                    }`;

                    return (
                      <Link
                        key={course.mappingId ?? course.code}
                        href={href}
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
                          {course.category && (
                            <small className="ml-2 font-normal text-[#647080]">
                              {course.category}
                            </small>
                          )}
                        </div>
                        {course.changeBadge && (
                          <div className="mt-1.5 inline-block rounded border border-[#F5DFB0] bg-[#FEF6E6] px-2 py-0.5 text-[11px] font-medium text-[#C97A00]">
                            {course.changeBadge}
                          </div>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-2 text-[12px] text-[#647080]">
                          <span className="font-mono">
                            {course.credits.toFixed(1)} 学分
                          </span>
                          <span className="font-mono">
                            <span className="text-[#C97A00]">
                              {course.recommendAverage !== null
                                ? `推荐 ${course.recommendAverage.toFixed(1)}`
                                : '样本<4'}
                            </span>{' '}
                            · {course.reviewCount} 评 · {course.resourceCount} 资料
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D8DEE7] bg-[#F7F9FB] px-4 py-6 text-center text-[13px] text-[#8A94A3]">
                  该模块暂无课程映射记录。
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#D8DEE7] bg-[#F7F9FB] px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#424D5C]">
            暂无可展示的培养方案模块
          </p>
          <p className="mt-2 text-[13px] text-[#8A94A3]">
            请切换其他学院或入学年级查看，或前往全校公共课程池检索课程。
          </p>
          <div className="mt-4">
            <Link
              href="/courses"
              className="inline-flex rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F2F5F9]"
            >
              前往全部课程
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
