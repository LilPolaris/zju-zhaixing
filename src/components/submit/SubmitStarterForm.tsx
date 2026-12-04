'use client';

import { useState, type FormEvent } from 'react';
import {
  REVIEW_TEMPLATE_MARKDOWN,
  type CreateReviewResponse,
  type SignatureMode,
  type SubmissionMode,
} from '@/types/domain';

interface SubmitStarterFormProps {
  courses: Array<{ code: string; name: string }>;
  defaultCourseCode?: string;
}

/**
 * 核心开发专属目录：src/components/submit/
 * 最小联调表单占位：已接通 POST /api/reviews（进入后台 PENDING 队列）
 */
export function SubmitStarterForm({
  courses,
  defaultCourseCode,
}: SubmitStarterFormProps) {
  const [courseCode, setCourseCode] = useState(
    defaultCourseCode || courses[0]?.code || '21120430',
  );
  const [term, setTerm] = useState('2025-2026学年秋冬');
  const [teacherNamesText, setTeacherNamesText] = useState('陈老师');
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('NICKNAME');
  const [displayAuthor, setDisplayAuthor] = useState('求是小星');
  const [submissionMode, setSubmissionMode] = useState<SubmissionMode>('INLINE_TEXT');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [externalContentUrl, setExternalContentUrl] = useState('');
  const [ratingRecommend, setRatingRecommend] = useState<number | null>(5);
  const [rightsConfirmed, setRightsConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode,
          term,
          teacherNamesText,
          signatureMode,
          displayAuthor: signatureMode === 'ANONYMOUS' ? undefined : displayAuthor,
          sourceType: 'ORIGINAL',
          ratingRecommend,
          submissionMode,
          contentMarkdown:
            submissionMode === 'INLINE_TEXT' ? contentMarkdown : undefined,
          externalContentUrl:
            submissionMode === 'EXTERNAL_LINK' ? externalContentUrl : undefined,
          rightsConfirmed,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '提交失败');
        return;
      }
      const data = json as CreateReviewResponse;
      setResult(
        `提交成功！稿件编号：${data.manuscriptCode}（状态：${data.status}，可前往 /admin 查看待审队列）`,
      );
      setContentMarkdown('');
    } catch {
      setError('网络请求失败，请检查本地开发服务器');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#E8ECF1] bg-white p-6"
    >
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">关联课程 *</span>
          <select
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5"
          >
            {courses.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">修读学年及学期 *</span>
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            required
            className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
          />
        </label>

        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">任课教师 *</span>
          <input
            value={teacherNamesText}
            onChange={(e) => setTeacherNamesText(e.target.value)}
            required
            className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">公开署名方式 *</span>
          <select
            value={signatureMode}
            onChange={(e) => setSignatureMode(e.target.value as SignatureMode)}
            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5"
          >
            <option value="REAL_NAME">实名展示（可发奖）</option>
            <option value="NICKNAME">显示昵称（可发奖）</option>
            <option value="ANONYMOUS">匿名发布（物理剥离身份并放弃奖品）</option>
          </select>
        </label>

        {signatureMode !== 'ANONYMOUS' && (
          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-[#16202C]">公开显示署名 *</span>
            <input
              value={displayAuthor}
              onChange={(e) => setDisplayAuthor(e.target.value)}
              required
              className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
            />
          </label>
        )}

        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">稿件提交形态 *</span>
          <select
            value={submissionMode}
            onChange={(e) => setSubmissionMode(e.target.value as SubmissionMode)}
            className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5"
          >
            <option value="INLINE_TEXT">直接填写正文</option>
            <option value="EXTERNAL_LINK">仅提供稿件链接</option>
            <option value="DOCUMENT_FILE">上传评价文档</option>
          </select>
        </label>
      </div>

      <div className="flex items-center gap-3 text-[13px]">
        <span className="font-medium text-[#16202C]">推荐程度（示例维度）：</span>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            onClick={() => setRatingRecommend(score)}
            className={[
              'h-8 w-8 rounded-md border font-mono text-[12.5px]',
              ratingRecommend === score
                ? 'border-[#F2A20C] bg-[#FEF6E6] font-semibold text-[#C97A00]'
                : 'border-[#D5DCE4] bg-white text-[#424D5C]',
            ].join(' ')}
          >
            {score}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setRatingRecommend(null)}
          className={[
            'h-8 rounded-md border px-2.5 text-[12px]',
            ratingRecommend === null
              ? 'border-[#003F88] bg-[#EEF5FD] font-semibold text-[#003F88]'
              : 'border-[#D5DCE4] bg-white text-[#647080]',
          ].join(' ')}
        >
          不评价
        </button>
      </div>

      {submissionMode === 'INLINE_TEXT' ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#16202C]">
              稿件正文（Markdown）*
            </span>
            <button
              type="button"
              onClick={() => setContentMarkdown(REVIEW_TEMPLATE_MARKDOWN)}
              className="rounded-md border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-1 text-[12px] font-medium text-[#003F88] hover:bg-[#D6E6F8]"
            >
              一键填入 8 段参考模板
            </button>
          </div>
          <textarea
            rows={7}
            value={contentMarkdown}
            onChange={(e) => setContentMarkdown(e.target.value)}
            placeholder="可直接写简短评价，或点击右上角一键填入 8 段引导模板..."
            className="w-full rounded-lg border border-[#D5DCE4] p-3 text-[13px]"
          />
        </div>
      ) : (
        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">稿件链接 *</span>
          <input
            type="url"
            value={externalContentUrl}
            onChange={(e) => setExternalContentUrl(e.target.value)}
            placeholder="https://..."
            className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
          />
        </label>
      )}

      <label className="flex items-start gap-2 text-[12.5px] text-[#424D5C]">
        <input
          type="checkbox"
          checked={rightsConfirmed}
          onChange={(e) => setRightsConfirmed(e.target.checked)}
          className="mt-1"
        />
        <span>
          我确认本人有权提交本次内容，同意收录于《生仪摘星手册》及配套网站，且已抹除附件中的个人姓名/学号隐私水印。
        </span>
      </label>

      {error && (
        <div className="rounded-lg border border-[#D13D38]/30 bg-[#FCECEB] px-3.5 py-2 text-[13px] text-[#D13D38]">
          {error}
        </div>
      )}
      {result && (
        <div className="rounded-lg border border-[#168A5C]/30 bg-[#E8F6EF] px-3.5 py-2 text-[13px] text-[#168A5C]">
          {result}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="h-9 rounded-lg bg-[#003F88] px-5 text-[13.5px] font-medium text-white hover:bg-[#00326D] disabled:opacity-60"
      >
        {submitting ? '提交中...' : '提交至后台待审核队列'}
      </button>
    </form>
  );
}
