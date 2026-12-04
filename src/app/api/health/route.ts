import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'zju-zhaixing',
    authMock: process.env.DEV_AUTH_MOCK === 'true',
    timestamp: new Date().toISOString(),
  });
}
