import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import type { AccessMode, AuthSessionUser, UserRole } from '@/types/domain';

export const SESSION_COOKIE_NAME = 'zx_session';
type AccessScope = 'catalog' | 'member' | 'reviewer';

function parseRole(value: string | undefined): UserRole {
  return value === 'REVIEWER' || value === 'ADMIN' ? value : 'USER';
}

export function isDevAuthMockEnabled() {
  return process.env.NODE_ENV === 'development' && process.env.DEV_AUTH_MOCK === 'true';
}

export function isMockUploadEnabled() {
  return process.env.NODE_ENV === 'development' && process.env.STORAGE_MODE === 'mock';
}

function getAccessMode(): AccessMode {
  const value = process.env.ACCESS_MODE;
  return value === 'ZJU_ALL' || value === 'PUBLIC_CATALOG' ? value : 'WHITELIST';
}

function verifiedUserId(token: string | undefined): string | null {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32 || !token || token.length > 2048) return null;

  const parts = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!parts) return null;
  const [, payload, signature] = parts;
  const expected = createHmac('sha256', secret).update(`zx-session-v1.${payload}`).digest('base64url');
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims?.sub === 'string' && claims.sub &&
      Number.isSafeInteger(claims.exp) && claims.exp > Math.floor(Date.now() / 1000)
      ? claims.sub
      : null;
  } catch {
    return null;
  }
}

export async function resolveSession(token?: string): Promise<AuthSessionUser | null> {
  if (isDevAuthMockEnabled()) {
    const zjuId = process.env.DEV_AUTH_MOCK_ZJU_ID || '3230100001';
    const role = parseRole(process.env.DEV_AUTH_MOCK_ROLE || 'ADMIN');
    const where = { zjuId };
    const user = await prisma.user.findUnique({ where }) ?? await prisma.user.upsert({
      where,
      update: {},
      create: {
        zjuId,
        name: '求是小星',
        nickname: '求是小星',
        college: '生物医学工程与仪器科学学院',
        isWhitelisted: true,
      },
    });
    return { ...user, role, isMock: true };
  }

  const id = verifiedUserId(token);
  if (!id) return null;

  const user = await prisma.user.findUnique({ where: { id } });
  return user ? { ...user, role: parseRole(user.role), isMock: false } : null;
}

export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies();
  return resolveSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);
});

export function canReview(user: AuthSessionUser | null) {
  return user?.role === 'ADMIN' || user?.role === 'REVIEWER';
}

export function accessStatus(user: AuthSessionUser | null, scope: AccessScope) {
  const mode = getAccessMode();
  if (scope === 'catalog' && mode === 'PUBLIC_CATALOG') return 200;
  if (!user) return 401;
  if (mode === 'WHITELIST' && !user.isWhitelisted) return 403;
  if (scope === 'reviewer' && !canReview(user)) return 403;
  return 200;
}

export async function requirePageAccess(scope: 'catalog' | 'member') {
  const status = accessStatus(await getCurrentUser(), scope);
  if (status === 401) redirect('/login');
  if (status !== 200) notFound();
}

export async function requireAdminUser() {
  const user = await getCurrentUser();
  const status = accessStatus(user, 'reviewer');
  if (status === 401) redirect('/login');
  if (!user || status !== 200) notFound();
  return user;
}

export async function requireApiUser(scope: 'member' | 'reviewer' = 'member') {
  const user = await getCurrentUser();
  const status = accessStatus(user, scope);
  if (status !== 200 || !user) {
    return {
      response: NextResponse.json({
        ok: false,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        error: status === 401 ? '请先完成校内身份认证' : '当前账号没有访问权限',
      }, { status }),
    };
  }
  return { user };
}
