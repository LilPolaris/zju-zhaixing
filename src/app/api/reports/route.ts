import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { manuscriptTransaction } from '@/lib/manuscript';
import {
  VOTER_COOKIE_NAME,
  checkRateLimit,
  getClientIp,
  resolveOrCreateVoterKey,
} from '@/lib/security';

const reportSchema = z.object({
  targetType: z.enum(['REVIEW', 'RESOURCE']),
  targetId: z.string().trim().min(1, '缺少目标标识'),
  reason: z.enum(['PRIVACY', 'ABUSE', 'BROKEN_LINK', 'SPAM', 'OTHER']),
  detail: z.string().trim().max(500).optional(),
});

/**
 * POST /api/reports
 * 前台免登录举报接口：按访客标识去重记录举报并同步计数、在后台标红排队，不自动下架或暂隐公开内容
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  // 校园网共享出口下应用层仅作宽松兜底，入口硬限流由 Vercel WAF 统一执行
  const rate = checkRateLimit(`report:${ip}`, 80, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `操作过于频繁，请 ${rate.retryAfterSec} 秒后再试` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || '举报参数不合法' },
      { status: 400 },
    );
  }

  const { targetType, targetId, reason, detail } = parsed.data;
  const cookieStore = await cookies();
  const { voterKey, isNew } = resolveOrCreateVoterKey(
    cookieStore.get(VOTER_COOKIE_NAME)?.value,
  );

  try {
    const result = await manuscriptTransaction(async (tx) => {
      if (targetType === 'REVIEW') {
        const target = await tx.review.findUnique({
          where: { id: targetId },
          select: { id: true, status: true, manuscriptCode: true },
        });
        if (!target || target.status !== 'PUBLISHED') {
          throw new Error('NOT_FOUND');
        }

        await tx.contentReport.upsert({
          where: {
            targetType_targetId_voterKey: { targetType, targetId, voterKey },
          },
          create: {
            targetType,
            targetId,
            voterKey,
            reason,
            detail: detail || null,
          },
          update: {
            reason,
            detail: detail || null,
          },
        });

        const reportCount = await tx.contentReport.count({
          where: { targetType, targetId },
        });

        await tx.review.update({
          where: { id: targetId },
          data: { reportCount },
        });

        return { reportCount, autoHidden: false };
      }

      // RESOURCE
      const target = await tx.courseResource.findUnique({
        where: { id: targetId },
        select: { id: true, status: true, manuscriptCode: true },
      });
      if (!target || target.status !== 'PUBLISHED') {
        throw new Error('NOT_FOUND');
      }

      await tx.contentReport.upsert({
        where: {
          targetType_targetId_voterKey: { targetType, targetId, voterKey },
        },
        create: {
          targetType,
          targetId,
          voterKey,
          reason,
          detail: detail || null,
        },
        update: {
          reason,
          detail: detail || null,
        },
      });

      const reportCount = await tx.contentReport.count({
        where: { targetType, targetId },
      });

      await tx.courseResource.update({
        where: { id: targetId },
        data: { reportCount },
      });

      return { reportCount, autoHidden: false };
    });

    const response = NextResponse.json({
      ok: true,
      targetType,
      targetId,
      reportCount: result.reportCount,
      autoHidden: false,
      message: '已收到你的反馈，已标记给管理员尽快核查处理',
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
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') {
      return NextResponse.json(
        { ok: false, error: '目标内容不存在或当前已下架' },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { ok: false, error: '举报提交失败，请稍后重试' },
      { status: 500 },
    );
  }
}
