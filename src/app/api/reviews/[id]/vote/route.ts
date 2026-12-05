import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  VOTER_COOKIE_NAME,
  checkRateLimit,
  getClientIp,
  resolveOrCreateVoterKey,
} from '@/lib/security';

const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

/**
 * POST /api/reviews/[id]/vote
 * 核心写入接口 3：免登录匿名访客赞同/反对投票（基于 HttpOnly 访客 Cookie 防连刷，传 0 取消）
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`vote:${ip}`, 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `操作过于频繁，请 ${rate.retryAfterSec} 秒后再试` },
      { status: 429 },
    );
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

  const cookieStore = await cookies();
  const { voterKey, isNew } = resolveOrCreateVoterKey(
    cookieStore.get(VOTER_COOKIE_NAME)?.value,
  );

  const { value } = parsed.data;
  if (value === 0) {
    await prisma.reviewVote.deleteMany({
      where: { reviewId, voterKey },
    });
  } else {
    await prisma.reviewVote.upsert({
      where: { reviewId_voterKey: { reviewId, voterKey } },
      update: { value },
      create: { reviewId, voterKey, value },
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

  const response = NextResponse.json({
    ok: true,
    reviewId,
    myVote: value,
    upvotes,
    downvotes,
    netVotes: upvotes - downvotes,
  });

  if (isNew) {
    response.cookies.set(VOTER_COOKIE_NAME, voterKey, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}
