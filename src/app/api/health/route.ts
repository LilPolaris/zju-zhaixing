import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getModerationMode, isRewardIdentityCollectionEnabled } from '@/lib/moderation';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const checkDb = request.nextUrl.searchParams.get('db') === '1';
  const devMockActive =
    process.env.NODE_ENV !== 'production' && process.env.DEV_AUTH_MOCK === 'true';
  const moderationMode = getModerationMode();
  const rewardIdentityCollection = isRewardIdentityCollectionEnabled();

  if (!checkDb) {
    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      authMock: devMockActive,
      moderationMode,
      rewardIdentityCollection,
      timestamp: new Date().toISOString(),
    });
  }

  // 数据库深度检查仅对管理员会话开放，避免公有接口成为数据库探测/压测入口
  const admin = await getAdminSession().catch(() => null);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: '需要管理员登录后查看数据库健康详情' },
      { status: 401 },
    );
  }

  try {
    const [
      courseCount,
      courseCodeCount,
      planCount,
      moduleCount,
      mappingCount,
      reviewCount,
      resourceCount,
    ] = await Promise.all([
      prisma.course.count(),
      prisma.courseCode.count(),
      prisma.curriculumPlan.count(),
      prisma.curriculumModule.count(),
      prisma.curriculumCourse.count(),
      prisma.review.count(),
      prisma.courseResource.count(),
      prisma.courseCode.findFirst({ select: { id: true, code: true, isPrimary: true } }),
      prisma.curriculumCourse.findFirst({ select: { id: true, courseCode: true } }),
      prisma.review.findFirst({
        select: { id: true, tagsJson: true, reportCount: true, courseCodeSnapshot: true },
      }),
      prisma.courseResource.findFirst({
        select: {
          id: true,
          accessCode: true,
          revisionCount: true,
          reportCount: true,
          courseCodeSnapshot: true,
        },
      }),
      prisma.reviewVote.findFirst({ select: { id: true, voterKey: true } }),
      prisma.manuscriptSequence.findFirst({ select: { prefix: true, number: true } }),
      prisma.contentReport.findFirst({ select: { id: true } }),
    ]);

    return NextResponse.json({
      ok: true,
      service: 'zju-zhaixing',
      database: 'connected',
      schemaVerified: true,
      moderationMode,
      rewardIdentityCollection,
      counts: {
        courses: courseCount,
        courseCodes: courseCodeCount,
        curriculumPlans: planCount,
        curriculumModules: moduleCount,
        curriculumCourses: mappingCount,
        reviews: reviewCount,
        resources: resourceCount,
      },
      authMock: devMockActive,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        service: 'zju-zhaixing',
        database: 'error',
        error: 'Database connection or schema check failed',
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
