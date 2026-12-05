'use client';

import { useState } from 'react';
import { IconCheck, IconCopy, IconExternalLink } from '@tabler/icons-react';

interface ResourceCardActionsProps {
  externalUrl: string | null;
  accessCode: string | null;
}

export function ResourceCardActions({
  externalUrl,
  accessCode,
}: ResourceCardActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!accessCode) return;
    try {
      await navigator.clipboard.writeText(accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: ignore if clipboard blocked
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {accessCode && (
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D5DCE4] bg-[#F7F9FB] px-2.5 font-mono text-[12px] text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]"
        >
          {copied ? <IconCheck size={13} className="text-[#168A5C]" /> : <IconCopy size={13} />}
          <span>{copied ? '已复制提取码' : `提取码 ${accessCode}`}</span>
        </button>
      )}
      {externalUrl ? (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-7 items-center gap-1 rounded-md bg-[#003F88] px-3 text-[12px] font-medium text-white hover:bg-[#00326D]"
        >
          <span>打开外链</span>
          <IconExternalLink size={13} />
        </a>
      ) : (
        <span className="text-[12px] text-[#8C96A4]">暂无外链</span>
      )}
    </div>
  );
}
