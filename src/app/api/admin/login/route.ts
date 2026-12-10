import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  verifyAdminPassword,
} from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/security';

const loginSchema = z.object({
  password: z.string().min(1, '请输入管理员口令').max(128),
  label: z.string().trim().max(32).optional(),
});

/**
 * POST /api/admin/login
 * 后台管理员口令登录，签发 HttpOnly 签名 Cookie
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `尝试次数过多，请 ${rate.retryAfterSec} 秒后再试` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || '请输入管理员口令' },
      { status: 400 },
    );
  }

  const check = verifyAdminPassword(parsed.data.password);
  if (!check.ok) {
    return NextResponse.json({ ok: false, error: check.error }, { status: 401 });
  }

  const token = createAdminSessionToken(parsed.data.label || '审核管理员');
  if (!token) {
    return NextResponse.json(
      { ok: false, error: '服务端缺少至少 32 位的 ADMIN_SESSION_SECRET 签名密钥，无法签发会话' },
      { status: 500 },
    );
  }
  const response = NextResponse.json({ ok: true, message: '管理员登录成功' });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });

  return response;
}
