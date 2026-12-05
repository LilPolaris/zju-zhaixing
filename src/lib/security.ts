import { cookies } from 'next/headers';
import { randomUUID } from 'node:crypto';

export const VOTER_COOKIE_NAME = 'zx_voter_id';

/**
 * 严格校验外链协议白名单，仅允许 http:// 或 https://，防止 javascript:/data: 注入
 */
export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * 读取客户端 IP（兼容 Vercel x-forwarded-for / x-real-ip）
 */
export function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

const rateBucket = new Map<string, { count: number; resetAt: number }>();

/**
 * 轻量内存滑动窗口限流（用于免登录投稿与投票防脚本刷接口）
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateBucket.get(key);

  if (!entry || now >= entry.resetAt) {
    // 偶尔清理过期桶防止内存增长
    if (rateBucket.size > 2000) {
      for (const [k, v] of rateBucket) {
        if (now >= v.resetAt) rateBucket.delete(k);
      }
    }
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * 读取当前匿名访客投票标识（仅读，不写 Cookie；适用于 Server Component）
 */
export async function getVoterKey(): Promise<string | undefined> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(VOTER_COOKIE_NAME)?.value?.trim();
    return val || undefined;
  } catch {
    return undefined;
  }
}

/**
 * 为投票 API 生成或复用匿名访客标识
 */
export function resolveOrCreateVoterKey(existing?: string): {
  voterKey: string;
  isNew: boolean;
} {
  if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
    return { voterKey: existing, isNew: false };
  }
  return { voterKey: randomUUID(), isNew: true };
}
