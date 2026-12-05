import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const checkDb = request.nextUrl.searchParams.get('db') === '1';
  const devMockActive =
    process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_MOCK === 'true';

  if (!checkDb) {
    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      authMock: devMockActive,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    // 除课程与方案外，主动探测新版 schema 关键字段，防止库表落后漏报
    const [courseCount, planCount, reviewCount, resourceCount] = await Promise.all([
      prisma.course.count(),
      prisma.curriculumPlan.count(),
      prisma.review.count(),
      prisma.courseResource.count(),
      prisma.courseResource.findFirst({ select: { id: true, accessCode: true, revisionCount: true } }),
      prisma.reviewVote.findFirst({ select: { id: true, voterKey: true } }),
      prisma.manuscriptSequence.findFirst({ select: { prefix: true, number: true } }),
    ]);

    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      database: 'connected',
      schemaVerified: true,
      counts: {
        courses: courseCount,
        curriculumPlans: planCount,
        reviews: reviewCount,
        resources: resourceCount,
      },
      authMock: devMockActive,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        service: 'zju-zhaixing',
        database: 'error',
        error: error instanceof Error ? error.message : 'Database connection or schema check failed',
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
