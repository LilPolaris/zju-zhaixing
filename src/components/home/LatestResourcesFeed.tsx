import Link from 'next/link';
import { IconDownload, IconExternalLink, IconFileText } from '@tabler/icons-react';
import {
  RESOURCE_CATEGORY_LABELS,
  type PublicResourceItem,
  type ResourceCategory,
} from '@/types/domain';

/**
 * 前端包 A：src/components/home/LatestResourcesFeed.tsx
 * 任务 3 —— 首页「近期新增资料」列表
 * 数据来源：getHomeData() 返回的 data.latestResources（最多 6 份已发布资料，按发布时间倒序）
 */

/** 与 src/components/course-detail/CourseDetailTabs.tsx 保持一致的分类徽标配色 */
const CATEGORY_BADGE_STYLES: Record<ResourceCategory, string> = {
  SLIDES_SYLLABUS: 'border-[#D6E6F8] bg-[#EEF5FD] text-[#003F88]',
  STUDY_NOTES: 'border-[#BDE5D4] bg-[#E8F6EF] text-[#168A5C]',
  PAST_EXAMS: 'border-[#F5DFB0] bg-[#FEF6E6] text-[#C97A00]',
  LAB_GUIDE: 'border-[#F5CFA8] bg-[#FDF1E6] text-[#D96B16]',
  CC98_LINK: 'border-[#D5DCE4] bg-[#F7F9FB] text-[#424D5C]',
  OTHER: 'border-[#E8ECF1] bg-[#F7F9FB] text-[#647080]',
};

/** 把 ISO 日期格式化为 2026/12/08 样式；空值返回空串 */
function formatDate(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function LatestResourcesFeed({ resources }: { resources: PublicResourceItem[] }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#16202C]">近期新增资料</h2>
        <Link
          href="/courses"
          className="text-[12.5px] font-medium text-[#0B5CAD] hover:underline"
        >
          浏览全部课程 →
        </Link>
      </div>

      {resources.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D5DCE4] bg-[#F7F9FB] px-4 py-8 text-center text-[13px] text-[#8C96A4]">
          暂无共享资料，欢迎分享第一份 📎
        </div>
      ) : (
        <div className="divide-y divide-[#F0F2F5] overflow-hidden rounded-xl border border-[#E8ECF1] bg-white">
          {resources.map((res) => {
            const publishedDate = formatDate(res.publishedAt);
            const courseFilesHref = `/courses/${res.courseCode}?tab=files`;
            return (
              <article key={res.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <Link
                    href={courseFilesHref}
                    className="text-[13.5px] font-semibold text-[#16202C] hover:text-[#003F88]"
                  >
                    {res.courseName}
                  </Link>
                  <span className="font-mono text-[11.5px] text-[#647080]">{res.courseCode}</span>
                  <span
                    className={[
                      'rounded border px-1.5 py-0.5 text-[11px] font-medium',
                      CATEGORY_BADGE_STYLES[res.category],
                    ].join(' ')}
                  >
                    {RESOURCE_CATEGORY_LABELS[res.category]}
                  </span>
                  {res.term && (
                    <span className="rounded bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] text-[#647080]">
                      {res.term}
                    </span>
                  )}
                  <span className="ml-auto text-[11.5px] text-[#8C96A4]">
                    {res.displayAuthor}
                    {publishedDate ? ` · ${publishedDate}` : ''}
                  </span>
                </div>

                <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] leading-5 text-[#424D5C]">
                  {res.resourceKind === 'FILE' ? (
                    <IconFileText size={14} className="shrink-0 text-[#647080]" />
                  ) : (
                    <IconExternalLink size={14} className="shrink-0 text-[#647080]" />
                  )}
                  <span className="truncate">{res.title}</span>
                </p>

                <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-[#647080]">
                  <span className="inline-flex items-center gap-1">
                    {res.resourceKind === 'FILE' ? (
                      <>
                        <IconDownload size={13} />
                        {res.downloadCount} 次下载
                      </>
                    ) : (
                      <>
                        <IconExternalLink size={13} />
                        外链资料
                      </>
                    )}
                  </span>
                  {res.accessCode && (
                    <span className="font-mono text-[11px] text-[#8C96A4]">提取码 {res.accessCode}</span>
                  )}
                  <Link
                    href={courseFilesHref}
                    className="ml-auto text-[#0B5CAD] hover:underline"
                  >
                    查看详情 →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
