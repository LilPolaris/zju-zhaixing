'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  IconArrowRight,
  IconCheck,
  IconCircleCheck,
  IconCopy,
  IconPlus,
  IconUpload,
} from '@tabler/icons-react';

export interface SubmittedManuscriptItem {
  manuscriptCode: string;
  title?: string;
  rewardEligible: boolean;
}

interface SubmitSuccessCardProps {
  kind: 'review' | 'files';
  courseCode: string;
  courseName?: string;
  items: SubmittedManuscriptItem[];
  onContinue: () => void;
  onSwitchToFiles?: () => void;
}

async function copyText(text: string): Promise<boolean> {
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

export function SubmitSuccessCard({
  kind,
  courseCode,
  courseName,
  items,
  onContinue,
  onSwitchToFiles,
}: SubmitSuccessCardProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const allCodes = items.map((i) => i.manuscriptCode).join('、');
  const rewardEligible = items.some((i) => i.rewardEligible);

  const handleCopy = async (code: string) => {
    const ok = await copyText(code);
    if (ok) {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    }
  };

  return (
    <div className="rounded-xl border border-[#BDE5D4] bg-[#E8F6EF]/60 p-6">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#168A5C] text-white">
          <IconCircleCheck size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-[18px] font-bold text-[#16202C]">
            {kind === 'review' ? '课程评价提交成功，已进入后台待审核队列' : '学习资料外链提交成功，已进入后台待审核队列'}
          </h2>
          <p className="mt-1 text-[13px] text-[#424D5C]">
            关联课程：<span className="font-mono font-semibold text-[#003F88]">{courseCode}</span>
            {courseName ? ` ${courseName}` : ''} · 审核发布后将展示于课程详情页。
          </p>
        </div>
      </div>

      {/* 唯一稿件编号展示区 */}
      <div className="mt-4 space-y-2 rounded-xl border border-[#BDE5D4] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold text-[#16202C]">
            已生成的唯一稿件编号（请截图或复制留存）
          </span>
          {items.length > 1 && (
            <button
              type="button"
              onClick={() => handleCopy(allCodes)}
              className="inline-flex items-center gap-1 rounded-md border border-[#D5DCE4] bg-[#F7F9FB] px-2.5 py-1 font-mono text-[11.5px] text-[#16202C] hover:border-[#0B5CAD]"
            >
              {copiedCode === allCodes ? <IconCheck size={13} className="text-[#168A5C]" /> : <IconCopy size={13} />}
              <span>{copiedCode === allCodes ? '已复制全部编号' : '复制全部编号'}</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.manuscriptCode}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] px-3 py-2"
            >
              <div className="min-w-0">
                <span className="font-mono text-[14px] font-bold text-[#003F88]">
                  {item.manuscriptCode}
                </span>
                {item.title && (
                  <span className="ml-2 text-[12.5px] text-[#424D5C]">{item.title}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(item.manuscriptCode)}
                className="inline-flex items-center gap-1 rounded-md border border-[#D5DCE4] bg-white px-2.5 py-1 font-mono text-[11.5px] text-[#16202C] hover:border-[#0B5CAD]"
              >
                {copiedCode === item.manuscriptCode ? (
                  <IconCheck size={13} className="text-[#168A5C]" />
                ) : (
                  <IconCopy size={13} />
                )}
                <span>{copiedCode === item.manuscriptCode ? '已复制' : '复制稿号'}</span>
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-1 pt-1 text-[12px] text-[#424D5C]">
          <div>
            • 发奖资格：
            {rewardEligible ? (
              <span className="font-medium text-[#168A5C]">
                公开署名投稿，过审后将按此稿件编号与内部核对信息联络发奖
              </span>
            ) : (
              <span className="text-[#647080]">匿名投稿已物理剥离身份并放弃本次投稿奖品</span>
            )}
          </div>
          <div>
            • 原编号返修：如需修改正文、补充链接或更新提取码，可凭稿件编号联系管理员按原号更新，无需重复提交。
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Link
          href={`/courses/${encodeURIComponent(courseCode)}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white hover:bg-[#00326D]"
        >
          <span>查看该课程详情页</span>
          <IconArrowRight size={15} />
        </Link>

        {kind === 'review' && onSwitchToFiles && (
          <button
            type="button"
            onClick={onSwitchToFiles}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-3.5 text-[13px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
          >
            <IconUpload size={14} />
            <span>顺便分享该课资料外链</span>
          </button>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-3.5 text-[13px] font-medium text-[#424D5C] hover:text-[#16202C]"
        >
          <IconPlus size={14} />
          <span>继续投稿</span>
        </button>
      </div>
    </div>
  );
}
