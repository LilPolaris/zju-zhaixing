'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  IconAlertTriangle,
  IconCheck,
  IconCopy,
  IconExternalLink,
} from '@tabler/icons-react';

interface ResourceCardActionsProps {
  externalUrl: string | null;
  accessCode: string | null;
  resourceTitle?: string;
  manuscriptCode?: string | null;
  courseCode?: string;
}

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim());
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }
  return false;
}

export function ResourceCardActions({
  externalUrl,
  accessCode,
  resourceTitle,
  manuscriptCode,
  courseCode,
}: ResourceCardActionsProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  const handleCopyCode = async () => {
    if (!accessCode) return;
    const ok = await copyTextWithFallback(accessCode);
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const reportSummary = `[外链失效反馈] 课程：${courseCode ?? '未知'} | 资料：${manuscriptCode ? `${manuscriptCode} ` : ''}${resourceTitle ?? ''} | 链接：${externalUrl ?? '无'}`;

  const handleCopyReport = async () => {
    const ok = await copyTextWithFallback(reportSummary);
    if (ok) {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        {accessCode && (
          <button
            type="button"
            onClick={handleCopyCode}
            className={[
              'inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-2.5 font-mono text-[12px] transition-colors',
              copiedCode
                ? 'border-[#168A5C]/40 bg-[#E8F6EF] font-semibold text-[#168A5C]'
                : 'border-[#D5DCE4] bg-[#F7F9FB] text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]',
            ].join(' ')}
          >
            {copiedCode ? (
              <IconCheck size={14} className="text-[#168A5C]" />
            ) : (
              <IconCopy size={14} />
            )}
            <span>{copiedCode ? '已复制提取码' : `复制提取码：${accessCode}`}</span>
          </button>
        )}

        {isSafeHttpUrl(externalUrl) ? (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[#003F88] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#00326D]"
          >
            <span>打开外链</span>
            <IconExternalLink size={14} />
          </a>
        ) : (
          <span className="inline-flex min-h-[32px] items-center rounded-md border border-[#E8ECF1] bg-[#F7F9FB] px-2.5 text-[12px] text-[#8C96A4]">
            外链待补充
          </span>
        )}

        <button
          type="button"
          onClick={() => setReportOpen((prev) => !prev)}
          aria-expanded={reportOpen}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-transparent px-2 text-[11.5px] text-[#647080] transition-colors hover:border-[#E8ECF1] hover:bg-[#F7F9FB] hover:text-[#D13D38]"
        >
          <IconAlertTriangle size={13} />
          <span>反馈失效</span>
        </button>
      </div>

      {reportOpen && (
        <div className="w-full max-w-md rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 p-3 text-left text-[12px] text-[#424D5C]">
          <div className="font-medium text-[#16202C]">发现网盘链接失效或提取码有误？</div>
          <p className="mt-1 text-[11.5px] text-[#647080]">
            可复制下方反馈信息，前往「关于与勘误」登记替换，或直接在「分享资料」提交新外链补链。
          </p>
          <div className="mt-2 rounded border border-[#F5DFB0] bg-white px-2.5 py-1.5 font-mono text-[11px] break-all text-[#424D5C]">
            {reportSummary}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1 rounded border border-[#D5DCE4] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#16202C] hover:border-[#0B5CAD]"
            >
              {copiedReport ? <IconCheck size={12} className="text-[#168A5C]" /> : <IconCopy size={12} />}
              <span>{copiedReport ? '已复制信息' : '复制反馈信息'}</span>
            </button>
            <Link
              href="/about"
              className="inline-flex items-center rounded bg-[#003F88] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[#00326D]"
            >
              前往勘误反馈页
            </Link>
            {courseCode && (
              <Link
                href={`/submit?mode=files&course=${encodeURIComponent(courseCode)}`}
                className="inline-flex items-center rounded border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-1 text-[11.5px] font-medium text-[#003F88] hover:bg-[#D6E6F8]"
              >
                直接补链投稿
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
