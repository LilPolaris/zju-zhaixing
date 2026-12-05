import { NextResponse } from 'next/server';
import { z } from 'zod';
import { attachmentUrl, citationText, httpUrl } from '@/lib/links';
import { requireApiUser } from '@/lib/auth';
import { generateReviewManuscriptCode } from '@/lib/manuscript';
import { prisma } from '@/lib/prisma';

const nullableScore = z.number().int().min(1).max(5).nullable().optional();

const createReviewSchema = z
  .object({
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
    authorCollege: z.string().trim().max(80).optional(),
    sourceType: z.enum(['ORIGINAL', 'CC98_REPOST', 'AUTHORIZED_REPOST']).default('ORIGINAL'),
    sourceUrlOrCitation: z.string().trim().max(500).optional(),
    sourceAttributionNote: z.string().trim().max(300).optional(),
    ratingRecommend: nullableScore,
    ratingDifficulty: nullableScore,
    ratingWorkload: nullableScore,
    ratingExam: nullableScore,
    ratingGain: nullableScore,
    submissionMode: z.enum(['INLINE_TEXT', 'DOCUMENT_FILE', 'EXTERNAL_LINK']),
    contentMarkdown: z.string().max(40000).optional(),
    documentFileName: z.string().trim().max(200).optional(),
    documentFileUrl: z.string().trim().max(500).optional(),
    externalContentUrl: z.string().trim().max(500).optional(),
    externalAccessNote: z.string().trim().max(300).optional(),
    recommendedResources: z.string().max(5000).optional(),
    rightsConfirmed: z.literal(true, {
      errorMap: () => ({ message: '请先勾选内容使用授权与隐私水印确认声明' }),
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
    if ((data.sourceType !== 'ORIGINAL' || data.sourceUrlOrCitation) && !citationText(data.sourceUrlOrCitation)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sourceUrlOrCitation'],
        message: '转载稿件必须填写原文链接或可核对的出处',
      });
    }
    if (data.submissionMode === 'INLINE_TEXT' && !data.contentMarkdown?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contentMarkdown'],
        message: '选择直接填写正文时，正文不能为空',
      });
    }
    if ((data.submissionMode === 'DOCUMENT_FILE' || data.documentFileUrl) && !attachmentUrl(data.documentFileUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['documentFileUrl'],
        message: '选择上传评价文档时，请先上传附件',
      });
    }
    if ((data.submissionMode === 'EXTERNAL_LINK' || data.externalContentUrl) && !httpUrl(data.externalContentUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['externalContentUrl'],
        message: '选择提供稿件链接时，必须填写可访问链接',
      });
    }
  });

/**
 * GET /api/reviews?mine=1
 * 返回当前登录用户的投稿与返修列表（用于 /submit「我的投稿与返修」面板）
 */
export async function GET(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { user } = access;

  const { searchParams } = new URL(request.url);
  if (searchParams.get('mine') !== '1') {
    return NextResponse.json(
      { ok: false, error: '公开评价请通过服务端只读查询封装读取' },
      { status: 400 },
    );
  }

  const items = await prisma.review.findMany({
    where: { authorUserId: user.id },
    orderBy: { updatedAt: 'desc' },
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
 * 核心写入接口 1：提交课程评价进入待审核队列（支持原 manuscriptCode 返修重提）
 */
export async function POST(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { user } = access;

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
    internalName: user.name,
    internalStudentId: user.zjuId,
    internalContact: user.email,
    authorCollege: data.authorCollege || user.college || '生仪学院',
    sourceType: data.sourceType,
    sourceUrlOrCitation: citationText(data.sourceUrlOrCitation),
    sourceAttributionNote: data.sourceAttributionNote || null,
    ratingRecommend: data.ratingRecommend ?? null,
    ratingDifficulty: data.ratingDifficulty ?? null,
    ratingWorkload: data.ratingWorkload ?? null,
    ratingExam: data.ratingExam ?? null,
    ratingGain: data.ratingGain ?? null,
    submissionMode: data.submissionMode,
    contentMarkdown: data.contentMarkdown || null,
    documentFileName: data.documentFileName || null,
    documentFileUrl: attachmentUrl(data.documentFileUrl),
    externalContentUrl: httpUrl(data.externalContentUrl),
    externalAccessNote: data.externalAccessNote || null,
    recommendedResources: data.recommendedResources || null,
    rightsConfirmed: true,
    internalNote: data.internalNote || null,
    rewardEligible: !isAnonymous,
    status: 'PENDING',
  };

  // 原编号返修闭环
  if (data.manuscriptCode) {
    const existing = await prisma.review.findFirst({
      where: { manuscriptCode: data.manuscriptCode, authorUserId: user.id },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: `未找到原稿件编号 ${data.manuscriptCode}` },
        { status: 404 },
      );
    }
    if (existing.status !== 'NEEDS_REVISION') {
      return NextResponse.json({ ok: false, error: '仅已退回稿件可按原编号重提' }, { status: 409 });
    }

    const result = await prisma.review.updateMany({
      where: { id: existing.id, authorUserId: user.id, status: 'NEEDS_REVISION', revisionCount: existing.revisionCount },
      data: {
        ...commonFields,
        reviewComment: null,
        revisionCount: { increment: 1 },
      },
    });
    if (!result.count) {
      return NextResponse.json({ ok: false, error: '稿件状态已变更，请刷新重试' }, { status: 409 });
    }
    const updated = { ...existing, ...commonFields, revisionCount: existing.revisionCount + 1 };

    return NextResponse.json({
      ok: true,
      id: updated.id,
      manuscriptCode: updated.manuscriptCode,
      status: updated.status,
      revisionCount: updated.revisionCount,
      rewardEligible: updated.rewardEligible,
      message: `已沿用原稿件编号 ${updated.manuscriptCode} 重新提交审核`,
    });
  }

  const manuscriptCode = await generateReviewManuscriptCode(2026);
  const created = await prisma.review.create({
    data: {
      ...commonFields,
      manuscriptCode,
      authorUserId: user.id,
    },
  });

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      manuscriptCode: created.manuscriptCode,
      status: created.status,
      revisionCount: created.revisionCount,
      rewardEligible: created.rewardEligible,
      message: `投稿成功，已生成稿件编号 ${created.manuscriptCode} 并进入后台待审核队列`,
    },
    { status: 201 },
  );
}
