'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  RESOURCE_CATEGORY_LABELS,
  REVIEW_TEMPLATE_MARKDOWN,
  SOURCE_TYPE_LABELS,
  type CreateResourceResponse,
  type CreateReviewResponse,
  type ResourceCategory,
  type SignatureMode,
  type SourceType,
  type SubmissionMode,
} from '@/types/domain';

const ratingQuestions = [
  { field: 'ratingRecommend', label: '推荐程度', levels: ['非常不推荐', '不太推荐', '一般', '比较推荐', '非常推荐'] },
  { field: 'ratingDifficulty', label: '内容难度', levels: ['非常简单', '较简单', '适中', '较困难', '非常困难'] },
  { field: 'ratingWorkload', label: '工作量', levels: ['非常少', '较少', '适中', '较大', '非常大'] },
  { field: 'ratingExam', label: '考核难度', levels: ['非常简单', '较简单', '适中', '较困难', '非常困难'] },
  { field: 'ratingGain', label: '课程收获', levels: ['非常少', '较少', '一般', '较丰富', '非常丰富'] },
] as const;

interface SubmitStarterFormProps {
  courses: Array<{ code: string; name: string }>;
  defaultCourseCode?: string;
  defaultMode?: 'review' | 'files';
}

/**
 * 核心开发专属目录：src/components/submit/
 * 免登录双模式投稿表单：写课程评价（POST /api/reviews）与分享资料外链（POST /api/resources）
 */
export function SubmitStarterForm({
  courses,
  defaultCourseCode,
  defaultMode = 'review',
}: SubmitStarterFormProps) {
  const [activeTab, setActiveTab] = useState<'review' | 'files'>(defaultMode);

  useEffect(() => {
    setActiveTab(defaultMode);
  }, [defaultMode]);

  // 共用字段
  const [courseCode, setCourseCode] = useState(
    defaultCourseCode || courses[0]?.code || '21120430',
  );
  const [term, setTerm] = useState('2025-2026学年秋冬');
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('NICKNAME');
  const [displayAuthor, setDisplayAuthor] = useState('');
  const [internalName, setInternalName] = useState('');
  const [internalStudentId, setInternalStudentId] = useState('');
  const [internalContact, setInternalContact] = useState('');
  const [rightsConfirmed, setRightsConfirmed] = useState(false);

  // 评价专属字段
  const [teacherNamesText, setTeacherNamesText] = useState('');
  const [submissionMode, setSubmissionMode] = useState<SubmissionMode>('INLINE_TEXT');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [externalContentUrl, setExternalContentUrl] = useState('');
  const [externalAccessNote, setExternalAccessNote] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('ORIGINAL');

  // 独立资料外链专属字段
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceCategory, setResourceCategory] = useState<ResourceCategory>('STUDY_NOTES');
  const [resourceUrl, setResourceUrl] = useState('');
  const [resourceAccessCode, setResourceAccessCode] = useState('');
  const [resourceAccessNote, setResourceAccessNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReviewSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    const ratings = Object.fromEntries(
      ratingQuestions.map(({ field }) => {
        const value = fields.get(field);
        return [field, value === 'skip' || !value ? null : Number(value)];
      }),
    );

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
          internalName: internalName.trim() || undefined,
          internalStudentId: internalStudentId.trim() || undefined,
          internalContact: internalContact.trim() || undefined,
          sourceType,
          sourceUrlOrCitation: fields.get('sourceUrlOrCitation') || undefined,
          sourceAttributionNote: fields.get('sourceAttributionNote') || undefined,
          ...ratings,
          submissionMode,
          contentMarkdown: submissionMode === 'INLINE_TEXT' ? contentMarkdown : undefined,
          externalContentUrl: submissionMode === 'EXTERNAL_LINK' ? externalContentUrl : undefined,
          externalAccessNote:
            submissionMode === 'EXTERNAL_LINK' ? externalAccessNote.trim() || undefined : undefined,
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
        `评价提交成功！稿件编号：${data.manuscriptCode}（状态：${data.status}，审核通过后将展示于课程详情页）`,
      );
      for (const { field } of ratingQuestions) {
        const select = form.elements.namedItem(field);
        if (select instanceof HTMLSelectElement) select.value = '';
      }
      setRightsConfirmed(false);
      setSourceType('ORIGINAL');
      setContentMarkdown('');
      setExternalContentUrl('');
      setExternalAccessNote('');
    } catch {
      setError('网络请求失败，请检查网络连接');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResourceSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode,
          title: resourceTitle,
          category: resourceCategory,
          externalUrl: resourceUrl,
          accessCode: resourceAccessCode.trim() || undefined,
          accessNote: resourceAccessNote.trim() || undefined,
          term: term.trim() || undefined,
          signatureMode,
          displayAuthor: signatureMode === 'ANONYMOUS' ? undefined : displayAuthor,
          internalName: internalName.trim() || undefined,
          internalStudentId: internalStudentId.trim() || undefined,
          internalContact: internalContact.trim() || undefined,
          rightsConfirmed,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '提交失败');
        return;
      }
      const data = json as CreateResourceResponse;
      setResult(
        `资料外链提交成功！稿件编号：${data.manuscriptCode}（状态：${data.status}，审核通过后将展示于课程资料库）`,
      );
      setResourceTitle('');
      setResourceUrl('');
      setResourceAccessCode('');
      setResourceAccessNote('');
      setRightsConfirmed(false);
    } catch {
      setError('网络请求失败，请检查网络连接');
    } finally {
      setSubmitting(false);
    }
  };

  const switchTab = (tab: 'review' | 'files') => {
    setActiveTab(tab);
    setError(null);
    setResult(null);
  };

  return (
    <div className="space-y-4">
      {/* 顶部模式切换 */}
      <div className="inline-flex rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] p-1 text-[13.5px]">
        <button
          type="button"
          onClick={() => switchTab('review')}
          className={[
            'rounded-md px-4 py-1.5 font-medium transition-colors',
            activeTab === 'review'
              ? 'bg-white text-[#003F88] shadow-xs'
              : 'text-[#647080] hover:text-[#16202C]',
          ].join(' ')}
        >
          写课程评价
        </button>
        <button
          type="button"
          onClick={() => switchTab('files')}
          className={[
            'rounded-md px-4 py-1.5 font-medium transition-colors',
            activeTab === 'files'
              ? 'bg-white text-[#003F88] shadow-xs'
              : 'text-[#647080] hover:text-[#16202C]',
          ].join(' ')}
        >
          分享学习资料外链（免写评价）
        </button>
      </div>

      {activeTab === 'review' ? (
        <form
          onSubmit={handleReviewSubmit}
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
                placeholder="多位用顿号分隔，未知填“未知”"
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
                <option value="EXTERNAL_LINK">提供稿件外链（网盘/飞书/CC98）</option>
              </select>
            </label>
          </div>

          {/* 内部核对信息（免登录场景选填，严禁公开） */}
          <div className="rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] p-3.5">
            <div className="text-[12.5px] font-medium text-[#16202C]">
              内部核对信息（选填，仅后台审核发奖与返修联络使用，严禁在任何前台页面公开）
            </div>
            <div className="mt-2.5 grid gap-3 md:grid-cols-3">
              <input
                value={internalName}
                onChange={(e) => setInternalName(e.target.value)}
                placeholder="姓名（选填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
              <input
                value={internalStudentId}
                onChange={(e) => setInternalStudentId(e.target.value)}
                placeholder="学号（选填，领奖建议填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
              <input
                value={internalContact}
                onChange={(e) => setInternalContact(e.target.value)}
                placeholder="联系方式：微信 / 手机 / 邮箱（选填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
            </div>
          </div>

          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm font-medium">五维评分（每项可选“不评价”）</legend>
            {ratingQuestions.map(({ field, label, levels }) => (
              <label key={field} className="grid gap-1 text-[13px]">
                {label}
                <select name={field} required defaultValue="" className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2">
                  <option value="" disabled>请选择</option>
                  {levels.map((level, index) => (
                    <option key={level} value={index + 1}>
                      {index + 1} · {level}
                    </option>
                  ))}
                  <option value="skip">不评价</option>
                </select>
              </label>
            ))}
          </fieldset>

          <label className="grid gap-1 text-[13px]">
            稿件来源
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as SourceType)}
              className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-2"
            >
              {Object.entries(SOURCE_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {sourceType !== 'ORIGINAL' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-[13px]">
                原文链接或可核对的出处 *
                <input
                  name="sourceUrlOrCitation"
                  required
                  maxLength={500}
                  className="h-9 rounded-lg border border-[#D5DCE4] px-2.5"
                />
              </label>
              <label className="grid gap-1 text-[13px]">
                原作者、署名要求及转载说明（选填）
                <input
                  name="sourceAttributionNote"
                  maxLength={300}
                  className="h-9 rounded-lg border border-[#D5DCE4] px-2.5"
                />
              </label>
            </div>
          )}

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
                placeholder="写一两句真实修读体验就能发，也可以点右上角填入 8 段引导模板..."
                className="w-full rounded-lg border border-[#D5DCE4] p-3 text-[13px]"
              />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-[13px]">
                <span className="font-medium text-[#16202C]">稿件外链地址 *</span>
                <input
                  type="url"
                  required
                  value={externalContentUrl}
                  onChange={(e) => setExternalContentUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
                />
              </label>
              <label className="block space-y-1 text-[13px]">
                <span className="font-medium text-[#16202C]">提取码 / 访问说明（选填）</span>
                <input
                  type="text"
                  value={externalAccessNote}
                  onChange={(e) => setExternalAccessNote(e.target.value)}
                  placeholder="如：提取码 abcd，长期有效（勿填个人密码）"
                  className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
                />
              </label>
            </div>
          )}

          <label className="flex items-start gap-2 text-[12.5px] text-[#424D5C]">
            <input
              type="checkbox"
              required
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="mt-1"
            />
            <span>
              我确认本次提交内容与所附外链为本人原创或已获合法授权、同意收录展示，且已自查不含个人隐私信息。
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
            {submitting ? '提交中...' : '提交课程评价（进入审核队列）'}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleResourceSubmit}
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
              <span className="font-medium text-[#16202C]">资料分类 *</span>
              <select
                value={resourceCategory}
                onChange={(e) => setResourceCategory(e.target.value as ResourceCategory)}
                className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5"
              >
                {Object.entries(RESOURCE_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-[13px]">
              <span className="font-medium text-[#16202C]">适用学期（选填）</span>
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="如：2025-2026学年秋冬"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
              />
            </label>
          </div>

          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-[#16202C]">资料名称 *</span>
            <input
              value={resourceTitle}
              onChange={(e) => setResourceTitle(e.target.value)}
              required
              placeholder="如：2025 模电期末复习笔记与思维导图"
              className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="block space-y-1 text-[13px] md:col-span-2">
              <span className="font-medium text-[#16202C]">网盘 / 文档外链地址 *</span>
              <input
                type="url"
                required
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://（支持浙大云盘、百度/夸克/123云盘、飞书、CC98 等）"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
              />
            </label>

            <label className="block space-y-1 text-[13px]">
              <span className="font-medium text-[#16202C]">提取码 / 密码（选填）</span>
              <input
                type="text"
                value={resourceAccessCode}
                onChange={(e) => setResourceAccessCode(e.target.value)}
                placeholder="如：zju6（留空表示无需提取码）"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3 font-mono"
              />
            </label>
          </div>

          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-[#16202C]">访问说明（选填）</span>
            <input
              type="text"
              value={resourceAccessNote}
              onChange={(e) => setResourceAccessNote(e.target.value)}
              placeholder="如：夸克网盘分享，长期有效（请勿填写个人账号密码）"
              className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block space-y-1 text-[13px]">
              <span className="font-medium text-[#16202C]">公开署名方式 *</span>
              <select
                value={signatureMode}
                onChange={(e) => setSignatureMode(e.target.value as SignatureMode)}
                className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5"
              >
                <option value="REAL_NAME">实名展示（可发奖）</option>
                <option value="NICKNAME">显示昵称（可发奖）</option>
                <option value="ANONYMOUS">匿名分享（隐藏身份并放弃奖品）</option>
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
          </div>

          <div className="rounded-lg border border-[#F0F2F5] bg-[#F7F9FB] p-3.5">
            <div className="text-[12.5px] font-medium text-[#16202C]">
              内部核对信息（选填，仅后台审核发奖与失效补链联络，严禁前台公开）
            </div>
            <div className="mt-2.5 grid gap-3 md:grid-cols-3">
              <input
                value={internalName}
                onChange={(e) => setInternalName(e.target.value)}
                placeholder="姓名（选填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
              <input
                value={internalStudentId}
                onChange={(e) => setInternalStudentId(e.target.value)}
                placeholder="学号（选填，领奖建议填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
              <input
                value={internalContact}
                onChange={(e) => setInternalContact(e.target.value)}
                placeholder="联系方式：微信 / 手机 / 邮箱（选填）"
                className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 text-[12.5px] text-[#424D5C]">
            <input
              type="checkbox"
              required
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="mt-1"
            />
            <span>
              我确认所分享外链内容合法合规、不含个人隐私信息，并同意由本站收录外链索引。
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
            {submitting ? '提交中...' : '提交学习资料外链（进入审核队列）'}
          </button>
        </form>
      )}
    </div>
  );
}
