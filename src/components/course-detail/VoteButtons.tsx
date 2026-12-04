'use client';

import { useState } from 'react';
import { IconThumbDown, IconThumbUp } from '@tabler/icons-react';
import type { VoteReviewResponse } from '@/types/domain';

interface VoteButtonsProps {
  reviewId: string;
  initialUpvotes: number;
  initialDownvotes: number;
  initialMyVote: 1 | -1 | 0;
}

/**
 * 核心开发专属目录：src/components/course-detail/
 * 已接通 POST /api/reviews/[id]/vote（一人一票，重复点击取消）
 */
export function VoteButtons({
  reviewId,
  initialUpvotes,
  initialDownvotes,
  initialMyVote,
}: VoteButtonsProps) {
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [myVote, setMyVote] = useState<1 | -1 | 0>(initialMyVote);
  const [loading, setLoading] = useState(false);

  const handleVote = async (target: 1 | -1) => {
    if (loading) return;
    setLoading(true);
    const nextValue: 1 | -1 | 0 = myVote === target ? 0 : target;
    try {
      const res = await fetch(`/api/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: nextValue }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as VoteReviewResponse;
      if (data.ok) {
        setUpvotes(data.upvotes);
        setDownvotes(data.downvotes);
        setMyVote(data.myVote);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => handleVote(1)}
        className={[
          'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[12px] transition-colors',
          myVote === 1
            ? 'border-[#003F88] bg-[#EEF5FD] font-semibold text-[#003F88]'
            : 'border-[#E8ECF1] bg-white text-[#647080] hover:bg-[#F7F9FB]',
        ].join(' ')}
      >
        <IconThumbUp size={13} />
        <span className="font-mono">{upvotes}</span>
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => handleVote(-1)}
        className={[
          'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[12px] transition-colors',
          myVote === -1
            ? 'border-[#D13D38] bg-[#FCECEB] font-semibold text-[#D13D38]'
            : 'border-[#E8ECF1] bg-white text-[#647080] hover:bg-[#F7F9FB]',
        ].join(' ')}
      >
        <IconThumbDown size={13} />
        <span className="font-mono">{downvotes}</span>
      </button>
    </div>
  );
}
