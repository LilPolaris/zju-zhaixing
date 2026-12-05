import { NextResponse, type NextRequest } from 'next/server';
import { accessStatus, resolveSession, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '') || '/';
  if (path === '/login' || path === '/robots.txt') return NextResponse.next();

  const scope = /^\/admin(?:\/|$)/.test(path)
    ? 'reviewer'
    : /^(\/courses|\/curriculum|\/about|\/teachers\/[^/]+)$/.test(path)
      ? 'catalog'
      : 'member';
  const user = await resolveSession(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const status = accessStatus(user, scope);
  if (status === 401) return NextResponse.redirect(new URL('/login', request.url));
  if (status === 403) return new NextResponse('当前账号没有访问权限', { status });
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api(?:/|$)|_next/static(?:/|$)|_next/image(?:/|$)|favicon\\.ico$).*)'],
  runtime: 'nodejs',
};
