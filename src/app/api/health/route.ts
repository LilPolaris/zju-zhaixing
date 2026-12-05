import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const checkDb = request.nextUrl.searchParams.get('db') === '1';
  if (!checkDb) {
    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      authMock: process.env.DEV_AUTH_MOCK === 'true',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const [courseCount, planCount] = await Promise.all([
      prisma.course.count(),
      prisma.curriculumPlan.count(),
    ]);
    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      database: 'connected',
      counts: { courses: courseCount, curriculumPlans: planCount },
      authMock: process.env.DEV_AUTH_MOCK === 'true',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        service: 'zju-zhaixing',
        database: 'error',
        error: error instanceof Error ? error.message : 'Database connection failed',
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
