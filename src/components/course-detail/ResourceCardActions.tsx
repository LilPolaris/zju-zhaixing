'use client';

import { useState } from 'react';
import {
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconFlag,
} from '@tabler/icons-react';

import { copyTextWithFallback, isSafeHttpUrl } from '@/lib/client-utils';

interface ResourceCardActionsProps {
  externalUrl: string | null;
  accessCode: string | null;
  reportOpen: boolean;
  onReport: () => void;
}

/**
 * 核心开发专属目录：src/components/course-detail/
 * 资料卡片操作区：一键复制提取码、打开外链、展开举报不当内容（含外链失效原因）。
 */
export function ResourceCardActions({
  externalUrl,
  accessCode,
  reportOpen,
  onReport,
}: ResourceCardActionsProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async () => {
    if (!accessCode) return;
    const ok = await copyTextWithFallback(accessCode);
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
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
          <span className="break-all">
            {copiedCode ? '已复制提取码' : `复制提取码：${accessCode}`}
          </span>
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
        onClick={onReport}
        aria-expanded={reportOpen}
        aria-label="举报这条学习资料（含外链失效、提取码错误等）"
        title="举报不当内容，或反馈外链失效、提取码错误"
        className={[
          'inline-flex min-h-[32px] items-center gap-1 rounded-md border px-2 text-[11.5px] transition-colors',
          reportOpen
            ? 'border-[#C97A00]/40 bg-[#FEF6E6] font-medium text-[#C97A00]'
            : 'border-transparent text-[#647080] hover:border-[#E8ECF1] hover:bg-[#F7F9FB] hover:text-[#D13D38]',
        ].join(' ')}
      >
        <IconFlag size={13} />
        <span>举报</span>
      </button>
    </div>
  );
}
