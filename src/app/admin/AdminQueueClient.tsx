'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDateShanghai, isSafeHttpUrl } from '@/lib/client-utils';
import {
  ENROLLMENT_ROLE_LABELS,
  FEEDBACK_CATEGORY_LABELS,
  REPORT_REASON_LABELS,
  RESOURCE_CATEGORY_LABELS,
  REVIEW_STATUS_LABELS,
  SIGNATURE_MODE_LABELS,
  SOURCE_TYPE_LABELS,
  SUBMISSION_MODE_LABELS,
  type EnrollmentRole,
  type FeedbackCategory,
  type ReportReason,
  type ResourceCategory,
  type ReviewStatus,
  type SignatureMode,
  type SourceType,
  type SubmissionMode,
} from '@/types/domain';

export interface AdminReportDetail {
  id: string;
  reason: string;
  detail: string | null;
  createdAt: string;
}

export interface AdminReviewItem {
  id: string;
  manuscriptCode: string;
  courseCode: string;
  courseName: string;
  term: string;
  teacherNamesText: string;
  teachingClass: string | null;
  campuses: string[];
  campusOther: string | null;
  enrollmentRole: string | null;
  enrollmentRoleOther: string | null;
  signatureMode: string;
  displayAuthor: string | null;
  rewardEligible: boolean;
  internalName: string | null;
  internalStudentId: string | null;
  internalContact: string | null;
  submissionMode: string;
  contentMarkdown: string | null;
  externalContentUrl: string | null;
  externalAccessNote: string | null;
  recommendedResources: string | null;
  tags: string[];
  ratingRecommend: number | null;
  ratingDifficulty: number | null;
  ratingWorkload: number | null;
  ratingExam: number | null;
  ratingGain: number | null;
  sourceType: string;
  sourceUrlOrCitation: string | null;
  sourceAttributionNote: string | null;
  internalNote: string | null;
  status: string;
  revisionCount: number;
  reportCount: number;
  reports: AdminReportDetail[];
  reviewComment: string | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface AdminResourceItem {
  id: string;
  manuscriptCode: string | null;
  courseCode: string;
  courseName: string;
  title: string;
  category: string;
  term: string | null;
  externalUrl: string | null;
  accessCode: string | null;
  accessNote: string | null;
  signatureMode: string;
  displayAuthor: string | null;
  rewardEligible: boolean;
  internalName: string | null;
  internalStudentId: string | null;
  internalContact: string | null;
  status: string;
  revisionCount: number;
  reportCount: number;
  reports: AdminReportDetail[];
  reviewComment: string | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface AdminFeedbackItem {
  id: string;
  ticketId: string;
  category: string;
  content: string;
  reference: string | null;
  contact: string | null;
  createdAt: string;
}

interface Props {
  lookupCode?: string;
  reviews: AdminReviewItem[];
  resources: AdminResourceItem[];
  feedbacks?: AdminFeedbackItem[];
}

export function AdminQueueClient({
  lookupCode = '',
  reviews,
  resources,
  feedbacks = [],
}: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<'QUEUE' | 'REPORTED' | 'REVISION' | 'PUBLISHED' | 'FEEDBACK'>(
    lookupCode ? 'PUBLISHED' : 'QUEUE',
  );
  const [resolveNotes, setResolveNotes] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState(lookupCode);
  const [directCode, setDirectCode] = useState(lookupCode);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [returnTargetId, setReturnTargetId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [draft, setDraft] = useState<{
    title?: string;
    contentMarkdown?: string;
    externalUrl?: string;
    accessCode?: string;
    accessNote?: string;
  }>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesStatus = (status: string, reportCount: number) =>
    filter === 'QUEUE'
      ? status === 'PENDING' || status === 'STAGED'
      : filter === 'REPORTED'
        ? reportCount > 0
        : filter === 'REVISION'
          ? status === 'NEEDS_REVISION'
          : status === 'PUBLISHED';

  const visibleReviews = reviews.filter((r) => {
    if (lookupCode && r.manuscriptCode.toUpperCase() === lookupCode) return true;
    if (!matchesStatus(r.status, r.reportCount)) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      r.manuscriptCode,
      r.courseCode,
      r.courseName,
      r.term,
      r.teacherNamesText,
      r.displayAuthor,
      r.internalName,
      r.internalStudentId,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const visibleResources = resources.filter((r) => {
    if (lookupCode && (r.manuscriptCode ?? '').toUpperCase() === lookupCode) return true;
    if (!matchesStatus(r.status, r.reportCount)) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      r.manuscriptCode,
      r.courseCode,
      r.courseName,
      r.title,
      r.term,
      r.displayAuthor,
      r.internalName,
      r.internalStudentId,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const submitAction = async (payload: Record<string, unknown>, itemId: string) => {
    setBusyId(itemId);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '操作失败' });
        return;
      }
      setFeedback({ type: 'ok', text: json.message || '操作成功' });
      setEditingId(null);
      setReturnTargetId(null);
      setReturnReason('');
      router.refresh();
    } catch {
      setFeedback({ type: 'err', text: '网络请求失败，请稍后重试' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] p-1 text-[13px]">
          <button
            type="button"
            onClick={() => setFilter('QUEUE')}
            className={[
              'rounded-md px-3 py-1.5 font-medium transition-colors',
              filter === 'QUEUE'
                ? 'bg-white text-[#003F88] shadow-xs'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            待审核 / 待发布（
            {reviews.filter((r) => r.status === 'PENDING' || r.status === 'STAGED').length +
              resources.filter((r) => r.status === 'PENDING' || r.status === 'STAGED').length}
            ）
          </button>
          <button
            type="button"
            onClick={() => setFilter('REVISION')}
            className={[
              'rounded-md px-3 py-1.5 font-medium transition-colors',
              filter === 'REVISION'
                ? 'bg-white text-[#003F88] shadow-xs'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            退回修改中（
            {reviews.filter((r) => r.status === 'NEEDS_REVISION').length +
              resources.filter((r) => r.status === 'NEEDS_REVISION').length}
            ）
          </button>
          <button
            type="button"
            onClick={() => setFilter('REPORTED')}
            className={[
              'rounded-md px-3 py-1.5 font-medium transition-colors',
              filter === 'REPORTED'
                ? 'bg-white text-[#D13D38] shadow-xs'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            被举报待核（
            {reviews.filter((r) => r.reportCount > 0).length +
              resources.filter((r) => r.reportCount > 0).length}
            ）
          </button>
          <button
            type="button"
            onClick={() => setFilter('PUBLISHED')}
            className={[
              'rounded-md px-3 py-1.5 font-medium transition-colors',
              filter === 'PUBLISHED'
                ? 'bg-white text-[#003F88] shadow-xs'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            已发布管理（
            {reviews.filter((r) => r.status === 'PUBLISHED').length +
              resources.filter((r) => r.status === 'PUBLISHED').length}
            ）
          </button>
          <button
            type="button"
            onClick={() => setFilter('FEEDBACK')}
            className={[
              'rounded-md px-3 py-1.5 font-medium transition-colors',
              filter === 'FEEDBACK'
                ? 'bg-white text-[#D13D38] shadow-xs'
                : feedbacks.length > 0
                  ? 'font-semibold text-[#D13D38] hover:text-[#B42318]'
                  : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            站内反馈 / 投诉（{feedbacks.length}）
          </button>
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="当前页筛选：稿号 / 课程 / 署名"
          aria-label="筛选后台稿件"
          className="h-9 w-full max-w-[240px] rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#16202C] outline-none placeholder:text-[#8C96A4] focus:border-[#0B5CAD]"
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = directCode.trim().toUpperCase();
            router.push(code ? `/admin?code=${encodeURIComponent(code)}` : '/admin');
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            value={directCode}
            onChange={(e) => setDirectCode(e.target.value)}
            placeholder="按稿号全库直达（如 ZX-2026-0001）"
            aria-label="按稿号全库直达"
            className="h-9 w-[230px] rounded-lg border border-[#D5DCE4] bg-white px-3 font-mono text-[12px] text-[#16202C] outline-none placeholder:text-[#8C96A4] focus:border-[#0B5CAD]"
          />
          <button
            type="submit"
            className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
          >
            直达旧稿
          </button>
          {lookupCode && (
            <button
              type="button"
              onClick={() => {
                setDirectCode('');
                setSearchQuery('');
                router.push('/admin');
              }}
              className="h-9 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6] px-2.5 text-[12px] text-[#9A5B00]"
            >
              清除定位
            </button>
          )}
        </form>

        {feedback && (
          <div
            className={[
              'rounded-lg border px-3 py-1.5 text-[12.5px]',
              feedback.type === 'ok'
                ? 'border-[#168A5C]/30 bg-[#E8F6EF] text-[#168A5C]'
                : 'border-[#D13D38]/30 bg-[#FCECEB] text-[#D13D38]',
            ].join(' ')}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {feedbacks.length > 0 && filter !== 'FEEDBACK' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F5C2C0] bg-[#FCECEB]/80 px-4 py-3 text-[13px] text-[#A82723]">
          <span>
            收到 <strong>{feedbacks.length}</strong> 条来自「关于页」的待处理反馈 / 投诉（含课程勘误、版权投诉或隐私删除申请）。
          </span>
          <button
            type="button"
            onClick={() => setFilter('FEEDBACK')}
            className="rounded-lg bg-[#D13D38] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#B42318]"
          >
            立即查看处理 →
          </button>
        </div>
      )}

      {filter === 'FEEDBACK' ? (
        <section className="rounded-xl border border-[#E8ECF1] bg-white">
          <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
            <h2 className="text-[15px] font-semibold text-[#16202C]">
              站内反馈 / 投诉收件箱（{feedbacks.length}）
            </h2>
            <span className="text-[12px] text-[#647080]">
              来自前台「关于页」在线表单，处理完成后点击结案并记入审计日志
            </span>
          </div>

          <div className="divide-y divide-[#F0F2F5]">
            {feedbacks.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-[#8C96A4]">
                当前没有待处理的站内反馈或投诉。
              </div>
            ) : (
              feedbacks.map((fb) => {
                const matchedCode = fb.reference?.match(/ZX-(?:FILE-)?\d{4}-\d{4}/i)?.[0];
                return (
                  <div key={fb.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[12.5px] font-bold text-[#003F88]">
                          {fb.ticketId}
                        </span>
                        <span
                          className={[
                            'rounded-full border px-2 py-0.5 text-[11px] font-medium',
                            fb.category === 'COPYRIGHT_COMPLAINT' ||
                            fb.category === 'PRIVACY_DELETE'
                              ? 'border-[#F5C2C0] bg-[#FCECEB] text-[#D13D38]'
                              : 'border-[#D6E6F8] bg-[#EEF5FD] text-[#003F88]',
                          ].join(' ')}
                        >
                          {FEEDBACK_CATEGORY_LABELS[fb.category as FeedbackCategory] ??
                            fb.category}
                        </span>
                        <span className="font-mono text-[11.5px] text-[#8C96A4]">
                          {formatDateShanghai(fb.createdAt)}
                        </span>
                      </div>
                      {matchedCode && (
                        <button
                          type="button"
                          onClick={() => {
                            const code = matchedCode.toUpperCase();
                            setDirectCode(code);
                            setSearchQuery(code);
                            setFilter('PUBLISHED');
                            router.push(`/admin?code=${encodeURIComponent(code)}`);
                          }}
                          className="rounded-md border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#003F88] hover:bg-[#D6E6F8]"
                        >
                          直达稿号 {matchedCode.toUpperCase()}
                        </button>
                      )}
                    </div>

                    {fb.reference && (
                      <div className="break-all text-[12.5px] text-[#424D5C]">
                        <span className="font-medium text-[#16202C]">涉及对象 / 链接：</span>
                        {fb.reference}
                      </div>
                    )}

                    <div className="whitespace-pre-wrap break-words rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] p-3 text-[13px] leading-relaxed text-[#16202C]">
                      {fb.content}
                    </div>

                    <div className="text-[12px] text-[#424D5C]">
                      <span className="font-medium text-[#16202C]">
                        提交人联系方式（仅后台可见）：
                      </span>
                      {fb.contact || '未留联系方式'}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={resolveNotes[fb.id] ?? ''}
                        onChange={(e) =>
                          setResolveNotes((prev) => ({ ...prev, [fb.id]: e.target.value }))
                        }
                        placeholder="选填处理备注（将记录至审计日志，如：已下架对应稿件 / 已勘误学分）"
                        className="h-8 min-w-[240px] flex-1 rounded-md border border-[#D5DCE4] bg-white px-2.5 text-[12.5px]"
                      />
                      <button
                        type="button"
                        disabled={busyId === fb.id}
                        onClick={() =>
                          submitAction(
                            {
                              kind: 'FEEDBACK',
                              id: fb.id,
                              action: 'RESOLVE',
                              reason: (resolveNotes[fb.id] ?? '').trim() || undefined,
                            },
                            fb.id,
                          )
                        }
                        className="h-8 rounded-lg bg-[#168A5C] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#12734C] disabled:opacity-60"
                      >
                        标记已处理（结案）
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      ) : (
        <>
      {/* 课程评价审核列表 */}
      <section className="rounded-xl border border-[#E8ECF1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            课程评价（{visibleReviews.length}）
          </h2>
          <span className="text-[12px] text-[#647080]">
            支持审阅全文、行内微调/原编号修订、发布与退回
          </span>
        </div>

        <div className="divide-y divide-[#F0F2F5]">
          {visibleReviews.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#647080]">
              当前视图下暂无课程评价。
            </div>
          ) : (
            visibleReviews.map((item) => {
              const isEditing = editingId === item.id;
              const isReturning = returnTargetId === item.id;
              const internalInfo = [
                item.internalName,
                item.internalStudentId,
                item.internalContact,
              ]
                .filter(Boolean)
                .join(' / ');

              return (
                <div key={item.id} className="space-y-3 px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[12px] font-semibold text-[#003F88]">
                          {item.manuscriptCode}
                        </span>
                        <span className="rounded-full border border-[#F5DFB0] bg-[#FEF6E6] px-2 py-0.5 text-[11px] font-medium text-[#C97A00]">
                          {REVIEW_STATUS_LABELS[item.status as ReviewStatus] ?? item.status}
                          {item.revisionCount > 0 ? ` · v${item.revisionCount + 1}` : ''}
                        </span>
                        {item.reportCount > 0 && (
                          <span className="rounded-full border border-[#F5C2C0] bg-[#FCECEB] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D13D38]">
                            被举报 {item.reportCount} 次
                          </span>
                        )}
                        <span className="font-medium text-[#16202C]">
                          {item.courseCode} {item.courseName}
                        </span>
                        <span className="font-mono text-[11.5px] text-[#8C96A4]">
                          {item.term} · {item.teacherNamesText}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-[12px] text-[#647080]">
                        <span>
                          署名：{SIGNATURE_MODE_LABELS[item.signatureMode as SignatureMode] ?? item.signatureMode}
                          {item.displayAuthor ? `（${item.displayAuthor}）` : ''}
                          {item.rewardEligible ? ' [可发奖]' : ' [免发奖]'}
                        </span>
                        <span>
                          形态：{SUBMISSION_MODE_LABELS[item.submissionMode as SubmissionMode] ?? item.submissionMode}
                        </span>
                        <span className="text-[#424D5C]">
                          内部核对（仅后台可见）：{internalInfo || '未填'}
                          {item.rewardEligible && !item.internalStudentId && (
                            <span className="ml-1.5 rounded bg-[#FEF6E6] px-1.5 py-0.5 text-[11px] font-medium text-[#C97A00]">
                              缺学号待补核
                            </span>
                          )}
                        </span>
                      </div>
                      {/* 前台公开扩展字段与转载/评分预览 */}
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-[#647080]">
                        <span>
                          来源：{SOURCE_TYPE_LABELS[item.sourceType as SourceType] ?? item.sourceType}
                        </span>
                        {item.teachingClass && <span>教学班：{item.teachingClass}</span>}
                        {(item.campuses.length > 0 || item.campusOther) && (
                          <span>
                            校区：
                            {[
                              ...item.campuses,
                              item.campusOther ? `其他：${item.campusOther}` : '',
                            ]
                              .filter(Boolean)
                              .join(' / ')}
                          </span>
                        )}
                        {item.enrollmentRole && (
                          <span>
                            修读身份：
                            {ENROLLMENT_ROLE_LABELS[item.enrollmentRole as EnrollmentRole] ??
                              item.enrollmentRole}
                            {item.enrollmentRoleOther ? `（${item.enrollmentRoleOther}）` : ''}
                          </span>
                        )}
                        {[
                          item.ratingRecommend != null ? `推荐 ${item.ratingRecommend}` : null,
                          item.ratingGain != null ? `收获 ${item.ratingGain}` : null,
                          item.ratingDifficulty != null ? `难度 ${item.ratingDifficulty}` : null,
                          item.ratingWorkload != null ? `作业 ${item.ratingWorkload}` : null,
                          item.ratingExam != null ? `考核 ${item.ratingExam}` : null,
                        ].filter(Boolean).length > 0 && (
                          <span className="font-mono text-[#424D5C]">
                            评分：
                            {[
                              item.ratingRecommend != null ? `推荐${item.ratingRecommend}` : null,
                              item.ratingGain != null ? `收获${item.ratingGain}` : null,
                              item.ratingDifficulty != null ? `难度${item.ratingDifficulty}` : null,
                              item.ratingWorkload != null ? `作业${item.ratingWorkload}` : null,
                              item.ratingExam != null ? `考核${item.ratingExam}` : null,
                            ]
                              .filter(Boolean)
                              .join(' / ')}
                          </span>
                        )}
                        {item.tags.length > 0 && (
                          <span>标签：{item.tags.join('、')}</span>
                        )}
                      </div>
                      {(item.sourceUrlOrCitation || item.sourceAttributionNote) && (
                        <div className="rounded-md border border-[#E8ECF1] bg-[#F7F9FB] px-2.5 py-1.5 text-[12px] text-[#424D5C]">
                          {item.sourceUrlOrCitation && (
                            <div className="break-all">
                              <span className="font-medium text-[#16202C]">转载出处/链接：</span>
                              {isSafeHttpUrl(item.sourceUrlOrCitation) ? (
                                <a
                                  href={item.sourceUrlOrCitation}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#0B5CAD] underline"
                                >
                                  {item.sourceUrlOrCitation}
                                </a>
                              ) : (
                                item.sourceUrlOrCitation
                              )}
                            </div>
                          )}
                          {item.sourceAttributionNote && (
                            <div className="break-words">
                              <span className="font-medium text-[#16202C]">原作者与署名说明：</span>
                              {item.sourceAttributionNote}
                            </div>
                          )}
                        </div>
                      )}
                      {item.internalNote && (
                        <div className="rounded-md border border-[#D6E6F8] bg-[#EEF5FD]/70 px-2.5 py-1.5 text-[12px] text-[#003F88]">
                          <span className="font-semibold">作者给编委会的内部备注（仅后台可见）：</span>
                          <span className="break-words">{item.internalNote}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {item.reports.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-[#F5C2C0] bg-[#FCECEB]/70 px-3 py-2 text-[12px] text-[#A82723]">
                      <div className="font-semibold">
                        访客举报明细（共 {item.reportCount} 条，仅标记排队，由管理员决定是否下架）：
                      </div>
                      {item.reports.map((rep) => (
                        <div key={rep.id}>
                          • {REPORT_REASON_LABELS[rep.reason as ReportReason] ?? rep.reason}
                          {rep.detail ? `：${rep.detail}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {item.reviewComment && (
                    <div className="rounded-lg border border-[#F5DFB0] bg-[#FEF6E6] px-3 py-2 text-[12px] text-[#9A5B00]">
                      上次退回意见：{item.reviewComment}
                    </div>
                  )}

                  {/* 正文 / 外链内容预览或行内编辑 */}
                  {isEditing ? (
                    <div className="space-y-2.5 rounded-lg border border-[#D6E6F8] bg-[#F7F9FB] p-3.5">
                      {item.submissionMode === 'INLINE_TEXT' ? (
                        <label className="block space-y-1 text-[12.5px]">
                          <span className="font-medium text-[#16202C]">
                            编辑评价正文（沿用原稿号 {item.manuscriptCode}）
                          </span>
                          <textarea
                            rows={6}
                            value={draft.contentMarkdown ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, contentMarkdown: e.target.value }))
                            }
                            className="w-full rounded-lg border border-[#D5DCE4] bg-white p-2.5 text-[13px]"
                          />
                        </label>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="block space-y-1 text-[12.5px]">
                            <span className="font-medium text-[#16202C]">稿件外链地址</span>
                            <input
                              type="url"
                              value={draft.externalUrl ?? ''}
                              onChange={(e) =>
                                setDraft((prev) => ({ ...prev, externalUrl: e.target.value }))
                              }
                              className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                            />
                          </label>
                          <label className="block space-y-1 text-[12.5px]">
                            <span className="font-medium text-[#16202C]">访问说明 / 提取码</span>
                            <input
                              type="text"
                              value={draft.accessNote ?? ''}
                              onChange={(e) =>
                                setDraft((prev) => ({ ...prev, accessNote: e.target.value }))
                              }
                              className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                            />
                          </label>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'REVIEW',
                                id: item.id,
                                revisionCount: item.revisionCount,
                                action: 'REVISE_AND_PUBLISH',
                                ackReportIds: item.reports.map((rep) => rep.id),
                                contentMarkdown: draft.contentMarkdown,
                                externalUrl: draft.externalUrl,
                                accessNote: draft.accessNote,
                              },
                              item.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#003F88] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#00326D] disabled:opacity-60"
                        >
                          {item.status === 'PUBLISHED' ? '保存线上修改' : '保存修改并发布'}
                        </button>
                        {item.status !== 'PUBLISHED' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() =>
                              submitAction(
                                {
                                  kind: 'REVIEW',
                                  id: item.id,
                                  revisionCount: item.revisionCount,
                                  action: 'UPDATE',
                                  contentMarkdown: draft.contentMarkdown,
                                  externalUrl: draft.externalUrl,
                                  accessNote: draft.accessNote,
                                },
                                item.id,
                              )
                            }
                            className="h-8 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#424D5C] hover:bg-[#F7F9FB]"
                          >
                            {item.status === 'NEEDS_REVISION'
                              ? '保存修改并重新送审'
                              : '仅保存修改（保持当前状态）'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-8 px-2 text-[12.5px] text-[#647080] hover:text-[#16202C]"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] p-3 text-[13px] text-[#16202C]">
                      {item.submissionMode === 'EXTERNAL_LINK' ? (
                        <div className="space-y-1">
                          <div className="text-[12px] font-medium text-[#003F88]">稿件外链：</div>
                          {isSafeHttpUrl(item.externalContentUrl) ? (
                            <a
                              href={item.externalContentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="break-all text-[#0B5CAD] underline"
                            >
                              {item.externalContentUrl}
                            </a>
                          ) : item.externalContentUrl ? (
                            <span className="break-all font-mono text-[12px] text-[#D13D38]">
                              [非安全协议外链] {item.externalContentUrl}
                            </span>
                          ) : (
                            <span className="text-[#D13D38]">未填写外链</span>
                          )}
                          {item.externalAccessNote && (
                            <div className="text-[12px] text-[#424D5C]">
                              说明：{item.externalAccessNote}
                            </div>
                          )}
                        </div>
                      ) : (
                          <div className="max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                            {item.contentMarkdown || '（正文为空）'}
                          </div>
                        )}
                      {item.recommendedResources && (
                        <div className="mt-2.5 border-t border-[#E8ECF1] pt-2.5">
                          <div className="text-[12px] font-medium text-[#003F88]">
                            随附推荐资料（公开展示）：
                          </div>
                          <div className="mt-1 whitespace-pre-wrap break-all text-[12.5px] text-[#424D5C]">
                            {item.recommendedResources}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 退回 / 下架原因输入框 */}
                  {isReturning && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#F5C2C0] bg-[#FCECEB]/60 p-3">
                      <input
                        type="text"
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder={
                          item.status === 'PUBLISHED'
                            ? '请输入下架 / 退回原因（如：作者申请撤稿、含隐私信息或内容勘误）'
                            : '请输入退回修改原因（如：请补充客观课程内容或删除个人隐私）'
                        }
                        className="h-8 min-w-[260px] flex-1 rounded-md border border-[#D5DCE4] bg-white px-2.5 text-[12.5px]"
                      />
                      <button
                        type="button"
                        disabled={busyId === item.id || !returnReason.trim()}
                        onClick={() =>
                          submitAction(
                            {
                              kind: 'REVIEW',
                              id: item.id,
                              revisionCount: item.revisionCount,
                              action: 'RETURN',
                              reason: returnReason.trim(),
                              ackReportIds: item.reports.map((rep) => rep.id),
                            },
                            item.id,
                          )
                        }
                        className="h-8 rounded-md bg-[#D13D38] px-3 text-[12.5px] font-medium text-white hover:bg-[#B42318] disabled:opacity-60"
                      >
                        {item.status === 'PUBLISHED' ? '下架并退回修改' : '确认退回'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id || !returnReason.trim()}
                        onClick={() =>
                          submitAction(
                            {
                              kind: 'REVIEW',
                              id: item.id,
                              revisionCount: item.revisionCount,
                              action: 'REJECT',
                              reason: returnReason.trim(),
                              ackReportIds: item.reports.map((rep) => rep.id),
                            },
                            item.id,
                          )
                        }
                        className="h-8 rounded-md border border-[#D13D38] bg-white px-3 text-[12.5px] font-medium text-[#D13D38] hover:bg-[#FCECEB] disabled:opacity-60"
                      >
                        下架不收录
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReturnTargetId(null);
                          setReturnReason('');
                        }}
                        className="h-8 px-2 text-[12.5px] text-[#647080]"
                      >
                        取消
                      </button>
                    </div>
                  )}

                  {/* 操作按钮条 */}
                  {!isEditing && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.status !== 'PUBLISHED' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'REVIEW',
                                id: item.id,
                                revisionCount: item.revisionCount,
                                action: 'PUBLISH',
                                ackReportIds: item.reports.map((rep) => rep.id),
                              },
                              item.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#168A5C] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#12734C] disabled:opacity-60"
                        >
                          通过并发布
                        </button>
                      )}
                      {item.reports.length > 0 && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'REVIEW',
                                id: item.id,
                                revisionCount: item.revisionCount,
                                action: item.status === 'PUBLISHED' ? 'PUBLISH' : 'UPDATE',
                                ackReportIds: item.reports.map((rep) => rep.id),
                              },
                              item.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#168A5C] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#12734C] disabled:opacity-60"
                        >
                          {item.status === 'PUBLISHED'
                            ? '确认无违规（标记已核）'
                            : '结案举报（保持当前状态）'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setReturnTargetId(null);
                          setDraft({
                            contentMarkdown: item.contentMarkdown ?? '',
                            externalUrl: item.externalContentUrl ?? '',
                            accessNote: item.externalAccessNote ?? '',
                          });
                        }}
                        className="h-8 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#16202C] hover:bg-[#F7F9FB]"
                      >
                        {item.status === 'PUBLISHED' ? '编辑线上内容' : '原稿号编辑 / 微调'}
                      </button>
                      {item.status !== 'NEEDS_REVISION' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReturnTargetId(item.id);
                            setReturnReason('');
                          }}
                          className="h-8 rounded-lg border border-[#F5C2C0] bg-white px-3 text-[12.5px] text-[#D13D38] hover:bg-[#FCECEB]"
                        >
                          {item.status === 'PUBLISHED' ? '下架 / 退回' : '退回修改 / 拒绝'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 学习资料外链审核列表 */}
      <section className="rounded-xl border border-[#E8ECF1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8ECF1] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            学习资料外链（{visibleResources.length}）
          </h2>
          <span className="text-[12px] text-[#647080]">
            请先点击测试外链与提取码可用性，再通过发布
          </span>
        </div>

        <div className="divide-y divide-[#F0F2F5]">
          {visibleResources.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#647080]">
              当前视图下暂无学习资料外链。
            </div>
          ) : (
            visibleResources.map((res) => {
              const isEditing = editingId === res.id;
              const isReturning = returnTargetId === res.id;
              const internalInfo = [
                res.internalName,
                res.internalStudentId,
                res.internalContact,
              ]
                .filter(Boolean)
                .join(' / ');

              return (
                <div key={res.id} className="space-y-3 px-5 py-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#003F88]">
                        {res.manuscriptCode || res.id}
                      </span>
                      <span className="rounded-full border border-[#F5DFB0] bg-[#FEF6E6] px-2 py-0.5 text-[11px] font-medium text-[#C97A00]">
                        {REVIEW_STATUS_LABELS[res.status as ReviewStatus] ?? res.status}
                        {res.revisionCount > 0 ? ` · v${res.revisionCount + 1}` : ''}
                      </span>
                      {res.reportCount > 0 && (
                        <span className="rounded-full border border-[#F5C2C0] bg-[#FCECEB] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D13D38]">
                          被举报 {res.reportCount} 次
                        </span>
                      )}
                      <span className="rounded bg-[#F7F9FB] px-2 py-0.5 text-[11px] text-[#424D5C]">
                        {RESOURCE_CATEGORY_LABELS[res.category as ResourceCategory] ?? res.category}
                      </span>
                      <span className="font-medium text-[#16202C]">{res.title}</span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-[12px] text-[#647080]">
                      <span>
                        课程：{res.courseCode} {res.courseName}
                      </span>
                      <span>
                        署名：{SIGNATURE_MODE_LABELS[res.signatureMode as SignatureMode] ?? res.signatureMode}
                        {res.displayAuthor ? `（${res.displayAuthor}）` : ''}
                      </span>
                      <span className="text-[#424D5C]">
                        内部核对（仅后台可见）：{internalInfo || '未填'}
                        {res.rewardEligible && !res.internalStudentId && (
                          <span className="ml-1.5 rounded bg-[#FEF6E6] px-1.5 py-0.5 text-[11px] font-medium text-[#C97A00]">
                            缺学号待补核
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {res.reports.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-[#F5C2C0] bg-[#FCECEB]/70 px-3 py-2 text-[12px] text-[#A82723]">
                      <div className="font-semibold">
                        访客举报明细（共 {res.reportCount} 条，仅标记排队，由管理员决定是否下架）：
                      </div>
                      {res.reports.map((rep) => (
                        <div key={rep.id}>
                          • {REPORT_REASON_LABELS[rep.reason as ReportReason] ?? rep.reason}
                          {rep.detail ? `：${rep.detail}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {res.reviewComment && (
                    <div className="rounded-lg border border-[#F5DFB0] bg-[#FEF6E6] px-3 py-2 text-[12px] text-[#9A5B00]">
                      上次退回意见：{res.reviewComment}
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-2.5 rounded-lg border border-[#D6E6F8] bg-[#F7F9FB] p-3.5">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block space-y-1 text-[12.5px]">
                          <span className="font-medium text-[#16202C]">资料标题</span>
                          <input
                            type="text"
                            value={draft.title ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, title: e.target.value }))
                            }
                            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                          />
                        </label>
                        <label className="block space-y-1 text-[12.5px]">
                          <span className="font-medium text-[#16202C]">提取码（选填）</span>
                          <input
                            type="text"
                            value={draft.accessCode ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, accessCode: e.target.value }))
                            }
                            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 font-mono text-[13px]"
                          />
                        </label>
                        <label className="block space-y-1 text-[12.5px] sm:col-span-2">
                          <span className="font-medium text-[#16202C]">外链地址 *</span>
                          <input
                            type="url"
                            value={draft.externalUrl ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, externalUrl: e.target.value }))
                            }
                            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                          />
                        </label>
                        <label className="block space-y-1 text-[12.5px] sm:col-span-2">
                          <span className="font-medium text-[#16202C]">访问说明</span>
                          <input
                            type="text"
                            value={draft.accessNote ?? ''}
                            onChange={(e) =>
                              setDraft((prev) => ({ ...prev, accessNote: e.target.value }))
                            }
                            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyId === res.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'RESOURCE',
                                id: res.id,
                                revisionCount: res.revisionCount,
                                action: 'REVISE_AND_PUBLISH',
                                ackReportIds: res.reports.map((rep) => rep.id),
                                title: draft.title,
                                externalUrl: draft.externalUrl,
                                accessCode: draft.accessCode,
                                accessNote: draft.accessNote,
                              },
                              res.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#003F88] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#00326D] disabled:opacity-60"
                        >
                          {res.status === 'PUBLISHED' ? '保存线上修改' : '保存修改并发布'}
                        </button>
                        {res.status !== 'PUBLISHED' && (
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={() =>
                              submitAction(
                                {
                                  kind: 'RESOURCE',
                                  id: res.id,
                                  revisionCount: res.revisionCount,
                                  action: 'UPDATE',
                                  title: draft.title,
                                  externalUrl: draft.externalUrl,
                                  accessCode: draft.accessCode,
                                  accessNote: draft.accessNote,
                                },
                                res.id,
                              )
                            }
                            className="h-8 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#424D5C] hover:bg-[#F7F9FB]"
                          >
                            {res.status === 'NEEDS_REVISION'
                              ? '保存修改并重新送审'
                              : '仅保存修改（保持当前状态）'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-8 px-2 text-[12.5px] text-[#647080]"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] px-3.5 py-2.5 text-[12.5px]">
                      {isSafeHttpUrl(res.externalUrl) ? (
                        <a
                          href={res.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-medium text-[#0B5CAD] underline"
                        >
                          {res.externalUrl}
                        </a>
                      ) : res.externalUrl ? (
                        <span className="break-all font-mono text-[12px] text-[#D13D38]">
                          [非安全协议外链] {res.externalUrl}
                        </span>
                      ) : (
                        <span className="text-[#D13D38]">缺少外链地址</span>
                      )}
                      {res.accessCode && (
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[#16202C] ring-1 ring-[#D5DCE4]">
                          提取码：{res.accessCode}
                        </span>
                      )}
                      {res.accessNote && (
                        <span className="text-[#647080]">说明：{res.accessNote}</span>
                      )}
                    </div>
                  )}

                  {isReturning && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#F5C2C0] bg-[#FCECEB]/60 p-3">
                      <input
                        type="text"
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder={
                          res.status === 'PUBLISHED'
                            ? '请输入下架 / 退回原因（如：链接已失效、版权申诉或提取码错误）'
                            : '请输入退回修改原因（如：链接已失效或缺少提取码）'
                        }
                        className="h-8 min-w-[260px] flex-1 rounded-md border border-[#D5DCE4] bg-white px-2.5 text-[12.5px]"
                      />
                      <button
                        type="button"
                        disabled={busyId === res.id || !returnReason.trim()}
                        onClick={() =>
                          submitAction(
                            {
                              kind: 'RESOURCE',
                              id: res.id,
                              revisionCount: res.revisionCount,
                              action: 'RETURN',
                              reason: returnReason.trim(),
                              ackReportIds: res.reports.map((rep) => rep.id),
                            },
                            res.id,
                          )
                        }
                        className="h-8 rounded-md bg-[#D13D38] px-3 text-[12.5px] font-medium text-white hover:bg-[#B42318] disabled:opacity-60"
                      >
                        {res.status === 'PUBLISHED' ? '下架并退回修改' : '确认退回'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === res.id || !returnReason.trim()}
                        onClick={() =>
                          submitAction(
                            {
                              kind: 'RESOURCE',
                              id: res.id,
                              revisionCount: res.revisionCount,
                              action: 'REJECT',
                              reason: returnReason.trim(),
                              ackReportIds: res.reports.map((rep) => rep.id),
                            },
                            res.id,
                          )
                        }
                        className="h-8 rounded-md border border-[#D13D38] bg-white px-3 text-[12.5px] font-medium text-[#D13D38] hover:bg-[#FCECEB] disabled:opacity-60"
                      >
                        下架不收录
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReturnTargetId(null);
                          setReturnReason('');
                        }}
                        className="h-8 px-2 text-[12.5px] text-[#647080]"
                      >
                        取消
                      </button>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {res.status !== 'PUBLISHED' && (
                        <button
                          type="button"
                          disabled={busyId === res.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'RESOURCE',
                                id: res.id,
                                revisionCount: res.revisionCount,
                                action: 'PUBLISH',
                                ackReportIds: res.reports.map((rep) => rep.id),
                              },
                              res.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#168A5C] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#12734C] disabled:opacity-60"
                        >
                          通过并发布
                        </button>
                      )}
                      {res.reports.length > 0 && (
                        <button
                          type="button"
                          disabled={busyId === res.id}
                          onClick={() =>
                            submitAction(
                              {
                                kind: 'RESOURCE',
                                id: res.id,
                                revisionCount: res.revisionCount,
                                action: res.status === 'PUBLISHED' ? 'PUBLISH' : 'UPDATE',
                                ackReportIds: res.reports.map((rep) => rep.id),
                              },
                              res.id,
                            )
                          }
                          className="h-8 rounded-lg bg-[#168A5C] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#12734C] disabled:opacity-60"
                        >
                          {res.status === 'PUBLISHED'
                            ? '确认无违规（标记已核）'
                            : '结案举报（保持当前状态）'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(res.id);
                          setReturnTargetId(null);
                          setDraft({
                            title: res.title,
                            externalUrl: res.externalUrl ?? '',
                            accessCode: res.accessCode ?? '',
                            accessNote: res.accessNote ?? '',
                          });
                        }}
                        className="h-8 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px] text-[#16202C] hover:bg-[#F7F9FB]"
                      >
                        修改外链 / 提取码
                      </button>
                      {res.status !== 'NEEDS_REVISION' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReturnTargetId(res.id);
                            setReturnReason('');
                          }}
                          className="h-8 rounded-lg border border-[#F5C2C0] bg-white px-3 text-[12.5px] text-[#D13D38] hover:bg-[#FCECEB]"
                        >
                          {res.status === 'PUBLISHED' ? '下架 / 退回' : '退回修改 / 拒绝'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
