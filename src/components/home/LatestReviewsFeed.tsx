import Link from 'next/link';
import { IconThumbDown, IconThumbUp } from '@tabler/icons-react';
import type { PublicReviewItem } from '@/types/domain';

/**
 * 前端包 A：src/components/home/LatestReviewsFeed.tsx
 * 任务 2 —— 首页「最新过审评价」动态块
 * 数据来源：getHomeData() 返回的 data.latestReviews（最多 6 篇已发布评价，按发布时间倒序）
 */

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

/** 粗略剥离 Markdown 符号，截取前 120 字作为摘要 */
function toPlainSummary(markdown: string | null) {
  if (!markdown) return '';
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ') // 代码块
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // 图片
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // 链接只留文字
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ') // 分隔线
    .replace(/^\s*[-*+]\s+/gm, ' ') // 无序列表前缀
    .replace(/[#>*_`~]/g, ' ') // 标题/引用/粗斜体/行内代码符号
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 120 ? `${plain.slice(0, 120)}…` : plain;
}

export function LatestReviewsFeed({ reviews }: { reviews: PublicReviewItem[] }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#16202C]">最新过审评价</h2>
        <Link
          href="/courses"
          className="text-[12.5px] font-medium text-[#0B5CAD] hover:underline"
        >
          浏览全部课程 →
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D5DCE4] bg-[#F7F9FB] px-4 py-8 text-center text-[13px] text-[#8C96A4]">
          暂无已发布评价，欢迎投出第一篇 ✍️
        </div>
      ) : (
        <div className="divide-y divide-[#F0F2F5] overflow-hidden rounded-xl border border-[#E8ECF1] bg-white">
          {reviews.map((review) => {
            const summary = toPlainSummary(review.contentMarkdown);
            const publishedDate = formatDate(review.publishedAt);
            return (
              <article key={review.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <Link
                    href={`/courses/${review.courseCode}`}
                    className="text-[13.5px] font-semibold text-[#16202C] hover:text-[#003F88]"
                  >
                    {review.courseName}
                  </Link>
                  <span className="font-mono text-[11.5px] text-[#647080]">{review.courseCode}</span>
                  <span className="rounded bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] text-[#647080]">
                    {review.term}
                  </span>
                  <span className="ml-auto text-[11.5px] text-[#8C96A4]">
                    {review.displayAuthor}
                    {publishedDate ? ` · ${publishedDate}` : ''}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-5 text-[#424D5C]">
                  {summary || '（外链型评价，正文请点击详情查看）'}
                </p>
                <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-[#647080]">
                  <span className="inline-flex items-center gap-1">
                    <IconThumbUp size={13} /> {review.upvotes}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconThumbDown size={13} /> {review.downvotes}
                  </span>
                  <Link
                    href={`/courses/${review.courseCode}`}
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
