'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconLayoutGrid, IconList } from '@tabler/icons-react';
import type { CoursesFilterParams, CoursesResult } from '@/types/domain';

/**
 * 网格/列表视图一键切换 + 组合筛选器（院系/校区/学分/有评价/有资料）
 */
export function CoursePoolView({
  result,
  filters,
  initialView = 'grid',
  explicitSort,
}: {
  result: CoursesResult;
  filters: CoursesFilterParams;
  initialView?: 'grid' | 'list';
  explicitSort?: CoursesFilterParams['sort'];
}) {
  const [view, setView] = useState<'grid' | 'list'>(initialView);
  const [queryText, setQueryText] = useState(filters.q ?? '');
  const [sortValue, setSortValue] = useState<NonNullable<CoursesFilterParams['sort']>>(
    explicitSort ?? (filters.q ? 'relevance' : 'hot'),
  );
  const [sortTouched, setSortTouched] = useState(Boolean(explicitSort));

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    setQueryText(filters.q ?? '');
    setSortValue(explicitSort ?? (filters.q ? 'relevance' : 'hot'));
    setSortTouched(Boolean(explicitSort));
  }, [filters.q, explicitSort]);

  /** 切换视图：同步到地址栏（view=list），筛选提交后由服务端回灌，不会丢回卡片 */
  const changeView = (next: 'grid' | 'list') => {
    setView(next);
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (next === 'list') params.set('view', 'list');
    else params.delete('view');
    const qs = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${qs ? `?${qs}` : ''}`,
    );
  };

  const toggleClass = (active: boolean) =>
    `inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors ${
      active
        ? 'border-[#003F88] bg-[#003F88] text-white'
        : 'border-[#D5DCE4] bg-white text-[#424D5C] hover:bg-[#F7F9FB]'
    }`;

  const campusText = (campuses: string[]) =>
    campuses.length > 0 ? campuses.join(' / ') : '暂无校区记录';

  const hasCampusOptions = result.facets.campuses.length > 0;
  const hasActiveFilters = Boolean(
    filters.q ||
      filters.department ||
      filters.campus ||
      filters.credits !== undefined ||
      filters.hasReviews ||
      filters.hasResources,
  );
  const resetHref = view === 'list' ? '/courses?view=list' : '/courses';
  const hotSearches = ['高数', '模电', '信号', '数电'];
  const filterFormKey = [
    filters.q ?? '',
    filters.department ?? '',
    filters.campus ?? '',
    filters.credits !== undefined ? String(filters.credits) : '',
    filters.hasReviews ? '1' : '0',
    filters.hasResources ? '1' : '0',
    filters.sort ?? '',
  ].join('|');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E8ECF1] pb-4">
        <div>
          <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
            全部课程（{result.total}）
          </h1>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => changeView('grid')}
            className={toggleClass(view === 'grid')}
            aria-pressed={view === 'grid'}
          >
            <IconLayoutGrid size={15} /> 卡片
          </button>
          <button
            type="button"
            onClick={() => changeView('list')}
            className={toggleClass(view === 'list')}
            aria-pressed={view === 'list'}
          >
            <IconList size={15} /> 列表
          </button>
        </div>
      </div>

      {/* GET 组合筛选条：院系 / 校区 / 学分 / 有评价 / 有资料 */}
      <form
        key={filterFormKey}
        method="GET"
        action="/courses"
        className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5"
      >
        {/* 视图状态跟着表单一起提交，筛选后保持当前视图 */}
        {view === 'list' && <input type="hidden" name="view" value="list" />}
        <input
          type="text"
          name="q"
          value={queryText}
          onChange={(e) => {
            const next = e.target.value;
            setQueryText(next);
            const hasNextQ = next.trim().length > 0;
            if (!sortTouched) {
              setSortValue(hasNextQ ? 'relevance' : 'hot');
            } else if (!hasNextQ && sortValue === 'relevance') {
              setSortValue('hot');
              setSortTouched(false);
            }
          }}
          placeholder="课程号 / 课程名 / 俗称 / 教师"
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
        {(hasCampusOptions || filters.campus) && (
          <select
            name="campus"
            defaultValue={filters.campus ?? ''}
            className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
          >
            <option value="">全部校区</option>
            {filters.campus && !result.facets.campuses.includes(filters.campus) && (
              <option value={filters.campus}>{filters.campus}</option>
            )}
            {result.facets.campuses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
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
        <select
          name={sortTouched ? 'sort' : undefined}
          aria-label="排序方式"
          value={sortValue}
          onChange={(e) => {
            setSortValue(e.target.value as NonNullable<CoursesFilterParams['sort']>);
            setSortTouched(true);
          }}
          className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
        >
          {queryText.trim().length > 0 && <option value="relevance">相关度优先</option>}
          <option value="hot">热门优先</option>
          <option value="rating">推荐度优先</option>
          <option value="code">按课程号</option>
        </select>
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#424D5C]">
          <input
            type="checkbox"
            name="hasReviews"
            value="1"
            defaultChecked={!!filters.hasReviews}
            className="h-3.5 w-3.5 accent-[#003F88]"
          />
          有评价
        </label>
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#424D5C]">
          <input
            type="checkbox"
            name="hasResources"
            value="1"
            defaultChecked={!!filters.hasResources}
            className="h-3.5 w-3.5 accent-[#003F88]"
          />
          有资料
        </label>
        <button
          type="submit"
          className="h-9 rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white hover:bg-[#00326D]"
        >
          筛选
        </button>
        {hasActiveFilters && (
          <Link
            href={resetHref}
            className="inline-flex h-9 items-center rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] text-[#424D5C] hover:bg-[#F7F9FB]"
          >
            清空筛选
          </Link>
        )}
      </form>

      {result.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D5DCE4] bg-white px-5 py-14 text-center">
          <div className="text-[15px] font-medium text-[#424D5C]">没有符合条件的课程</div>
          <div className="mt-1.5 text-[13px] text-[#8C96A4]">
            试试放宽筛选条件，或清空筛选后浏览全部课程。
          </div>
          {hasActiveFilters && (
            <div className="mt-4">
              <Link
                href={resetHref}
                className="inline-flex h-9 items-center rounded-lg border border-[#D5DCE4] bg-white px-4 text-[13px] font-medium text-[#003F88] hover:bg-[#F7F9FB]"
              >
                清空筛选并查看全部课程
              </Link>
            </div>
          )}
          <div className="mt-5">
            <div className="text-[12px] text-[#8C96A4]">试试这些热门搜索：</div>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {hotSearches.map((word) => (
                <Link
                  key={word}
                  href={
                    view === 'list'
                      ? `/courses?q=${encodeURIComponent(word)}&view=list`
                      : `/courses?q=${encodeURIComponent(word)}`
                  }
                  className="inline-flex h-8 items-center rounded-full border border-[#D5E3F5] bg-[#F4F8FD] px-3.5 text-[12.5px] font-medium text-[#0B5CAD] hover:bg-[#EEF5FD]"
                >
                  {word}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : view === 'grid' ? (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((course) => (
            <div
              key={course.code}
              className="flex flex-col justify-between rounded-xl border border-[#E8ECF1] bg-white p-4 transition-colors hover:border-[#D5DCE4]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5 font-mono text-[12px]">
                    <span className="shrink-0 text-[#424D5C]">{course.code}</span>
                    {course.formerCodes && course.formerCodes.length > 0 && (
                      <span
                        className="truncate text-[11px] text-[#8C96A4]"
                        title={`曾用代码：${course.formerCodes.map((fc) => `${fc.code} (${fc.credits.toFixed(1)}学分)`).join(' / ')}`}
                      >
                        / {course.formerCodes.map((fc) => fc.code).join(' / ')}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 rounded bg-[#F7F9FB] px-2 py-0.5 font-mono text-[11.5px] text-[#424D5C]">
                    {course.credits.toFixed(1)} 学分
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/courses/${encodeURIComponent(course.code)}`}
                    className="text-[15px] font-semibold text-[#16202C] hover:text-[#003F88]"
                  >
                    {course.name}
                  </Link>
                  {course.matchReason && (
                    <span className="rounded bg-[#EEF5FD] px-1.5 py-0.5 text-[10.5px] font-medium text-[#003F88]">
                      {course.matchReason}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[12px] text-[#647080]">
                  {course.departmentName}
                  {course.campuses.length > 0 ? ` · ${campusText(course.campuses)}` : ''}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {course.teachers.length > 0 ? (
                    <>
                      {course.teachers.slice(0, 4).map((t) => (
                        <Link
                          key={t.id}
                          href={`/teachers/${t.id}`}
                          className="rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-2 py-0.5 text-[11.5px] text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]"
                        >
                          {t.name}
                        </Link>
                      ))}
                      {course.teachers.length > 4 && (
                        <span className="rounded-full bg-[#F7F9FB] px-2 py-0.5 font-mono text-[11px] text-[#8C96A4]">
                          +{course.teachers.length - 4} 位
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-[11.5px] text-[#8C96A4]">暂无教师记录</span>
                  )}
                </div>
                {course.topTags && course.topTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {course.topTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag.tag}
                        className="rounded-full border border-[#D5E3F5] bg-[#F4F8FD] px-2 py-0.5 text-[11px] text-[#2D5C8A]"
                      >
                        {tag.tag}
                      </span>
                    ))}
                  </div>
                )}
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
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E8ECF1] bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E8ECF1] bg-[#F7F9FB] text-[12px] text-[#647080]">
              <tr>
                <th className="min-w-[240px] px-4 py-2.5 font-medium">课程号 / 课程名</th>
                <th className="whitespace-nowrap px-4 py-2.5 font-medium">开课院系</th>
                <th className="whitespace-nowrap px-4 py-2.5 font-medium">学分</th>
                {hasCampusOptions && (
                  <th className="whitespace-nowrap px-4 py-2.5 font-medium">校区</th>
                )}
                <th className="whitespace-nowrap px-4 py-2.5 font-medium">推荐程度</th>
                <th className="whitespace-nowrap px-4 py-2.5 font-medium">评价 / 资料</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5]">
              {result.items.map((course) => {
                const matchedFormer = course.matchReason?.startsWith('曾用代码：')
                  ? course.matchReason.slice('曾用代码：'.length)
                  : null;
                const extraFormer = (course.formerCodes ?? []).filter(
                  (fc) => fc.code !== matchedFormer,
                );
                return (
                  <tr key={course.code} className="hover:bg-[#F7F9FB]">
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/courses/${encodeURIComponent(course.code)}`}
                        className="font-medium text-[#16202C] hover:text-[#003F88]"
                      >
                        <span className="mr-2 font-mono text-[12px] text-[#647080]">
                          {course.code}
                        </span>
                        {course.name}
                        {extraFormer.length > 0 && (
                          <span className="ml-2 font-mono text-[11px] font-normal text-[#8C96A4]">
                            曾用 {extraFormer.map((fc) => fc.code).join('/')}
                          </span>
                        )}
                        {course.matchReason && (
                          <span className="ml-2 inline-block whitespace-nowrap rounded bg-[#EEF5FD] px-1.5 py-0.5 text-[10.5px] font-medium text-[#003F88]">
                            {course.matchReason}
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[#647080]">
                      {course.departmentName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono">
                      {course.credits.toFixed(1)}
                    </td>
                    {hasCampusOptions && (
                      <td className="whitespace-nowrap px-4 py-2.5 text-[12.5px] text-[#647080]">
                        {campusText(course.campuses)}
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono">
                      {course.recommendAverage !== null ? (
                        <span className="font-semibold text-[#C97A00]">
                          {course.recommendAverage.toFixed(1)} / 5.0
                        </span>
                      ) : (
                        <span className="text-[12px] text-[#8C96A4]">不足 4 份</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[#647080]">
                      {course.reviewCount} 评 · {course.resourceCount} 资料
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
