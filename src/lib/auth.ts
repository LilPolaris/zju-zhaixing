import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import type { AuthSessionUser, UserRole } from '@/types/domain';

const SESSION_COOKIE_NAME = 'zx_session_zju_id';

function isValidRole(value: string | undefined): value is UserRole {
  return value === 'USER' || value === 'REVIEWER' || value === 'ADMIN';
}

/**
 * 获取当前校内认证用户：
 * - 当 DEV_AUTH_MOCK=true 时，本地免登录自动返回演示认证用户（默认求是小星，可在 .env 切换角色）。
 * - 正式环境关闭 DEV_AUTH_MOCK 后，校验校内统一身份认证签发的 HttpOnly 会话 Cookie。
 */
export async function getCurrentUser(): Promise<AuthSessionUser | null> {
  const isMockEnabled = process.env.DEV_AUTH_MOCK === 'true';

  if (isMockEnabled) {
    const mockZjuId = process.env.DEV_AUTH_MOCK_ZJU_ID || '3230100001';
    const rawRole = process.env.DEV_AUTH_MOCK_ROLE || 'ADMIN';
    const role: UserRole = isValidRole(rawRole) ? rawRole : 'ADMIN';

    const where = { zjuId: mockZjuId };
    const user = await prisma.user.findUnique({ where }) ?? await prisma.user.upsert({
      where,
      update: { zjuId: mockZjuId },
      create: {
        zjuId: mockZjuId,
        name: '求是小星',
        nickname: '求是小星',
        email: `${mockZjuId}@zju.edu.cn`,
        college: '生物医学工程与仪器科学学院',
        role,
        isWhitelisted: true,
      },
    });

    return {
      id: user.id,
      zjuId: user.zjuId,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      college: user.college,
      role: isValidRole(user.role) ? user.role : 'USER',
      isWhitelisted: user.isWhitelisted,
      isMock: true,
    };
  }

  const cookieStore = await cookies();
  const zjuId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!zjuId) {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { zjuId } });
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    zjuId: user.zjuId,
    name: user.name,
    nickname: user.nickname,
    email: user.email,
    college: user.college,
    role: isValidRole(user.role) ? user.role : 'USER',
    isWhitelisted: user.isWhitelisted,
    isMock: false,
  };
}

export async function requireAuthUser(): Promise<AuthSessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdminUser(): Promise<AuthSessionUser> {
  const user = await requireAuthUser();
  if (user.role !== 'ADMIN' && user.role !== 'REVIEWER') {
    throw new Error('FORBIDDEN');
  }
  return user;
}
