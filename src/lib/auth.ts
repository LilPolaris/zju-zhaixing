import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AuthSessionUser, UserRole } from '@/types/domain';

export const ADMIN_COOKIE_NAME = 'zx_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24;

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getSessionVersion(): string {
  return process.env.ADMIN_SESSION_VERSION?.trim() || '1';
}

function isValidRole(value: string | undefined): value is UserRole {
  return value === 'USER' || value === 'REVIEWER' || value === 'ADMIN';
}

/**
 * 读取签名密钥：
 * - 生产环境必须配置至少 32 位的独立 ADMIN_SESSION_SECRET，严禁回退到硬编码默认密钥；
 * - 仅非生产本地开发可回退到开发默认密钥。
 */
function getSigningSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (IS_PRODUCTION) {
    return null;
  }
  return secret || 'dev-local-admin-secret-only-not-for-prod';
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createAdminSessionToken(label = '审核管理员'): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload = {
    role: 'ADMIN' as const,
    name: label,
    v: getSessionVersion(),
    exp: Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): AuthSessionUser | null {
  if (!token) return null;
  const secret = getSigningSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expected = signPayload(payloadB64, secret);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      name?: string;
      v?: string;
      exp?: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    if ((parsed.v ?? '1') !== getSessionVersion()) {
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
  if (!getSigningSecret()) {
    return {
      ok: false,
      error: '生产环境必须配置至少 32 位的 ADMIN_SESSION_SECRET 签名密钥，已拒绝签发会话',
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
 * - 生产环境强制关闭 DEV_AUTH_MOCK，且未配置 ADMIN_SESSION_SECRET 时直接拒绝会话；
 * - 仅非生产本地开发开启 DEV_AUTH_MOCK=true 时允许直通管理员态。
 */
export async function getAdminSession(): Promise<AuthSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  if (verified) {
    return verified;
  }

  if (!IS_PRODUCTION && process.env.DEV_AUTH_MOCK === 'true') {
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

/** 向后兼容别名 */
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
