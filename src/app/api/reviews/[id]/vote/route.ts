import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

/**
 * POST /api/reviews/[id]/vote
 * 核心写入接口 2：单账号赞同/反对投票（一人一票防刷，传 0 取消投票）
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: '请先完成校内身份认证' }, { status: 401 });
  }

  const { id: reviewId } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = voteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'value 必须为 1（赞同）、-1（反对）或 0（取消）' },
      { status: 400 },
    );
  }

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, status: true },
  });

  if (!review || review.status !== 'PUBLISHED') {
    return NextResponse.json({ ok: false, error: '该评价不存在或尚未发布' }, { status: 404 });
  }

  const { value } = parsed.data;
  if (value === 0) {
    await prisma.reviewVote.deleteMany({
      where: { reviewId, userId: user.id },
    });
  } else {
    await prisma.reviewVote.upsert({
      where: { reviewId_userId: { reviewId, userId: user.id } },
      update: { value },
      create: { reviewId, userId: user.id, value },
    });
  }

  const allVotes = await prisma.reviewVote.findMany({
    where: { reviewId },
    select: { value: true },
  });

  let upvotes = 0;
  let downvotes = 0;
  for (const v of allVotes) {
    if (v.value > 0) upvotes += 1;
    else if (v.value < 0) downvotes += 1;
  }

  return NextResponse.json({
    ok: true,
    reviewId,
    myVote: value,
    upvotes,
    downvotes,
    netVotes: upvotes - downvotes,
  });
}
