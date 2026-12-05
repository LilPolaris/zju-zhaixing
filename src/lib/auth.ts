import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AuthSessionUser, UserRole } from '@/types/domain';

export const ADMIN_COOKIE_NAME = 'zx_admin_session';

function isValidRole(value: string | undefined): value is UserRole {
  return value === 'USER' || value === 'REVIEWER' || value === 'ADMIN';
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    'dev-local-admin-secret-only'
  );
}

function signPayload(payloadB64: string): string {
  return createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
}

export function createAdminSessionToken(label = '审核管理员'): string {
  const payload = {
    role: 'ADMIN' as const,
    name: label,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 天有效
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): AuthSessionUser | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expected = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      name?: string;
      exp?: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    const role: UserRole = isValidRole(parsed.role) ? parsed.role : 'ADMIN';
    return {
      id: 'admin-session',
      zjuId: 'ADMIN',
      name: parsed.name || '审核管理员',
      nickname: parsed.name || '审核管理员',
      email: null,
      college: null,
      role,
      isWhitelisted: true,
      isMock: false,
    };
  } catch {
    return null;
  }
}

export function verifyAdminPassword(input: string): { ok: boolean; error?: string } {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (!configured) {
    return {
      ok: false,
      error: '服务端尚未配置 ADMIN_PASSWORD 环境变量，请在 Vercel / .env 中设置管理员口令',
    };
  }
  const a = Buffer.from(input);
  const b = Buffer.from(configured);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, error: '管理员口令不正确' };
  }
  return { ok: true };
}

/**
 * 获取当前后台管理员会话（前台浏览与投稿全面免登录，仅 /admin 审核端调用）：
 * - 当 DEV_AUTH_MOCK=true 时，本地开发自动直通管理员态；
 * - 线上关闭 DEV_AUTH_MOCK 后，严格校验 HttpOnly 签名 Cookie（zx_admin_session）。
 */
export async function getAdminSession(): Promise<AuthSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  if (verified) {
    return verified;
  }

  if (process.env.DEV_AUTH_MOCK === 'true') {
    const rawRole = process.env.DEV_AUTH_MOCK_ROLE || 'ADMIN';
    const role: UserRole = rawRole === 'REVIEWER' ? 'REVIEWER' : 'ADMIN';
    return {
      id: 'dev-admin-mock',
      zjuId: process.env.DEV_AUTH_MOCK_ZJU_ID || 'ADMIN_DEV',
      name: '本地开发管理员',
      nickname: '本地管理员',
      email: null,
      college: null,
      role,
      isWhitelisted: true,
      isMock: true,
    };
  }

  return null;
}

/** 向后兼容别名（供历史组件或页面引用） */
export async function getCurrentUser(): Promise<AuthSessionUser | null> {
  return getAdminSession();
}

export async function requireAdminUser(): Promise<AuthSessionUser> {
  const admin = await getAdminSession();
  if (!admin || (admin.role !== 'ADMIN' && admin.role !== 'REVIEWER')) {
    throw new Error('UNAUTHORIZED');
  }
  return admin;
}
