'use client';

import { useRef, useState, type FormEvent } from 'react';
import { IconAlertCircle, IconCircleCheck, IconSend } from '@tabler/icons-react';
import { FEEDBACK_CATEGORY_LABELS, type FeedbackCategory } from '@/types/domain';

interface FeedbackCardDef {
  category: FeedbackCategory;
  title: string;
  description: string;
  placeholder: string;
}

const FEEDBACK_CARDS: FeedbackCardDef[] = [
  {
    category: 'COURSE_CORRECTION',
    title: '课程勘误',
    description:
      '如果发现课程名称、课程号、学分、培养方案、建议修读学期等信息有误，欢迎提交反馈。审核人员核实后将修正相关信息。',
    placeholder: '例如：2025 级培养方案中 BME3003M 的建议修读学期应为大三秋冬……',
  },
  {
    category: 'COPYRIGHT_COMPLAINT',
    title: '版权与侵权投诉',
    description:
      '如果发现平台资料涉及未经授权的传播、侵犯著作权或其他合法权益，请提供相关课程、资料链接或稿件编号及情况说明。核实后将及时下架处理。',
    placeholder: '请说明涉及的课程/稿件编号及侵权或未授权情况，我们将第一时间核实下架……',
  },
  {
    category: 'PRIVACY_DELETE',
    title: '隐私删除申请',
    description:
      '如果发现平台展示了不应公开的个人信息，或希望申请删除本人投稿及相关个人信息，请写明对应稿件编号或课程链接。',
    placeholder: '请提供涉及隐私的稿件编号/课程链接及需要删除或脱敏的具体内容……',
  },
  {
    category: 'BROKEN_RESOURCE',
    title: '外链失效与资料问题',
    description:
      '如果遇到资料外链失效、提取码错误、资料内容不符等问题，欢迎提交反馈，帮助我们及时更新或清理失效资料。',
    placeholder: '请填写失效资料所属课程、资料名称或稿号，以及具体报错现象……',
  },
  {
    category: 'FEATURE_SUGGESTION',
    title: '功能建议',
    description: '欢迎反馈平台使用体验，并提出希望增加或改进的功能与课程别名。',
    placeholder: '欢迎描述你希望改进的页面体验、搜索别名或新功能想法……',
  },
];

export function FeedbackFormClient() {
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [category, setCategory] = useState<FeedbackCategory>('COURSE_CORRECTION');
  const [reference, setReference] = useState('');
  const [content, setContent] = useState('');
  const [contact, setContact] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    category: FeedbackCategory;
  } | null>(null);

  const activeCard =
    FEEDBACK_CARDS.find((c) => c.category === category) ?? FEEDBACK_CARDS[0];

  const handleSelectCategory = (next: FeedbackCategory) => {
    setCategory(next);
    setError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 250);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (content.trim().length < 5) {
      setError('请至少填写 5 个字的具体情况说明');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          website: honeypot || undefined,
          category,
          reference: reference.trim() || undefined,
          content: content.trim(),
          contact: contact.trim() || undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error || '提交失败，请稍后重试');
        return;
      }
      setSubmittedTicket({
        ticketId: json.ticketId,
        category,
      });
      setReference('');
      setContent('');
      setContact('');
    } catch {
      setError('网络请求失败，请检查网络后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3">
        {FEEDBACK_CARDS.map((item, index) => {
          const active = category === item.category;
          return (
            <div
              key={item.category}
              className={[
                'rounded-lg border bg-white p-4 transition-colors',
                active ? 'border-[#0B5CAD] ring-1 ring-[#0B5CAD]/15' : 'border-[#E8ECF1]',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF5FD] font-mono text-[12px] font-semibold text-[#0B5CAD]">
                    {index + 1}
                  </span>
                  <h3 className="text-[14px] font-semibold text-[#16202C]">{item.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectCategory(item.category)}
                  className={[
                    'rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors',
                    active
                      ? 'bg-[#003F88] text-white'
                      : 'border border-[#D5DCE4] bg-[#F7F9FB] text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]',
                  ].join(' ')}
                >
                  {active ? '当前已选 · 去填写' : '在线反馈 / 投诉'}
                </button>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* 站内直达管理员的反馈与投诉表单 */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-[#D6E6F8] bg-white p-5"
      >
        <div className="border-b border-[#F0F2F5] pb-2.5">
          <h3 className="text-[14.5px] font-semibold text-[#16202C]">
            在线提交反馈 / 投诉（直达后台管理员）
          </h3>
          <p className="mt-0.5 text-[12px] text-[#647080]">
            免登录即可提交，提交后将立即推送到管理员后台「站内反馈 / 投诉」收件箱。
          </p>
        </div>

        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        {submittedTicket && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-[#BDE5D4] bg-[#E8F6EF]/70 px-3.5 py-3 text-[12.5px] text-[#16202C]"
          >
            <IconCircleCheck size={18} className="mt-0.5 shrink-0 text-[#168A5C]" />
            <div className="space-y-0.5">
              <div className="font-semibold text-[#168A5C]">
                已送达管理员后台 · 编号{' '}
                <span className="font-mono">{submittedTicket.ticketId}</span>
              </div>
              <div className="text-[#424D5C]">
                分类：{FEEDBACK_CATEGORY_LABELS[submittedTicket.category]}。管理员查看后会尽快核实处理；若留有联系方式，处理完成后将视情况回复。
              </div>
            </div>
          </div>
        )}

        <fieldset disabled={submitting} className="space-y-3.5 disabled:opacity-75">
          <div className="space-y-1.5">
            <span className="block text-[12.5px] font-medium text-[#16202C]">反馈类型 *</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.entries(FEEDBACK_CATEGORY_LABELS) as Array<[FeedbackCategory, string]>).map(
                ([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={[
                      'rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors',
                      category === key
                        ? 'border-[#003F88] bg-[#EEF5FD] text-[#003F88]'
                        : 'border-[#D5DCE4] bg-[#F7F9FB] text-[#424D5C] hover:border-[#0B5CAD]',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          </div>

          <label className="block space-y-1 text-[12.5px]">
            <span className="font-medium text-[#16202C]">
              涉及课程号 / 稿件编号 / 链接（选填）
            </span>
            <input
              type="text"
              maxLength={300}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="例如：BME3003M、ZX-2026-0012 或具体页面链接"
              className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
            />
          </label>

          <label className="block space-y-1 text-[12.5px]">
            <span className="font-medium text-[#16202C]">具体情况说明 *</span>
            <textarea
              ref={textareaRef}
              rows={4}
              required
              maxLength={2000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={activeCard.placeholder}
              className="w-full rounded-lg border border-[#D5DCE4] bg-white p-3 text-[13px] leading-relaxed outline-none focus:border-[#0B5CAD]"
            />
            <span className="block text-right font-mono text-[11px] text-[#8C96A4]">
              {content.length} / 2000
            </span>
          </label>

          <label className="block space-y-1 text-[12.5px]">
            <span className="font-medium text-[#16202C]">
              你的联系方式（选填，仅后台管理员可见，用于核实与回复处理结果）
            </span>
            <input
              type="text"
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="例如：浙大邮箱 / 微信 / QQ（如不需回复可留空）"
              className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
            />
          </label>
        </fieldset>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#F5C2C0] bg-[#FCECEB] px-3 py-2 text-[12.5px] text-[#D13D38]"
          >
            <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11.5px] text-[#8A94A3]">
            反馈内容与联系方式不会在前台公开展示。
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#00326D] disabled:opacity-60"
          >
            <IconSend size={14} />
            <span>{submitting ? '正在提交...' : '提交至管理员后台'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
