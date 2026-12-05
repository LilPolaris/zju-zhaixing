import { NextResponse } from 'next/server';

import { isDevAuthMockEnabled } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'zju-zhaixing',
    authMock: isDevAuthMockEnabled(),
    timestamp: new Date().toISOString(),
  });
}
