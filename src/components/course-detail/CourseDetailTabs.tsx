'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  IconBook2,
  IconExternalLink,
  IconFileText,
  IconFilterOff,
  IconFlag,
  IconFolderOpen,
  IconLink,
  IconMessagePlus,
  IconUpload,
} from '@tabler/icons-react';
import {
  ENROLLMENT_ROLE_LABELS,
  RESOURCE_CATEGORY_LABELS,
  SOURCE_TYPE_LABELS,
  SUBMISSION_MODE_LABELS,
  type PublicResourceItem,
  type PublicReviewItem,
  type ResourceCategory,
} from '@/types/domain';
import { formatDateShanghai, isSafeDocumentUrl, isSafeHttpUrl } from '@/lib/client-utils';
import { ReviewMarkdown } from './ReviewMarkdown';
import { ReportForm } from './ReportForm';
import { ResourceCardActions } from './ResourceCardActions';
import { VoteButtons } from './VoteButtons';

interface CourseDetailTabsProps {
  courseCode: string;
  reviews: PublicReviewItem[];
  resources: PublicResourceItem[];
  defaultTab?: 'reviews' | 'files';
}

type SortMode = 'votes' | 'latest';

const CATEGORY_BADGE_STYLES: Record<ResourceCategory, string> = {
  SLIDES_SYLLABUS: 'border-[#D6E6F8] bg-[#EEF5FD] text-[#003F88]',
  STUDY_NOTES: 'border-[#BDE5D4] bg-[#E8F6EF] text-[#168A5C]',
  PAST_EXAMS: 'border-[#F5DFB0] bg-[#FEF6E6] text-[#C97A00]',
  LAB_GUIDE: 'border-[#F5CFA8] bg-[#FDF1E6] text-[#D96B16]',
  CC98_LINK: 'border-[#D5DCE4] bg-[#F7F9FB] text-[#424D5C]',
  OTHER: 'border-[#E8ECF1] bg-[#F7F9FB] text-[#647080]',
};

function splitTeachers(teacherNamesText: string): string[] {
  return teacherNamesText
    .split(/[、，,/；;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function getMiniScoreStyle(kind: 'value' | 'pressure', score: number): string {
  if (kind === 'value') {
    return 'border-[#F5DFB0] bg-[#FEF6E6] text-[#C97A00]';
  }
  if (score <= 2.5) {
    return 'border-[#BDE5D4] bg-[#E8F6EF] text-[#168A5C]';
  }
  if (score <= 3.5) {
    return 'border-[#F5CFA8] bg-[#FDF1E6] text-[#D96B16]';
  }
  return 'border-[#F5C2C0] bg-[#FCECEB] text-[#D13D38]';
}

function formatMiniScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function CourseDetailTabs({
  courseCode,
  reviews,
  resources,
  defaultTab = 'reviews',
}: CourseDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<'reviews' | 'files'>(defaultTab);
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('votes');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'ALL'>('ALL');
  const [reportReviewId, setReportReviewId] = useState<string | null>(null);
  const [reportResourceId, setReportResourceId] = useState<string | null>(null);
  const [voteOverrides, setVoteOverrides] = useState<
    Record<string, { upvotes: number; downvotes: number; myVote: 1 | -1 | 0 }>
  >({});

  const terms = useMemo(() => {
    const unique = Array.from(
      new Set(reviews.map((r) => r.term).filter((t) => Boolean(t) && t !== '未知')),
    );
    return unique.sort((a, b) => b.localeCompare(a, 'zh-CN'));
  }, [reviews]);

  const teachers = useMemo(() => {
    const set = new Set<string>();
    for (const r of reviews) {
      for (const name of splitTeachers(r.teacherNamesText)) {
        if (name && name !== '未知') {
          set.add(name);
        }
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'));
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const list = reviews.filter((r) => {
      if (selectedTerm && r.term !== selectedTerm) return false;
      if (selectedTeacher && !splitTeachers(r.teacherNamesText).includes(selectedTeacher)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'votes') {
        const voteA = voteOverrides[a.id];
        const voteB = voteOverrides[b.id];
        const netA = voteA ? voteA.upvotes - voteA.downvotes : a.netVotes;
        const netB = voteB ? voteB.upvotes - voteB.downvotes : b.netVotes;
        if (netB !== netA) return netB - netA;
      }
      const timeA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const timeB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return timeB - timeA;
    });
  }, [reviews, selectedTerm, selectedTeacher, sortMode, voteOverrides]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ResourceCategory, number> = {
      SLIDES_SYLLABUS: 0,
      STUDY_NOTES: 0,
      PAST_EXAMS: 0,
      LAB_GUIDE: 0,
      CC98_LINK: 0,
      OTHER: 0,
    };
    for (const res of resources) {
      counts[res.category] = (counts[res.category] ?? 0) + 1;
    }
    return counts;
  }, [resources]);

  const filteredResources = useMemo(() => {
    if (selectedCategory === 'ALL') return resources;
    return resources.filter((r) => r.category === selectedCategory);
  }, [resources, selectedCategory]);

  const hasReviewFilter = Boolean(selectedTerm || selectedTeacher);

  return (
    <section className="space-y-4">
      {/* 顶部双 Tab 栏 */}
      <div
        role="tablist"
        aria-label="课程内容板块切换"
        className="flex items-center gap-6 border-b border-[#E8ECF1]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reviews'}
          onClick={() => {
            setActiveTab('reviews');
            setReportResourceId(null);
          }}
          className={[
            'relative inline-flex items-center gap-2 pb-3 text-[14.5px] transition-colors',
            activeTab === 'reviews'
              ? 'font-semibold text-[#003F88]'
              : 'font-medium text-[#647080] hover:text-[#16202C]',
          ].join(' ')}
        >
          <IconBook2 size={16} />
          <span>课程评价与学习经验</span>
          <span
            className={[
              'rounded-full px-2 py-0.5 font-mono text-[11px]',
              activeTab === 'reviews'
                ? 'bg-[#EEF5FD] text-[#003F88]'
                : 'bg-[#F7F9FB] text-[#647080]',
            ].join(' ')}
          >
            {reviews.length}
          </span>
          {activeTab === 'reviews' && (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#003F88]" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'files'}
          onClick={() => {
            setActiveTab('files');
            setReportReviewId(null);
          }}
          className={[
            'relative inline-flex items-center gap-2 pb-3 text-[14.5px] transition-colors',
            activeTab === 'files'
              ? 'font-semibold text-[#003F88]'
              : 'font-medium text-[#647080] hover:text-[#16202C]',
          ].join(' ')}
        >
          <IconFolderOpen size={16} />
          <span>学习资料库</span>
          <span
            className={[
              'rounded-full px-2 py-0.5 font-mono text-[11px]',
              activeTab === 'files'
                ? 'bg-[#EEF5FD] text-[#003F88]'
                : 'bg-[#F7F9FB] text-[#647080]',
            ].join(' ')}
          >
            {resources.length}
          </span>
          {activeTab === 'files' && (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#003F88]" />
          )}
        </button>
      </div>

      {/* Tab 1: 课程评价与学习经验 */}
      {activeTab === 'reviews' ? (
        <div className="space-y-4">
          {/* 筛选与排序工具栏 */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3">
            <div className="flex flex-wrap items-center gap-2">
              {terms.length > 0 && (
                <select
                  aria-label="按修读学期筛选"
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(e.target.value)}
                  className="h-[34px] rounded-lg border border-[#D5DCE4] bg-white px-2.5 py-1.5 text-[12.5px] text-[#16202C]"
                >
                  <option value="">全部修读学期</option>
                  {terms.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}

              {teachers.length > 0 && (
                <select
                  aria-label="按任课教师筛选"
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  className="h-[34px] rounded-lg border border-[#D5DCE4] bg-white px-2.5 py-1.5 text-[12.5px] text-[#16202C]"
                >
                  <option value="">全部任课教师</option>
                  {teachers.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}

              {hasReviewFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTerm('');
                    setSelectedTeacher('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE4] bg-white px-2.5 py-1.5 text-[12px] text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]"
                >
                  <IconFilterOff size={13} />
                  <span>重置筛选（{filteredReviews.length}/{reviews.length}）</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="评价排序方式"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-[34px] rounded-lg border border-[#D5DCE4] bg-white px-2.5 py-1.5 text-[12.5px] text-[#16202C]"
              >
                <option value="votes">高赞优先</option>
                <option value="latest">最新发布</option>
              </select>
              <Link
                href={`/submit?mode=review&course=${encodeURIComponent(courseCode)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[#003F88] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
              >
                <IconMessagePlus size={14} />
                <span>写评价</span>
              </Link>
            </div>
          </div>

          {/* 评价卡片列表 */}
          {filteredReviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D5DCE4] bg-[#F7F9FB]/60 p-8 text-center">
              <p className="text-[14px] font-medium text-[#16202C]">
                {reviews.length === 0
                  ? '这门课还没有已发布的评价'
                  : '当前筛选条件下没有匹配的评价'}
              </p>
              <p className="mt-1 text-[12.5px] text-[#647080]">
                {reviews.length === 0
                  ? '写一两句修读体验就能发，无需登录。'
                  : '可以清空筛选条件，或补充一篇新评价。'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {hasReviewFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTerm('');
                      setSelectedTeacher('');
                    }}
                    className="rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
                  >
                    显示全部 {reviews.length} 篇评价
                  </button>
                )}
                <Link
                  href={`/submit?mode=review&course=${encodeURIComponent(courseCode)}`}
                  className="rounded-lg bg-[#003F88] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
                >
                  去写第一篇评价
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredReviews.map((rev) => {
                const miniRatings: Array<{ label: string; score: number; kind: 'value' | 'pressure' }> = [];
                if (rev.ratingRecommend !== null) {
                  miniRatings.push({ label: '推荐', score: rev.ratingRecommend, kind: 'value' });
                }
                if (rev.ratingGain !== null) {
                  miniRatings.push({ label: '收获', score: rev.ratingGain, kind: 'value' });
                }
                if (rev.ratingDifficulty !== null) {
                  miniRatings.push({ label: '难度', score: rev.ratingDifficulty, kind: 'pressure' });
                }
                if (rev.ratingWorkload !== null) {
                  miniRatings.push({ label: '工作量', score: rev.ratingWorkload, kind: 'pressure' });
                }
                if (rev.ratingExam !== null) {
                  miniRatings.push({ label: '考核', score: rev.ratingExam, kind: 'pressure' });
                }

                return (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[#E8ECF1] bg-white p-5 transition-colors hover:border-[#D5DCE4]"
                  >
                    {/* 评价头部元信息 */}
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F0F2F5] pb-3 text-[12.5px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#16202C]">
                          {rev.displayAuthor}
                        </span>
                        {rev.signatureMode === 'ANONYMOUS' && (
                          <span className="rounded bg-[#F7F9FB] px-1.5 py-0.5 text-[10.5px] text-[#8C96A4]">
                            匿名
                          </span>
                        )}
                        {rev.term && rev.term !== '未知' && (
                          <span className="rounded bg-[#F7F9FB] px-2 py-0.5 font-mono text-[11.5px] text-[#424D5C]">
                            {rev.term}
                          </span>
                        )}
                        {rev.teacherNamesText && rev.teacherNamesText !== '未知' && (
                          <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11.5px] text-[#424D5C]">
                            {rev.teacherNamesText}
                          </span>
                        )}
                        {rev.teachingClass && (
                          <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11.5px] text-[#647080]">
                            {rev.teachingClass}
                          </span>
                        )}
                        {(rev.campuses.length > 0 || rev.campusOther) && (
                          <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11.5px] text-[#647080]">
                            {[...rev.campuses, rev.campusOther].filter(Boolean).join('/')}
                          </span>
                        )}
                        {rev.enrollmentRole && (
                          <span className="rounded bg-[#EEF5FD] px-2 py-0.5 text-[11px] font-medium text-[#003F88]">
                            {ENROLLMENT_ROLE_LABELS[rev.enrollmentRole]}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#647080]">
                        <span className="rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-2 py-0.5 text-[11px]">
                          {SOURCE_TYPE_LABELS[rev.sourceType]}
                        </span>
                        <span className="font-mono text-[#8C96A4]">
                          {rev.manuscriptCode}
                        </span>
                      </div>
                    </div>

                    {/* 转载出处声明 */}
                    {rev.sourceType !== 'ORIGINAL' &&
                      (rev.sourceUrlOrCitation || rev.sourceAttributionNote) && (
                        <div className="mt-3 rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] px-3 py-2 text-[12px] text-[#424D5C]">
                          <span className="font-medium text-[#16202C]">转载出处：</span>
                          {isSafeHttpUrl(rev.sourceUrlOrCitation) ? (
                            <a
                              href={rev.sourceUrlOrCitation}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="break-all text-[#0B5CAD] underline"
                            >
                              {rev.sourceUrlOrCitation}
                            </a>
                          ) : (
                            <span>{rev.sourceUrlOrCitation}</span>
                          )}
                          {rev.sourceAttributionNote && (
                            <span className="ml-2 text-[#647080]">
                              （{rev.sourceAttributionNote}）
                            </span>
                          )}
                        </div>
                      )}

                    {/* 单篇五维迷你标签 */}
                    {miniRatings.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {miniRatings.map((item) => (
                          <span
                            key={item.label}
                            className={[
                              'rounded border px-2 py-0.5 font-mono text-[11px] font-medium',
                              getMiniScoreStyle(item.kind, item.score),
                            ].join(' ')}
                          >
                            {item.label} {formatMiniScore(item.score)}/5
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 单篇评价勾选的课程特征标签 */}
                    {rev.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-[#8C96A4]">课程特征</span>
                        {rev.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-2 py-0.5 text-[11px] text-[#424D5C]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 评价内容（兼容正文、仅外链、历史文档三类） */}
                    <div className="mt-3.5">
                      {rev.submissionMode === 'EXTERNAL_LINK' ? (
                        <div className="rounded-xl border border-[#D6E6F8] bg-[#EEF5FD]/70 p-4 text-[13px]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 font-semibold text-[#003F88]">
                              <IconLink size={15} />
                              <span>仅提供稿件外链型评价（保留公开署名）</span>
                            </div>
                            <span className="rounded bg-white px-2 py-0.5 text-[11px] text-[#0B5CAD] ring-1 ring-[#D6E6F8]">
                              {SUBMISSION_MODE_LABELS[rev.submissionMode]}
                            </span>
                          </div>
                          {rev.externalAccessNote && (
                            <p className="mt-2 text-[12.5px] leading-relaxed text-[#424D5C]">
                              访问说明：{rev.externalAccessNote}
                            </p>
                          )}
                          {rev.contentMarkdown && (
                            <div className="mt-2.5 border-t border-[#D6E6F8] pt-2.5">
                              <ReviewMarkdown content={rev.contentMarkdown} />
                            </div>
                          )}
                          {isSafeHttpUrl(rev.externalContentUrl) ? (
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <a
                                href={rev.externalContentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#003F88] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
                              >
                                <span>打开原评价稿件链接</span>
                                <IconExternalLink size={14} />
                              </a>
                              <span className="break-all font-mono text-[11.5px] text-[#647080]">
                                {rev.externalContentUrl}
                              </span>
                            </div>
                          ) : (
                            <p className="mt-2 text-[12px] text-[#8C96A4]">外链地址待补充</p>
                          )}
                        </div>
                      ) : rev.submissionMode === 'DOCUMENT_FILE' ? (
                        <div className="rounded-xl border border-[#F5DFB0] bg-[#FEF6E6]/70 p-4 text-[13px]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 font-semibold text-[#C97A00]">
                              <IconFileText size={15} />
                              <span>评价文档：{rev.documentFileName ?? '课程评价附件'}</span>
                            </div>
                            {isSafeDocumentUrl(rev.documentFileUrl) && (
                              <a
                                href={rev.documentFileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-[#F5DFB0] bg-white px-2.5 py-1 text-[12px] font-medium text-[#C97A00] hover:bg-[#FEF6E6]"
                              >
                                <span>查看文档</span>
                                <IconExternalLink size={13} />
                              </a>
                            )}
                          </div>
                          {rev.contentMarkdown && (
                            <div className="mt-2.5">
                              <ReviewMarkdown content={rev.contentMarkdown} />
                            </div>
                          )}
                        </div>
                      ) : rev.contentMarkdown ? (
                        <ReviewMarkdown content={rev.contentMarkdown} />
                      ) : (
                        <p className="text-[13px] text-[#8C96A4]">（该评价暂无正文内容）</p>
                      )}

                      {rev.recommendedResources && (
                        <div className="mt-3.5 rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] p-3">
                          <div className="mb-1 text-[12px] font-semibold text-[#16202C]">
                            作者附带推荐资源
                          </div>
                          <ReviewMarkdown content={rev.recommendedResources} compact />
                        </div>
                      )}
                    </div>

                    {/* 评价底部：赞踩投票、举报入口与发布时间 */}
                    <div className="mt-4 border-t border-[#F0F2F5] pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <VoteButtons
                            reviewId={rev.id}
                            initialUpvotes={voteOverrides[rev.id]?.upvotes ?? rev.upvotes}
                            initialDownvotes={voteOverrides[rev.id]?.downvotes ?? rev.downvotes}
                            initialMyVote={voteOverrides[rev.id]?.myVote ?? rev.myVote}
                            onVoteChange={(next) =>
                              setVoteOverrides((prev) => ({ ...prev, [rev.id]: next }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setReportReviewId((prev) => (prev === rev.id ? null : rev.id))
                            }
                            aria-expanded={reportReviewId === rev.id}
                            aria-label="举报这篇课程评价"
                            className={[
                              'inline-flex min-h-[32px] items-center gap-1 rounded-md border px-2 text-[11.5px] transition-colors',
                              reportReviewId === rev.id
                                ? 'border-[#C97A00]/40 bg-[#FEF6E6] font-medium text-[#C97A00]'
                                : 'border-transparent text-[#647080] hover:border-[#E8ECF1] hover:bg-[#F7F9FB] hover:text-[#D13D38]',
                            ].join(' ')}
                          >
                            <IconFlag size={13} />
                            <span>举报</span>
                          </button>
                        </div>
                        <span className="font-mono text-[11.5px] text-[#8C96A4]">
                          {rev.publishedAt ? `发布于 ${formatDateShanghai(rev.publishedAt)}` : ''}
                        </span>
                      </div>

                      {reportReviewId === rev.id && (
                        <div className="mt-3">
                          <ReportForm
                            targetType="REVIEW"
                            targetId={rev.id}
                            onClose={() => setReportReviewId(null)}
                          />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Tab 2: 学习资料库 */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={[
                  'rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors',
                  selectedCategory === 'ALL'
                    ? 'bg-[#003F88] text-white'
                    : 'border border-[#D5DCE4] bg-white text-[#424D5C] hover:text-[#16202C]',
                ].join(' ')}
              >
                全部 ({resources.length})
              </button>
              {(Object.entries(RESOURCE_CATEGORY_LABELS) as Array<[ResourceCategory, string]>).map(
                ([cat, label]) => {
                  const count = categoryCounts[cat] ?? 0;
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={[
                        'rounded-lg px-2.5 py-1 text-[12px] transition-colors',
                        active
                          ? 'bg-[#003F88] font-medium text-white'
                          : count > 0
                            ? 'border border-[#D5DCE4] bg-white font-medium text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]'
                            : 'border border-[#E8ECF1] bg-white/70 text-[#8C96A4] hover:text-[#424D5C]',
                      ].join(' ')}
                    >
                      {label} ({count})
                    </button>
                  );
                },
              )}
            </div>

            <Link
              href={`/submit?mode=files&course=${encodeURIComponent(courseCode)}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#003F88] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
            >
              <IconUpload size={14} />
              <span>分享该课资料外链</span>
            </Link>
          </div>

          {filteredResources.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D5DCE4] bg-[#F7F9FB]/60 p-8 text-center">
              <p className="text-[14px] font-medium text-[#16202C]">
                {resources.length === 0
                  ? '暂无已发布学习资料外链'
                  : `「${RESOURCE_CATEGORY_LABELS[selectedCategory as ResourceCategory]}」分类下暂无资料`}
              </p>
              <p className="mt-1 text-[12.5px] text-[#647080]">
                支持分享网盘、飞书、CC98 等链接和提取码。
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {selectedCategory !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('ALL')}
                    className="rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
                  >
                    查看全部资料 ({resources.length})
                  </button>
                )}
                <Link
                  href={`/submit?mode=files&course=${encodeURIComponent(courseCode)}`}
                  className="rounded-lg bg-[#003F88] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#00326D]"
                >
                  分享该课资料外链
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#F0F2F5] rounded-xl border border-[#E8ECF1] bg-white">
              {filteredResources.map((res) => (
                <div
                  key={res.id}
                  className="px-5 py-4 transition-colors hover:bg-[#F7F9FB]/50"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={[
                            'rounded border px-2 py-0.5 text-[11px] font-medium',
                            CATEGORY_BADGE_STYLES[res.category],
                          ].join(' ')}
                        >
                          {RESOURCE_CATEGORY_LABELS[res.category]}
                        </span>
                        <span className="min-w-0 break-words [overflow-wrap:anywhere] text-[14px] font-semibold text-[#16202C]">
                          {res.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#647080]">
                        <span>分享者：{res.displayAuthor}</span>
                        {res.term && <span className="font-mono">{res.term}</span>}
                        {res.manuscriptCode && (
                          <span className="font-mono text-[#8C96A4]">{res.manuscriptCode}</span>
                        )}
                        {res.publishedAt && (
                          <span className="font-mono text-[#8C96A4]">
                            {formatDateShanghai(res.publishedAt)}
                          </span>
                        )}
                      </div>

                      {res.accessNote && (
                        <p className="break-words [overflow-wrap:anywhere] text-[12.5px] text-[#424D5C]">
                          访问说明：{res.accessNote}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0">
                      <ResourceCardActions
                        externalUrl={res.externalUrl}
                        accessCode={res.accessCode}
                        reportOpen={reportResourceId === res.id}
                        onReport={() =>
                          setReportResourceId((prev) => (prev === res.id ? null : res.id))
                        }
                      />
                    </div>
                  </div>

                  {reportResourceId === res.id && (
                    <div className="mt-3 border-t border-[#F0F2F5] pt-3">
                      <ReportForm
                        targetType="RESOURCE"
                        targetId={res.id}
                        onClose={() => setReportResourceId(null)}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
