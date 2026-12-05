import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/auth';

/**
 * POST /api/admin/logout
 * 退出后台管理员会话
 */
export async function POST() {
  const response = NextResponse.json({ ok: true, message: '已退出管理员登录' });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
