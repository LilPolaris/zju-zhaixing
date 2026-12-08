import Link from 'next/link';
import type { CoursesFilterParams, CoursesResult } from '@/types/domain';

/**
 * 前端包 A 专属目录：src/components/courses/
 * 可自由扩展为网格/列表视图一键切换与组合筛选器
 */
export function CoursePoolView({
  result,
  filters,
}: {
  result: CoursesResult;
  filters: CoursesFilterParams;
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
          前端包 A · src/app/courses/page.tsx & src/components/courses/
        </span>
        <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
          全部课程 — 全校公共课程池（{result.total}）
        </h1>
        <p className="mt-1 text-[13px] text-[#647080]">
          已接入 <code className="font-mono text-[#003F88]">getCourses(params)</code>，支持按关键词、开课院系、校区、学分及有无评价/资料筛选。
        </p>
      </div>

      {/* 基础 GET 筛选条示例 */}
      <form
        method="GET"
        action="/courses"
        className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5"
      >
        <input
          type="text"
          name="q"
          defaultValue={filters.q ?? ''}
          placeholder="课程号 / 课程名 / 教师"
          className="h-9 min-w-[200px] flex-1 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
        />
        <select
          name="department"
          defaultValue={filters.department ?? ''}
          className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
        >
          <option value="">全部院系</option>
          {result.facets.departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          name="campus"
          defaultValue={filters.campus ?? ''}
          className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
        >
          <option value="">全部校区</option>
          {result.facets.campuses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          name="credits"
          defaultValue={filters.credits !== undefined ? String(filters.credits) : ''}
          className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
        >
          <option value="">全部学分</option>
          {result.facets.credits.map((c) => (
            <option key={c} value={c}>
              {Number.isInteger(c) ? c : c.toFixed(1)} 学分
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-9 rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white hover:bg-[#00326D]"
        >
          筛选
        </button>
      </form>

      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {result.items.map((course) => (
          <div
            key={course.code}
            className="flex flex-col justify-between rounded-xl border border-[#E8ECF1] bg-white p-4 transition-colors hover:border-[#D5DCE4]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] text-[#647080]">
                  {course.code}
                </span>
                <span className="rounded bg-[#F7F9FB] px-2 py-0.5 font-mono text-[11.5px] text-[#424D5C]">
                  {course.credits.toFixed(1)} 学分
                </span>
              </div>
              <Link
                href={`/courses/${course.code}`}
                className="mt-1.5 block text-[15px] font-semibold text-[#16202C] hover:text-[#003F88]"
              >
                {course.name}
              </Link>
              <div className="mt-1 text-[12px] text-[#647080]">
                {course.departmentName} · {course.campuses.join(' / ') || '校内'}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.teachers.map((t) => (
                  <Link
                    key={t.id}
                    href={`/teachers/${t.id}`}
                    className="rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-2 py-0.5 text-[11.5px] text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#F0F2F5] pt-2.5 text-[12px]">
              <span className="font-mono">
                {course.recommendAverage !== null ? (
                  <span className="font-semibold text-[#C97A00]">
                    推荐 {course.recommendAverage.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-[#8C96A4]">有效打分不足 4 份</span>
                )}
              </span>
              <span className="font-mono text-[#647080]">
                {course.reviewCount} 评 · {course.resourceCount} 资料
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
