import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { manuscriptTransaction } from '@/lib/manuscript';
import { getReportHideThreshold } from '@/lib/moderation';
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
 * 前台免登录举报接口：按匿名访客 Cookie 去重，达到阈值后自动将已发布内容降级为 PENDING 暂隐
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`report:${ip}`, 20, 10 * 60 * 1000);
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
  const threshold = getReportHideThreshold();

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

        const autoHidden = reportCount >= threshold;
        await tx.review.update({
          where: { id: targetId },
          data: {
            reportCount,
            ...(autoHidden
              ? {
                  status: 'PENDING',
                  reviewComment: `收到 ${reportCount} 位访客举报（最新原因：${reason}），已自动暂隐待管理员复核`,
                }
              : {}),
          },
        });

        if (autoHidden) {
          await tx.auditLog.create({
            data: {
              actorUserId: null,
              action: 'AUTO_HIDDEN_BY_REPORTS',
              targetType: 'REVIEW',
              targetId,
              summary: JSON.stringify({
                manuscriptCode: target.manuscriptCode,
                reportCount,
                latestReason: reason,
              }),
            },
          });
        }

        return { reportCount, autoHidden };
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

      const autoHidden = reportCount >= threshold;
      await tx.courseResource.update({
        where: { id: targetId },
        data: {
          reportCount,
          ...(autoHidden
            ? {
                status: 'PENDING',
                reviewComment: `收到 ${reportCount} 位访客举报（最新原因：${reason}），已自动暂隐待管理员复核`,
              }
            : {}),
        },
      });

      if (autoHidden) {
        await tx.auditLog.create({
          data: {
            actorUserId: null,
            action: 'AUTO_HIDDEN_BY_REPORTS',
            targetType: 'RESOURCE',
            targetId,
            summary: JSON.stringify({
              manuscriptCode: target.manuscriptCode,
              reportCount,
              latestReason: reason,
            }),
          },
        });
      }

      return { reportCount, autoHidden };
    });

    const response = NextResponse.json({
      ok: true,
      targetType,
      targetId,
      reportCount: result.reportCount,
      autoHidden: result.autoHidden,
      message: result.autoHidden
        ? '已收到你的反馈，该内容已达到暂隐阈值并转入管理员复核队列'
        : '已收到你的反馈，管理员将在后台尽快核查处理',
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
