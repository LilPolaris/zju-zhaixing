'use client';

import { useState } from 'react';
import { IconThumbDown, IconThumbUp } from '@tabler/icons-react';
import type { VoteReviewResponse } from '@/types/domain';

interface VoteButtonsProps {
  reviewId: string;
  initialUpvotes: number;
  initialDownvotes: number;
  initialMyVote: 1 | -1 | 0;
  onVoteChange?: (next: { upvotes: number; downvotes: number; myVote: 1 | -1 | 0 }) => void;
}

/**
 * 核心开发专属目录：src/components/course-detail/
 * 已接通 POST /api/reviews/[id]/vote（免登录访客 Cookie 投票，一人一票，重复点击取消）
 */
export function VoteButtons({
  reviewId,
  initialUpvotes,
  initialDownvotes,
  initialMyVote,
  onVoteChange,
}: VoteButtonsProps) {
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [myVote, setMyVote] = useState<1 | -1 | 0>(initialMyVote);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVote = async (target: 1 | -1) => {
    if (loading) return;
    setLoading(true);
    setErrorMsg(null);
    const nextValue: 1 | -1 | 0 = myVote === target ? 0 : target;
    try {
      const res = await fetch(`/api/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: nextValue }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(json?.error || '投票暂未成功，请稍后再试');
        return;
      }
      const data = json as VoteReviewResponse;
      if (data?.ok) {
        setUpvotes(data.upvotes);
        setDownvotes(data.downvotes);
        setMyVote(data.myVote);
        onVoteChange?.({
          upvotes: data.upvotes,
          downvotes: data.downvotes,
          myVote: data.myVote,
        });
      }
    } catch {
      setErrorMsg('网络异常，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={loading}
        aria-pressed={myVote === 1}
        aria-label={`赞同这篇评价，当前 ${upvotes} 票`}
        onClick={() => handleVote(1)}
        className={[
          'inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-3 py-1 text-[12px] transition-colors disabled:opacity-60',
          myVote === 1
            ? 'border-[#003F88] bg-[#EEF5FD] font-semibold text-[#003F88]'
            : 'border-[#E8ECF1] bg-white text-[#424D5C] hover:bg-[#F7F9FB] hover:text-[#16202C]',
        ].join(' ')}
      >
        <IconThumbUp size={14} />
        <span>赞同</span>
        <span className="font-mono">{upvotes}</span>
      </button>

      <button
        type="button"
        disabled={loading}
        aria-pressed={myVote === -1}
        aria-label={`反对这篇评价，当前 ${downvotes} 票`}
        onClick={() => handleVote(-1)}
        className={[
          'inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-3 py-1 text-[12px] transition-colors disabled:opacity-60',
          myVote === -1
            ? 'border-[#D13D38] bg-[#FCECEB] font-semibold text-[#D13D38]'
            : 'border-[#E8ECF1] bg-white text-[#647080] hover:bg-[#F7F9FB] hover:text-[#16202C]',
        ].join(' ')}
      >
        <IconThumbDown size={14} />
        <span>反对</span>
        <span className="font-mono">{downvotes}</span>
      </button>

      {errorMsg && (
        <span className="text-[11.5px] text-[#D13D38]">{errorMsg}</span>
      )}
    </div>
  );
}
