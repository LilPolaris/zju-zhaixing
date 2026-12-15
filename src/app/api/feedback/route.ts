import crypto from 'crypto';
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

const feedbackSchema = z.object({
  /** 蜜罐字段：正常用户不可见且不填写 */
  website: z.string().max(100).optional(),
  category: z.enum([
    'COURSE_CORRECTION',
    'COPYRIGHT_COMPLAINT',
    'PRIVACY_DELETE',
    'BROKEN_RESOURCE',
    'FEATURE_SUGGESTION',
  ]),
  reference: z.string().trim().max(300).optional(),
  content: z
    .string()
    .trim()
    .min(5, '请至少填写 5 个字的具体情况说明')
    .max(2000, '反馈内容请控制在 2000 字以内'),
  contact: z.string().trim().max(120).optional(),
});

/**
 * POST /api/feedback
 * 前台免登录站内反馈/投诉入口：复用 ContentReport（targetType='SITE_FEEDBACK'）持久化并直达后台管理员收件箱
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`feedback:${ip}`, 20, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `提交过于频繁，请 ${rate.retryAfterSec} 秒后再试` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || '反馈参数不合法' },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      ticketId: 'FB-IGNORED',
      message: '已收到你的反馈，我们会尽快核实处理',
    });
  }

  const cookieStore = await cookies();
  const { voterKey, isNew } = resolveOrCreateVoterKey(
    cookieStore.get(VOTER_COOKIE_NAME)?.value,
  );

  const ticketId = `FB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  try {
    await prisma.contentReport.create({
      data: {
        targetType: 'SITE_FEEDBACK',
        targetId: ticketId,
        voterKey,
        reason: data.category,
        detail: JSON.stringify({
          content: data.content,
          reference: data.reference || null,
          contact: data.contact || null,
        }),
      },
    });

    const response = NextResponse.json(
      {
        ok: true,
        ticketId,
        message: '已送达后台管理员收件箱，我们会尽快核实处理',
      },
      { status: 201 },
    );

    if (isNew) {
      response.cookies.set(VOTER_COOKIE_NAME, voterKey, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 180,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: '反馈提交失败，请稍后重试' },
      { status: 500 },
    );
  }
}
