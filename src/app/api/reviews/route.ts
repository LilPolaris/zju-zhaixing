import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/auth';
import { sanitizeCourseTags } from '@/lib/course-search';
import { allocateManuscriptCode, manuscriptTransaction } from '@/lib/manuscript';
import { evaluateReviewModeration } from '@/lib/moderation';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp, isSafeHttpUrl } from '@/lib/security';

const nullableScore = z.number().int().min(1).max(5).nullable().optional();

const createReviewSchema = z
  .object({
    /** 蜜罐字段：正常用户留空，用于拦截自动灌水脚本 */
    website: z.string().max(100).optional(),
    manuscriptCode: z.string().trim().min(3).max(40).optional(),
    courseCode: z.string().trim().min(1, '请关联课程号'),
    term: z.string().trim().min(2, '请填写修读学年及学期').max(60),
    teacherNamesText: z.string().trim().min(1, '请填写任课教师（未知可填“未知”）').max(120),
    teachingClass: z.string().trim().max(80).optional(),
    campuses: z.array(z.string().trim()).optional(),
    campusOther: z.string().trim().max(80).optional(),
    enrollmentRole: z
      .enum([
        'MAJOR_REQUIRED',
        'MAJOR_ELECTIVE',
        'CROSS_MAJOR_ELECTIVE',
        'MINOR',
        'GENERAL_ELECTIVE',
        'OTHER',
      ])
      .optional(),
    enrollmentRoleOther: z.string().trim().max(80).optional(),
    finalGrade: z.string().trim().max(40).optional(),
    signatureMode: z.enum(['REAL_NAME', 'NICKNAME', 'ANONYMOUS']),
    displayAuthor: z.string().trim().max(60).optional(),
    internalName: z.string().trim().max(60).optional(),
    internalStudentId: z.string().trim().max(32).optional(),
    internalContact: z.string().trim().max(100).optional(),
    authorCollege: z.string().trim().max(80).optional(),
    sourceType: z.enum(['ORIGINAL', 'CC98_REPOST', 'AUTHORIZED_REPOST']).default('ORIGINAL'),
    sourceUrlOrCitation: z.string().trim().max(500).optional(),
    sourceAttributionNote: z.string().trim().max(300).optional(),
    ratingRecommend: nullableScore,
    ratingDifficulty: nullableScore,
    ratingWorkload: nullableScore,
    ratingExam: nullableScore,
    ratingGain: nullableScore,
    submissionMode: z.enum(['INLINE_TEXT', 'EXTERNAL_LINK', 'DOCUMENT_FILE']),
    contentMarkdown: z.string().max(40000).optional(),
    documentFileName: z.string().trim().max(200).optional(),
    documentFileUrl: z.string().trim().max(500).optional(),
    externalContentUrl: z.string().trim().max(500).optional(),
    externalAccessNote: z.string().trim().max(300).optional(),
    recommendedResources: z.string().max(5000).optional(),
    tags: z.array(z.string().trim().max(24)).max(10).optional(),
    rightsConfirmed: z.literal(true, {
      errorMap: () => ({ message: '请先勾选内容使用授权与隐私自查确认声明' }),
    }),
    internalNote: z.string().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.signatureMode !== 'ANONYMOUS' && !data.displayAuthor?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['displayAuthor'],
        message: '选择实名或昵称署名时，必须填写希望公开显示的署名',
      });
    }
    if (data.sourceType !== 'ORIGINAL' && !data.sourceUrlOrCitation?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sourceUrlOrCitation'],
        message: '转载稿件必须填写原文链接或可核对的出处',
      });
    }
    if (
      data.sourceUrlOrCitation?.trim() &&
      /^https?:|javascript:|data:/i.test(data.sourceUrlOrCitation.trim()) &&
      !isSafeHttpUrl(data.sourceUrlOrCitation)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sourceUrlOrCitation'],
        message: '转载链接仅支持 http:// 或 https:// 协议',
      });
    }
    if (data.submissionMode === 'INLINE_TEXT' && !data.contentMarkdown?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contentMarkdown'],
        message: '选择直接填写正文时，正文不能为空',
      });
    }
    if (data.submissionMode === 'DOCUMENT_FILE') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['submissionMode'],
        message: '站内已取消文件直传，请选择「提供稿件外链」并粘贴网盘/文档链接与提取码',
      });
    }
    if (data.submissionMode === 'EXTERNAL_LINK') {
      if (!data.externalContentUrl?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['externalContentUrl'],
          message: '选择提供稿件外链时，必须填写可访问链接',
        });
      } else if (!isSafeHttpUrl(data.externalContentUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['externalContentUrl'],
          message: '外链地址必须以 http:// 或 https:// 开头',
        });
      }
    }
  });

/**
 * GET /api/reviews?mine=1
 * 仅后台管理员可查询稿件状态列表；前台免登录场景无需暴露个人列表
 */
export async function GET(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ ok: false, error: '仅管理员可查询内部稿件队列' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get('mine') !== '1') {
    return NextResponse.json(
      { ok: false, error: '公开评价请通过服务端只读查询封装读取' },
      { status: 400 },
    );
  }

  const items = await prisma.review.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 50,
    select: {
      id: true,
      manuscriptCode: true,
      term: true,
      teacherNamesText: true,
      signatureMode: true,
      displayAuthor: true,
      submissionMode: true,
      status: true,
      revisionCount: true,
      reviewComment: true,
      rewardEligible: true,
      createdAt: true,
      updatedAt: true,
      course: { select: { code: true, name: true } },
    },
  });

  return NextResponse.json({ ok: true, items });
}

/**
 * POST /api/reviews
 * 核心写入接口 1：免登录提交课程评价进入待审核队列（支持管理员按原 manuscriptCode 返修更新）
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`review:${ip}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `提交过于频繁，请 ${rate.retryAfterSec} 秒后再试` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue?.message || '表单字段校验未通过',
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: false, error: '请求校验失败' }, { status: 400 });
  }

  const course = await prisma.course.findUnique({
    where: { code: data.courseCode },
    select: { id: true, code: true },
  });

  if (!course) {
    return NextResponse.json(
      { ok: false, error: `未找到课程号 ${data.courseCode}，请确认课程号拼写` },
      { status: 404 },
    );
  }

  const isAnonymous = data.signatureMode === 'ANONYMOUS';
  const cleanTags = sanitizeCourseTags(data.tags);
  const softRate = checkRateLimit(`review-auto:${ip}`, 3, 10 * 60 * 1000);
  const moderation = evaluateReviewModeration({
    submissionMode: data.submissionMode,
    contentMarkdown: data.contentMarkdown,
    recommendedResources: data.recommendedResources,
    externalContentUrl: data.externalContentUrl,
    sourceType: data.sourceType,
    softRateExceeded: !softRate.allowed,
  });
  const publishedAt = moderation.status === 'PUBLISHED' ? new Date() : null;

  const commonFields = {
    courseId: course.id,
    term: data.term,
    teacherNamesText: data.teacherNamesText,
    teachingClass: data.teachingClass || null,
    campusesJson: JSON.stringify(data.campuses ?? []),
    campusOther: data.campusOther || null,
    enrollmentRole: data.enrollmentRole || null,
    enrollmentRoleOther: data.enrollmentRoleOther || null,
    finalGrade: data.finalGrade || null,
    signatureMode: data.signatureMode,
    displayAuthor: isAnonymous ? null : data.displayAuthor?.trim() || null,
    internalName: data.internalName?.trim() || null,
    internalStudentId: data.internalStudentId?.trim() || null,
    internalContact: data.internalContact?.trim() || null,
    authorCollege: data.authorCollege?.trim() || '',
    sourceType: data.sourceType,
    sourceUrlOrCitation: data.sourceUrlOrCitation || null,
    sourceAttributionNote: data.sourceAttributionNote || null,
    ratingRecommend: data.ratingRecommend ?? null,
    ratingDifficulty: data.ratingDifficulty ?? null,
    ratingWorkload: data.ratingWorkload ?? null,
    ratingExam: data.ratingExam ?? null,
    ratingGain: data.ratingGain ?? null,
    submissionMode: data.submissionMode,
    contentMarkdown: data.contentMarkdown || null,
    documentFileName: null,
    documentFileUrl: null,
    externalContentUrl: data.externalContentUrl || null,
    externalAccessNote: data.externalAccessNote || null,
    recommendedResources: data.recommendedResources || null,
    tagsJson: JSON.stringify(cleanTags),
    rightsConfirmed: true,
    internalNote: data.internalNote || null,
    rewardEligible: !isAnonymous,
    status: moderation.status,
    publishedAt,
  };

  // 按原稿件编号覆盖返修仅限管理员会话执行，避免免登录任意改写他人稿件
  if (data.manuscriptCode) {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json(
        { ok: false, error: '按原稿件编号返修请联系管理员在后台更新' },
        { status: 403 },
      );
    }

    const updated = await manuscriptTransaction(async (tx) => {
      const existing = await tx.review.findUnique({
        where: { manuscriptCode: data.manuscriptCode },
      });
      if (!existing) {
        return null;
      }

      const next = await tx.review.update({
        where: { id: existing.id },
        data: {
          ...commonFields,
          status: 'PENDING',
          publishedAt: existing.publishedAt,
          reviewComment: null,
          revisionCount: existing.revisionCount + 1,
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: null,
          action: 'REVIEW_REVISED',
          targetType: 'REVIEW',
          targetId: next.id,
          summary: JSON.stringify({
            actor: admin.name,
            manuscriptCode: next.manuscriptCode,
            status: next.status,
            revisionCount: next.revisionCount,
          }),
        },
      });

      return next;
    });

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: `未找到原稿件编号 ${data.manuscriptCode}` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      id: updated.id,
      manuscriptCode: updated.manuscriptCode,
      status: updated.status,
      revisionCount: updated.revisionCount,
      rewardEligible: updated.rewardEligible,
      message: `已沿用原稿件编号 ${updated.manuscriptCode} 更新并重新进入审核队列`,
    });
  }

  const created = await manuscriptTransaction(async (tx) => {
    const manuscriptCode = await allocateManuscriptCode(tx, 'REVIEW', 2026);
    return tx.review.create({
      data: {
        ...commonFields,
        manuscriptCode,
        authorUserId: null,
      },
    });
  });

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      manuscriptCode: created.manuscriptCode,
      status: created.status,
      revisionCount: created.revisionCount,
      rewardEligible: created.rewardEligible,
      message:
        created.status === 'PUBLISHED'
          ? `投稿成功！稿件编号 ${created.manuscriptCode} 已直接发布上线`
          : `投稿成功！已生成稿件编号 ${created.manuscriptCode} 并进入后台待审核队列`,
    },
    { status: 201 },
  );
}
