import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getVoterKey } from '@/lib/security';
import { getCourseDetail } from '@/lib/queries';
import { VoteButtons } from '@/components/course-detail/VoteButtons';
import { ResourceCardActions } from '@/components/course-detail/ResourceCardActions';
import { CurriculumMappingsList } from '@/components/course-detail/CurriculumMappingsList';
import { RESOURCE_CATEGORY_LABELS, SUBMISSION_MODE_LABELS } from '@/types/domain';

export const dynamic = 'force-dynamic';

/**
 * 核心开发专属目录：src/app/courses/[code]/
 * 课程详情页占位：已接通 getCourseDetail()、五维单维度 <4 保护口径与免登录投票接口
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

  const data = await getCourseDetail(decodeURIComponent(code), voterKey);
  if (!data) {
    notFound();
  }

  const contextYear = typeof sp.year === 'string' ? Number(sp.year) : undefined;
  const contextMapping = data.curriculumMappings.find((m) => m.id === sp.mapping) ??
    data.curriculumMappings.find((m) => m.entryYear === contextYear && m.collegeCode === sp.college && !m.track);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* 左卡：课程基础档案 */}
        <section className="rounded-xl border border-[#E8ECF1] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[12.5px] font-semibold text-[#003F88]">
              {data.course.code}
            </span>
            <span className="rounded bg-[#F7F9FB] px-2 py-0.5 font-mono text-[12px] text-[#424D5C]">
              {data.course.credits.toFixed(1)} 学分
            </span>
            <span className="text-[12px] text-[#647080]">
              {data.course.departmentName}
            </span>
          </div>

          <h1 className="mt-2 font-serif text-[22px] font-bold text-[#16202C]">
            {data.course.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-[#647080]">
            <span>上课校区：{data.course.campuses.join(' / ') || '校内'}</span>
            <span>·</span>
            <span>任课教师（仅作修读背景）：</span>
            {data.course.teachers.map((t) => (
              <Link
                key={t.id}
                href={`/teachers/${t.id}`}
                className="rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-2.5 py-0.5 text-[12px] text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]"
              >
                {t.name}
              </Link>
            ))}
          </div>

          {/* 培养方案归属上下文 */}
          <div className="mt-4 rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] p-3 text-[12.5px] text-[#424D5C]">
            {contextMapping ? (
              <div>
                <span className="font-semibold text-[#003F88]">
                  {contextMapping.collegeName} {contextMapping.entryYear}级{contextMapping.track}：
                </span>
                {contextMapping.moduleName} {contextMapping.category} · 建议 {contextMapping.recommendedTerm ?? '见方案'}
                {contextMapping.changeBadge ? `（${contextMapping.changeBadge}）` : ''}
              </div>
            ) : data.curriculumMappings.length > 0 ? (
              <CurriculumMappingsList mappings={data.curriculumMappings} />
            ) : (
              <div>全校公共课程池课程</div>
            )}
          </div>
        </section>

        {/* 右卡：五维量化柱状图（单维度 <4 独立隐藏） */}
        <section className="rounded-xl border border-[#E8ECF1] bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#16202C]">
              五维量化评价（单维度 &lt;4 份隐藏）
            </h2>
            <Link
              href={`/submit?mode=review&course=${data.course.code}`}
              className="text-[12px] font-medium text-[#0B5CAD] hover:underline"
            >
              + 写评价
            </Link>
          </div>

          <div className="space-y-3">
            {data.metrics.dimensions.map((dim) => {
              const barColor =
                dim.kind === 'value'
                  ? '#F2A20C'
                  : (dim.average ?? 0) >= 3.8
                    ? '#D13D38'
                    : (dim.average ?? 0) >= 2.6
                      ? '#D96B16'
                      : '#168A5C';

              return (
                <div key={dim.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#424D5C]">{dim.label}</span>
                    {dim.hidden ? (
                      <span className="text-[11.5px] text-[#8C96A4]">
                        有效打分不足 4 份（当前 {dim.validCount} 份），暂不显示均值
                      </span>
                    ) : (
                      <span className="font-mono font-semibold text-[#16202C]">
                        {dim.average?.toFixed(1)}{' '}
                        <span className="font-normal text-[#8C96A4]">
                          ({dim.validCount}份)
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F2F5]">
                    {!dim.hidden && dim.average !== null && (
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(dim.average / 5) * 100}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 课程评价列表（兼容正文 / 文档 / 仅链接三类评价） */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-[#16202C]">
          课程评价与学习经验（{data.reviews.length}）
        </h2>
        <div className="space-y-3">
          {data.reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-xl border border-[#E8ECF1] bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F2F5] pb-2.5 text-[12.5px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#16202C]">
                    {rev.displayAuthor}
                  </span>
                  <span className="rounded bg-[#F7F9FB] px-2 py-0.5 font-mono text-[11px] text-[#647080]">
                    {rev.term}
                  </span>
                  <span className="text-[#647080]">教师：{rev.teacherNamesText}</span>
                  {rev.finalGrade && (
                    <span className="font-mono text-[#0B5CAD]">成绩 {rev.finalGrade}</span>
                  )}
                </div>
                <span className="rounded-full border border-[#E8ECF1] px-2 py-0.5 text-[11px] text-[#647080]">
                  {SUBMISSION_MODE_LABELS[rev.submissionMode]} · {rev.manuscriptCode}
                </span>
              </div>

              <div className="mt-3 text-[13.5px] leading-relaxed text-[#16202C]">
                {rev.submissionMode === 'EXTERNAL_LINK' ? (
                  <div className="rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] p-3 text-[13px]">
                    <div className="font-medium text-[#003F88]">
                      仅提供稿件链接型评价（保留公开署名）
                    </div>
                    {rev.externalContentUrl && (
                      <a
                        href={rev.externalContentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 block break-all text-[#0B5CAD] underline"
                      >
                        {rev.externalContentUrl}
                      </a>
                    )}
                    {rev.externalAccessNote && (
                      <p className="mt-1 text-[12px] text-[#424D5C]">
                        访问说明：{rev.externalAccessNote}
                      </p>
                    )}
                  </div>
                ) : rev.submissionMode === 'DOCUMENT_FILE' ? (
                  <div className="rounded-lg border border-[#F5DFB0] bg-[#FEF6E6] p-3 text-[13px]">
                    <div className="font-medium text-[#C97A00]">
                      评价文档：{rev.documentFileName ?? '课程评价附件'}
                    </div>
                    {rev.contentMarkdown && (
                      <p className="mt-1 text-[#424D5C]">{rev.contentMarkdown}</p>
                    )}
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{rev.contentMarkdown}</div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between pt-2">
                <VoteButtons
                  reviewId={rev.id}
                  initialUpvotes={rev.upvotes}
                  initialDownvotes={rev.downvotes}
                  initialMyVote={rev.myVote}
                />
                <span className="font-mono text-[11.5px] text-[#8C96A4]">
                  {rev.publishedAt ? rev.publishedAt.slice(0, 10) : ''}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 学习资料库 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[#16202C]">
            学习资料库（{data.resources.length}）
          </h2>
          <Link
            href={`/submit?mode=files&course=${data.course.code}`}
            className="text-[12.5px] font-medium text-[#0B5CAD] hover:underline"
          >
            + 分享该课资料外链
          </Link>
        </div>
        <div className="divide-y divide-[#F0F2F5] rounded-xl border border-[#E8ECF1] bg-white">
          {data.resources.length === 0 ? (
            <div className="p-5 text-[13px] text-[#647080]">暂无已发布学习资料。</div>
          ) : (
            data.resources.map((res) => (
              <div
                key={res.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[13px]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11px] text-[#647080]">
                      {RESOURCE_CATEGORY_LABELS[res.category]}
                    </span>
                    <span className="font-medium text-[#16202C]">{res.title}</span>
                    <span className="text-[12px] text-[#8C96A4]">by {res.displayAuthor}</span>
                    {res.term && (
                      <span className="font-mono text-[11.5px] text-[#8C96A4]">{res.term}</span>
                    )}
                  </div>
                  {res.accessNote && (
                    <p className="text-[12px] text-[#647080]">说明：{res.accessNote}</p>
                  )}
                </div>
                <ResourceCardActions
                  externalUrl={res.externalUrl}
                  accessCode={res.accessCode}
                />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
