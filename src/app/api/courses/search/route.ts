import { NextRequest, NextResponse } from 'next/server';
import { searchCoursesQuick } from '@/lib/queries';
import { checkRateLimit, getClientIp } from '@/lib/security';

/**
 * GET /api/courses/search?q=模电&limit=8
 * 轻量实时联想搜课接口（供顶栏 Typeahead 与 /submit 选课框复用）
 */
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`course-search:${ip}`, 120, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: '搜索过于频繁，请稍后再试' },
      { status: 429 },
    );
  }

  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
  const rawLimit = Number(request.nextUrl.searchParams.get('limit') ?? '8');
  const limit = Number.isFinite(rawLimit)
    ? Math.min(20, Math.max(1, Math.floor(rawLimit)))
    : 8;

  if (!q || q.length > 60 || (/^[a-z0-9\s-]+$/i.test(q) && q.length < 2)) {
    return NextResponse.json({ ok: true, items: [] });
  }

  const items = await searchCoursesQuick(q, limit);
  return NextResponse.json(
    { ok: true, items },
    {
      headers: {
        'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=300',
      },
    },
  );
}
