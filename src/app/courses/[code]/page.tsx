import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
  IconArrowLeft,
  IconArrowRight,
  IconEdit,
  IconUpload,
} from '@tabler/icons-react';
import { getVoterKey } from '@/lib/security';
import { findCourseByAnyCode, getCourseDetail } from '@/lib/queries';
import { CurriculumMappingsList } from '@/components/course-detail/CurriculumMappingsList';
import { MetricsCard } from '@/components/course-detail/MetricsCard';
import { CourseDetailTabs } from '@/components/course-detail/CourseDetailTabs';

export const dynamic = 'force-dynamic';

function formatPlanCreditsLabel(planCredits: string | null | undefined, fallbackCredits: number): string {
  const raw = planCredits?.trim();
  if (!raw) return `${fallbackCredits.toFixed(1)} 学分`;
  if (/^\d+(?:\.\d+)?$/.test(raw)) return `${Number(raw).toFixed(1)} 学分`;
  return raw.includes('学分') ? raw : `${raw} 学分`;
}

/**
 * 核心开发专属目录：src/app/courses/[code]/
 * 课程详情页：课程基础档案、五维量化横向柱图（单维度 <4 隐藏）、先修/后续衔接、评价与资料双 Tab
 */
export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ code }, sp, voterKey] = await Promise.all([
    params,
    searchParams,
    getVoterKey(),
  ]);

  const decodedCode = decodeURIComponent(code).trim();
  const resolved = await findCourseByAnyCode(decodedCode);
  if (!resolved) {
    notFound();
  }

  // 访问历史曾用代码或非规范大小写代码时，保留查询参数自动跳转至主课程页
  if (resolved.code !== decodedCode) {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(sp)) {
      if (typeof value === 'string') {
        qs.append(key, value);
      } else if (Array.isArray(value)) {
        for (const item of value) qs.append(key, item);
      }
    }
    const suffix = qs.toString();
    redirect(`/courses/${encodeURIComponent(resolved.code)}${suffix ? `?${suffix}` : ''}`);
  }

  const data = await getCourseDetail(resolved.code, voterKey);
  if (!data) {
    notFound();
  }

  const formerCodes = data.course.codes.filter((item) => !item.isPrimary);
  const creditValues = data.course.codes.map((item) => item.credits);
  const minCredit = Math.min(...creditValues);
  const maxCredit = Math.max(...creditValues);

  const contextCollege = typeof sp.college === 'string' ? sp.college : undefined;
  const contextYear = typeof sp.year === 'string' && sp.year ? Number(sp.year) : undefined;
  const contextMappingId = typeof sp.mapping === 'string' ? sp.mapping : undefined;
  const defaultTab = sp.tab === 'files' ? 'files' : 'reviews';

  const contextMapping =
    (contextMappingId
      ? data.curriculumMappings.find((m) => m.id === contextMappingId)
      : undefined) ??
    (contextYear && contextCollege
      ? data.curriculumMappings.find(
          (m) => m.entryYear === contextYear && m.collegeCode === contextCollege && !m.track,
        ) ??
        data.curriculumMappings.find(
          (m) => m.entryYear === contextYear && m.collegeCode === contextCollege,
        )
      : undefined);

  const otherMappings = contextMapping
    ? data.curriculumMappings.filter((m) => m.id !== contextMapping.id)
    : [];

  const backCollege = contextMapping?.collegeCode ?? contextCollege;
  const backYear = contextMapping?.entryYear ?? contextYear;
  const backPlanId = contextMapping?.planId;
  const backParams = new URLSearchParams();
  if (backCollege) backParams.set('college', backCollege);
  if (backYear) backParams.set('year', String(backYear));
  if (backPlanId) backParams.set('plan', backPlanId);
  const backQuery = backParams.toString();

  const backHref =
    contextCollege || contextYear || contextMapping
      ? `/curriculum${backQuery ? `?${backQuery}` : ''}`
      : '/courses';

  const backLabel =
    contextCollege || contextYear || contextMapping
      ? '返回培养方案'
      : '返回全部课程';

  return (
    <div className="space-y-6">
      {/* 顶部面包屑 */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-[#424D5C] transition-colors hover:bg-[#F7F9FB] hover:text-[#003F88]"
        >
          <IconArrowLeft size={14} />
          <span>{backLabel}</span>
        </Link>
        <span className="font-mono text-[11.5px] text-[#8C96A4]">
          免登录公开档案 · 同课新旧代码合并归档
        </span>
      </div>

      {/* 上半区双卡片：左课程基础档案 + 右五维量化评价 */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-xl border border-[#E8ECF1] bg-white p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[12px] font-semibold tracking-wider text-[#0B5CAD]">
                COURSE ARCHIVE / {data.course.code}
              </span>
              {contextMapping && (
                <span className="rounded-full border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-0.5 text-[11px] font-medium text-[#003F88]">
                  {contextMapping.collegeName} {contextMapping.entryYear}级{contextMapping.track}
                </span>
              )}
            </div>

            {formerCodes.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-[#647080]">
                {data.course.hasCreditChange ? (
                  <>
                    <span className="font-sans text-[#424D5C]">历年代码与学分：</span>
                    {data.course.codes.map((variant, idx) => (
                      <span
                        key={variant.code}
                        className={[
                          'rounded px-1.5 py-0.5',
                          variant.isPrimary
                            ? 'bg-[#EEF5FD] font-semibold text-[#003F88]'
                            : 'bg-[#F7F9FB] text-[#647080] ring-1 ring-[#E8ECF1]',
                        ].join(' ')}
                      >
                        {variant.code} ({variant.credits.toFixed(1)}学分{idx === 0 ? '·现行' : ''})
                      </span>
                    ))}
                  </>
                ) : (
                  <>
                    <span className="font-sans text-[#647080]">曾用代码：</span>
                    {formerCodes.map((variant) => (
                      <span
                        key={variant.code}
                        className="rounded bg-[#F7F9FB] px-1.5 py-0.5 text-[#424D5C] ring-1 ring-[#E8ECF1]"
                      >
                        {variant.code}
                      </span>
                    ))}
                  </>
                )}
              </div>
            )}

            <h1 className="mt-2 font-serif text-[23px] font-bold leading-snug text-[#16202C]">
              {data.course.name}
            </h1>
            {data.course.englishName && (
              <p className="mt-0.5 text-[12.5px] text-[#647080]">
                {data.course.englishName}
              </p>
            )}

            {data.course.description && (
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#424D5C]">
                {data.course.description}
              </p>
            )}

            {/* 3 格基础属性条 */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#F0F2F5] bg-[#F7F9FB] p-3.5 sm:grid-cols-3">
              <div>
                <div className="text-[11px] text-[#647080]">
                  {contextMapping?.planCredits ? '本方案学分' : '学分'}
                </div>
                <div className="mt-0.5 font-mono text-[14.5px] font-semibold text-[#16202C]">
                  {contextMapping?.planCredits
                    ? formatPlanCreditsLabel(contextMapping.planCredits, data.course.credits)
                    : `${data.course.credits.toFixed(1)} 学分`}
                </div>
                {contextMapping?.planCredits &&
                /^\d+(?:\.\d+)?$/.test(contextMapping.planCredits.trim()) &&
                Number(contextMapping.planCredits.trim()) !== data.course.credits ? (
                  <div className="mt-0.5 font-mono text-[11px] text-[#647080]">
                    现行 {data.course.credits.toFixed(1)} 学分
                  </div>
                ) : !contextMapping?.planCredits && data.course.hasCreditChange ? (
                  <div className="mt-0.5 font-mono text-[11px] text-[#647080]">
                    历年 {minCredit.toFixed(1)}–{maxCredit.toFixed(1)} 学分
                  </div>
                ) : null}
              </div>
              <div>
                <div className="text-[11px] text-[#647080]">开课院系</div>
                <div className="mt-0.5 text-[13px] font-medium text-[#16202C]">
                  {data.course.departmentName || '暂无记录'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#647080]">上课校区</div>
                <div className="mt-0.5 text-[13px] font-medium text-[#16202C]">
                  {data.course.campuses.length > 0
                    ? data.course.campuses.join(' / ')
                    : '暂无记录'}
                </div>
              </div>
            </div>

            {/* 已发布评价的高频课程特征标签 */}
            {data.topTags.length > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="font-medium text-[#424D5C]">课程特征标签</span>
                  <span className="text-[11.5px] text-[#8C96A4]">
                    来自已发布评价的高频勾选
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.topTags.map(({ tag, count }) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F5DFB0] bg-[#FEF6E6] px-2.5 py-0.5 text-[12px] font-medium text-[#C97A00]"
                    >
                      <span>{tag}</span>
                      <span className="font-mono text-[11px] opacity-80">· {count}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 任课教师标签（仅作修读背景，不设个人评分） */}
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="font-medium text-[#424D5C]">历任任课教师</span>
                <span className="text-[11.5px] text-[#8C96A4]">
                  仅作修读背景参考，不设教师个人评分
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {data.course.teachers.length > 0 ? (
                  data.course.teachers.map((t) => (
                    <Link
                      key={t.id}
                      href={`/teachers/${t.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-3 py-1 text-[12.5px] font-medium text-[#16202C] transition-colors hover:border-[#0B5CAD] hover:bg-[#EEF5FD] hover:text-[#003F88]"
                    >
                      <span>{t.name}</span>
                      <span className="text-[11px] text-[#8C96A4]">↗</span>
                    </Link>
                  ))
                ) : (
                  <span className="rounded-full border border-dashed border-[#D5DCE4] bg-[#F7F9FB] px-3 py-1 text-[12px] text-[#8C96A4]">
                    暂无记录
                  </span>
                )}
              </div>
            </div>

            {/* 培养方案归属上下文 */}
            <div className="mt-4 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5 text-[12.5px] text-[#424D5C]">
              {contextMapping ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="rounded bg-[#003F88] px-2 py-0.5 text-[11px] font-medium text-white">
                      当前方案上下文
                    </span>
                    <span className="font-semibold text-[#16202C]">
                      {contextMapping.collegeName} {contextMapping.entryYear}级
                      {contextMapping.track}
                    </span>
                    {contextMapping.courseCode && (
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#0B5CAD] ring-1 ring-[#D6E6F8]">
                        {contextMapping.courseCode}
                      </span>
                    )}
                    <span>·</span>
                    <span>{contextMapping.moduleName}</span>
                    {contextMapping.category && (
                      <span className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#647080] ring-1 ring-[#E8ECF1]">
                        {contextMapping.category}
                      </span>
                    )}
                    <span>· 建议 {contextMapping.recommendedTerm ?? '见方案'}</span>
                    {contextMapping.changeBadge && (
                      <span className="rounded border border-[#F5DFB0] bg-[#FEF6E6] px-1.5 py-0.5 text-[11px] font-medium text-[#C97A00]">
                        {contextMapping.changeBadge}
                      </span>
                    )}
                  </div>
                  {otherMappings.length > 0 && (
                    <div className="border-t border-[#E8ECF1] pt-2">
                      <CurriculumMappingsList
                        mappings={otherMappings}
                        title={`其余年级培养方案安排（共 ${otherMappings.length} 条）`}
                        previewCount={0}
                      />
                    </div>
                  )}
                </div>
              ) : data.curriculumMappings.length > 0 ? (
                <CurriculumMappingsList mappings={data.curriculumMappings} previewCount={4} />
              ) : (
                <div className="text-[#647080]">
                  全校公共课程池课程（暂未挂载至具体院系培养方案模块）
                </div>
              )}
            </div>
          </div>

          {/* 快捷投稿操作 */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#F0F2F5] pt-4">
            <Link
              href={`/submit?mode=review&course=${encodeURIComponent(data.course.code)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#00326D]"
            >
              <IconEdit size={15} />
              <span>写课程评价</span>
            </Link>
            <Link
              href={`/submit?mode=files&course=${encodeURIComponent(data.course.code)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-4 text-[13px] font-medium text-[#16202C] transition-colors hover:bg-[#F7F9FB]"
            >
              <IconUpload size={15} />
              <span>分享资料外链</span>
            </Link>
          </div>
        </section>

        {/* 右卡：五维量化柱状图 */}
        <div className="lg:col-span-5">
          <MetricsCard
            dimensions={data.metrics.dimensions}
            reviewCount={data.reviews.length}
            courseCode={data.course.code}
            hasCreditChange={data.course.hasCreditChange}
          />
        </div>
      </div>

      {/* 中部先修与后续课程关联条 */}
      {(data.prerequisites.length > 0 || data.followUps.length > 0) && (
        <section
          aria-label="先修与后续课程衔接"
          className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E8ECF1] bg-white p-3.5"
        >
          {data.prerequisites.map((pre) => (
            <Link
              key={`pre-${pre.code}`}
              href={`/courses/${encodeURIComponent(pre.code)}`}
              title={pre.note ?? undefined}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BDE5D4] bg-[#E8F6EF] px-3 py-1 text-[12px] font-medium text-[#168A5C] transition-colors hover:bg-[#D7F0E4]"
            >
              <IconArrowLeft size={13} />
              <span>建议先修：{pre.name}</span>
              <span className="font-mono text-[11px] opacity-80">{pre.code}</span>
            </Link>
          ))}
          {data.followUps.map((next) => (
            <Link
              key={`next-${next.code}`}
              href={`/courses/${encodeURIComponent(next.code)}`}
              title={next.note ?? undefined}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E6F8] bg-[#EEF5FD] px-3 py-1 text-[12px] font-medium text-[#003F88] transition-colors hover:bg-[#DCEBFA]"
            >
              <IconArrowRight size={13} />
              <span>后续关联：{next.name}</span>
              <span className="font-mono text-[11px] opacity-80">{next.code}</span>
            </Link>
          ))}
        </section>
      )}

      {/* 下半区双 Tab 主内容区 */}
      <CourseDetailTabs
        courseCode={data.course.code}
        reviews={data.reviews}
        resources={data.resources}
        defaultTab={defaultTab}
      />
    </div>
  );
}
