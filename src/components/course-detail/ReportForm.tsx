'use client';

import { useId, useState, type FormEvent } from 'react';
import {
  IconAlertCircle,
  IconCircleCheck,
  IconFlag,
  IconX,
} from '@tabler/icons-react';
import {
  REPORT_REASON_LABELS,
  type CreateReportPayload,
  type CreateReportResponse,
  type ReportReason,
} from '@/types/domain';

interface ReportFormProps {
  targetType: 'REVIEW' | 'RESOURCE';
  targetId: string;
  onClose?: () => void;
}

const REPORT_REASONS = Object.entries(REPORT_REASON_LABELS) as Array<
  [ReportReason, string]
>;

/**
 * 核心开发专属目录：src/components/course-detail/
 * 免登录举报表单：单选举报原因（遍历 REPORT_REASON_LABELS）+ 选填补充说明，提交 POST /api/reports。
 * 提交成功后直接展示后端返回的 message，不触发前端自动隐藏或删除公开内容。
 */
export function ReportForm({ targetType, targetId, onClose }: ReportFormProps) {
  const formId = useId();
  const [reason, setReason] = useState<ReportReason>(
    targetType === 'RESOURCE' ? 'BROKEN_LINK' : 'ABUSE',
  );
  const [detail, setDetail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload: CreateReportPayload = {
        targetType,
        targetId,
        reason,
        detail: detail.trim() || undefined,
      };
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error || '举报提交失败，请稍后重试');
        return;
      }

      const data = json as CreateReportResponse;
      setSuccessMessage(
        data.message || '已收到你的反馈，已标记给管理员尽快核查处理',
      );
    } catch {
      setError('网络请求失败，请检查网络连接后重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div
        role="status"
        className="rounded-xl border border-[#BDE5D4] bg-[#E8F6EF]/70 p-3.5"
      >
        <div className="flex items-start gap-2">
          <IconCircleCheck size={16} className="mt-0.5 shrink-0 text-[#168A5C]" />
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-[#168A5C]">
              举报已提交成功
            </p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#424D5C]">
              {successMessage}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭举报回执"
              className="shrink-0 rounded-md p-1 text-[#647080] transition-colors hover:bg-white hover:text-[#16202C]"
            >
              <IconX size={14} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#F5DFB0] bg-[#FEF6E6]/60 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#16202C]">
          <IconFlag size={14} className="text-[#C97A00]" />
          举报不当内容
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex items-center gap-1 rounded-md border border-[#E8ECF1] bg-white px-2 py-1 text-[11.5px] text-[#647080] hover:text-[#16202C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconX size={12} />
            <span>收起</span>
          </button>
        )}
      </div>

      <p className="mt-1 text-[11.5px] leading-relaxed text-[#647080]">
        举报只会标记给管理员核查排队，不会直接删除或隐藏公开内容；请按实际情况选择原因。
      </p>

      <fieldset className="mt-2.5 border-0 p-0">
        <legend className="sr-only">选择举报原因</legend>
        <div className="flex flex-wrap gap-1.5">
          {REPORT_REASONS.map(([value, label]) => {
            const checked = reason === value;
            return (
              <label
                key={value}
                className={[
                  'cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] transition-colors focus-within:ring-1 focus-within:ring-[#0B5CAD]/40',
                  checked
                    ? 'border-[#C97A00] bg-white font-medium text-[#C97A00]'
                    : 'border-[#E8ECF1] bg-white/70 text-[#424D5C] hover:border-[#D5DCE4] hover:text-[#16202C]',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name={formId}
                  value={value}
                  checked={checked}
                  onChange={() => setReason(value)}
                  className="sr-only"
                />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-2.5 block space-y-1">
        <span className="flex items-center justify-between text-[11.5px] text-[#647080]">
          <span>补充说明（选填，最多 500 字）</span>
          <span className="font-mono">{detail.length}/500</span>
        </span>
        <textarea
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="可补充具体问题，如失效的提取码、不当段落位置、涉及隐私的原文等"
          className="w-full resize-y rounded-lg border border-[#D5DCE4] bg-white px-2.5 py-2 text-[12.5px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
        />
      </label>

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-[12px] text-[#D13D38]"
        >
          <IconAlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[32px] items-center rounded-lg bg-[#003F88] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#00326D] disabled:opacity-60"
        >
          {submitting ? '正在提交举报...' : '提交举报'}
        </button>
        <span className="text-[11px] text-[#8C96A4]">
          同一访客对同一内容重复提交将更新你此前的反馈原因与说明
        </span>
      </div>
    </form>
  );
}
