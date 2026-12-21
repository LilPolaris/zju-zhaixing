'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  isMinorModuleName,
  type CurriculumScope,
} from '@/lib/curriculum-scope';
import type { CurriculumResult } from '@/types/domain';

/**
 * 提取建议修读学期的主年级（兼容「大一春夏」与真实教务「一（秋冬）」「二年级起（具体学期未列）」格式，
 * 仅解析前缀主建议学期，避免「二（春夏）（主修建议三（秋冬））」被误判为大三）。
 */
function extractPrimaryGrade(recommendedTerm: string | null | undefined): string | null {
  if (!recommendedTerm) return null;
  const trimmed = recommendedTerm.trim();
  const match = /^(?:大)?([一二三四])(?:（|\(|年级|秋冬|春夏|秋|冬|春|夏|短)/.exec(
    trimmed,
  );
  return match ? `大${match[1]}` : null;
}

function formatPlanCredits(
  planCredits: string | null | undefined,
  fallbackCredits: number,
): string {
  const raw = planCredits?.trim();
  if (!raw) return `${fallbackCredits.toFixed(1)} 学分`;
  if (/^\d+(?:\.\d+)?$/.test(raw)) return `${Number(raw).toFixed(1)} 学分`;
  return raw.includes('学分') ? raw : `${raw} 学分`;
}

/**
 * 学院-年份动态培养方案树（支持主修与微辅修/辅修分视角浏览）
 */
export function CurriculumTreeView({
  data,
  initialScope = 'major',
}: {
  data: CurriculumResult;
  initialScope?: CurriculumScope;
}) {
  const collegeCode = data.selectedCollege?.code ?? '';
  const [scope, setScope] = useState<CurriculumScope>(initialScope);
  const [keyword, setKeyword] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('全部');

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope, data.selectedPlanId]);

  const handleScopeChange = (nextScope: CurriculumScope) => {
    setScope(nextScope);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextScope === 'minor') {
        url.searchParams.set('scope', 'minor');
      } else {
        url.searchParams.delete('scope');
      }
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  };

  const { majorModules, minorModules, majorCourseCount, minorCourseCount } = useMemo(() => {
    const major: CurriculumResult['modules'] = [];
    const minor: CurriculumResult['modules'] = [];
    let majorCount = 0;
    let minorCount = 0;

    for (const mod of data.modules) {
      if (isMinorModuleName(mod.name)) {
        minor.push(mod);
        minorCount += mod.courses.length;
      } else {
        major.push(mod);
        majorCount += mod.courses.length;
      }
    }

    return {
      majorModules: major,
      minorModules: minor,
      majorCourseCount: majorCount,
      minorCourseCount: minorCount,
    };
  }, [data.modules]);

  // 微辅修/辅修视角下，若单个模块内同时存在多个类别（如「微辅修」与「辅修专业（项目）」），按类别拆成清晰小节
  const scopedModules = useMemo(() => {
    if (scope === 'major') return majorModules;

    const sections: CurriculumResult['modules'] = [];
    for (const mod of minorModules) {
      const distinctCategories = [
        ...new Set(mod.courses.map((c) => c.category?.trim() || '').filter(Boolean)),
      ];
      if (distinctCategories.length >= 2) {
        for (const cat of distinctCategories) {
          sections.push({
            id: `${mod.id}::${cat}`,
            name: cat,
            creditRequirement: null,
            courses: mod.courses.filter((c) => (c.category?.trim() || '') === cat),
          });
        }
        const uncategorized = mod.courses.filter((c) => !(c.category?.trim()));
        if (uncategorized.length > 0) {
          sections.push({
            id: `${mod.id}::other`,
            name: mod.name,
            creditRequirement: null,
            courses: uncategorized,
          });
        }
      } else {
        sections.push(mod);
      }
    }
    return sections;
  }, [scope, majorModules, minorModules]);

  const hasActiveFilter = keyword.trim().length > 0 || selectedTerm !== '全部';

  const sameYearDefaultPlan = useMemo(() => {
    if (data.selectedYear === null) return null;
    return (
      data.plans.find(
        (p) =>
          p.entryYear === data.selectedYear &&
          p.id !== data.selectedPlanId &&
          !p.track,
      ) ?? null
    );
  }, [data.plans, data.selectedPlanId, data.selectedYear]);

  // 根据关键词和建议修读主年级筛选当前视角中的课程
  const filteredModules = useMemo(() => {
    const query = keyword.trim().toLowerCase();

    return scopedModules
      .map((mod) => ({
        ...mod,
        courses: mod.courses.filter((course) => {
          const matchesKeyword =
            !query ||
            course.name.toLowerCase().includes(query) ||
            course.code.toLowerCase().includes(query) ||
            (course.planCourseCode?.toLowerCase().includes(query) ?? false) ||
            (course.formerCodes?.some((fc) => fc.code.toLowerCase().includes(query)) ?? false);

          const matchesTerm =
            selectedTerm === '全部' ||
            extractPrimaryGrade(course.recommendedTerm) === selectedTerm;

          return matchesKeyword && matchesTerm;
        }),
      }))
      .filter((mod) => mod.courses.length > 0);
  }, [scopedModules, keyword, selectedTerm]);

  const buildPlanHref = (plan: CurriculumResult['plans'][number], targetScope = scope) => {
    const qs = new URLSearchParams();
    if (collegeCode) qs.set('college', collegeCode);
    qs.set('year', String(plan.entryYear));
    qs.set('plan', plan.id);
    if (targetScope === 'minor') qs.set('scope', 'minor');
    return `/curriculum?${qs.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E8ECF1] pb-4">
        <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
          {data.planTitle ?? '培养方案'}
        </h1>

        {data.modules.length > 0 && (
          <div
            role="tablist"
            aria-label="修读类型切换"
            className="inline-flex rounded-lg border border-[#D5DCE4] bg-[#F7F9FB] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'major'}
              onClick={() => handleScopeChange('major')}
              className={[
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                scope === 'major'
                  ? 'bg-[#003F88] text-white shadow-sm'
                  : 'text-[#424D5C] hover:text-[#16202C]',
              ].join(' ')}
            >
              <span>主修</span>
              <span
                className={[
                  'font-mono text-[11px]',
                  scope === 'major' ? 'text-white/80' : 'text-[#8A94A3]',
                ].join(' ')}
              >
                {majorCourseCount}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'minor'}
              onClick={() => handleScopeChange('minor')}
              className={[
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                scope === 'minor'
                  ? 'bg-[#003F88] text-white shadow-sm'
                  : 'text-[#424D5C] hover:text-[#16202C]',
              ].join(' ')}
            >
              <span>微辅修 / 辅修</span>
              <span
                className={[
                  'font-mono text-[11px]',
                  scope === 'minor' ? 'text-white/80' : 'text-[#8A94A3]',
                ].join(' ')}
              >
                {minorCourseCount}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 学院与年级联动切换器 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#647080]">学院：</span>
          {data.colleges.length > 0 ? (
            data.colleges.map((col) => (
              <Link
                key={col.code}
                href={`/curriculum?college=${encodeURIComponent(col.code)}${scope === 'minor' ? '&scope=minor' : ''}`}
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
                  href={buildPlanHref(plan)}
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

      {/* 培养方案页内过滤 */}
      {scopedModules.length > 0 && (
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E8ECF1] bg-white p-4">
          <div className="min-w-[220px] flex-1">
            <label
              htmlFor="curriculum-keyword"
              className="mb-1.5 block text-[12px] font-medium text-[#647080]"
            >
              关键词搜索
            </label>
            <input
              id="curriculum-keyword"
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="输入课程名称或课程号"
              className="w-full rounded-lg border border-[#D5DCE4] px-3 py-2 text-[13px] text-[#16202C] outline-none transition-colors placeholder:text-[#9AA3AF] focus:border-[#0B5CAD]"
            />
          </div>

          <div className="w-full sm:w-40">
            <label
              htmlFor="curriculum-term"
              className="mb-1.5 block text-[12px] font-medium text-[#647080]"
            >
              建议修读年级
            </label>
            <select
              id="curriculum-term"
              value={selectedTerm}
              onChange={(event) => setSelectedTerm(event.target.value)}
              className="w-full rounded-lg border border-[#D5DCE4] bg-white px-3 py-2 text-[13px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
            >
              <option value="全部">全部年级</option>
              <option value="大一">大一</option>
              <option value="大二">大二</option>
              <option value="大三">大三</option>
              <option value="大四">大四</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setKeyword('');
              setSelectedTerm('全部');
            }}
            className="rounded-lg border border-[#D5DCE4] px-3 py-2 text-[12px] font-medium text-[#647080] transition-colors hover:bg-[#F2F5F9]"
          >
            重置筛选
          </button>
        </div>
      )}

      {/* 动态模块树 */}
      {filteredModules.length > 0 ? (
        <div className="space-y-6">
          {filteredModules.map((mod) => (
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
                        className="flex flex-col justify-between rounded-xl border border-[#E8ECF1] bg-white p-4 transition-colors hover:border-[#0B5CAD]"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                            <span className="shrink-0 font-mono text-[12px] text-[#647080]">
                              {course.planCourseCode ?? course.code}
                            </span>
                            {course.recommendedTerm && (
                              <span className="inline-flex flex-wrap items-center rounded bg-[#EEF5FD] px-2 py-0.5 text-[11px] font-medium leading-snug text-[#003F88]">
                                {course.recommendedTerm.split('／').map((seg, idx, arr) => (
                                  <span key={`${seg}-${idx}`} className="whitespace-nowrap">
                                    {seg}
                                    {idx < arr.length - 1 ? '／' : ''}
                                  </span>
                                ))}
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
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 text-[12px] text-[#647080]">
                          <span className="whitespace-nowrap font-mono">
                            {formatPlanCredits(course.planCredits, course.credits)}
                          </span>
                          <span className="whitespace-nowrap font-mono">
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
      ) : scopedModules.length > 0 && hasActiveFilter ? (
        <div className="rounded-xl border border-dashed border-[#D8DEE7] bg-[#F7F9FB] px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#424D5C]">
            当前筛选条件下没有匹配的课程
          </p>
          <p className="mt-2 text-[13px] text-[#8A94A3]">
            可以清空关键词或切换回「全部年级」查看当前视角全部课程。
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setSelectedTerm('全部');
              }}
              className="inline-flex rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F2F5F9]"
            >
              重置筛选
            </button>
          </div>
        </div>
      ) : data.modules.length > 0 && scope === 'minor' ? (
        <div className="rounded-xl border border-dashed border-[#D8DEE7] bg-[#F7F9FB] px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#424D5C]">
            当前方案未单列微辅修或辅修课程
          </p>
          <p className="mt-2 text-[13px] text-[#8A94A3]">
            可切回「主修」查看本方案课程，或切换至同年级普通班查看微辅修要求。
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => handleScopeChange('major')}
              className="inline-flex rounded-lg bg-[#003F88] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
            >
              查看主修课程
            </button>
            {sameYearDefaultPlan && (
              <Link
                href={buildPlanHref(sameYearDefaultPlan, 'minor')}
                className="inline-flex rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F2F5F9]"
              >
                查看 {sameYearDefaultPlan.entryYear}级普通班微辅修
              </Link>
            )}
          </div>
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
