import { NextResponse } from 'next/server';
import { z } from 'zod';
import { allocateManuscriptCode, manuscriptTransaction } from '@/lib/manuscript';
import {
  evaluateResourceModeration,
  isRewardIdentityCollectionEnabled,
} from '@/lib/moderation';
import { findCourseByAnyCode } from '@/lib/queries';
import { checkRateLimit, getClientIp, isSafeHttpUrl } from '@/lib/security';

const createResourceSchema = z
  .object({
    /** 蜜罐字段 */
    website: z.string().max(100).optional(),
    courseCode: z.string().trim().min(1, '请关联课程号'),
    title: z.string().trim().min(2, '请填写资料标题（至少 2 个字）').max(120),
    category: z
      .enum([
        'SLIDES_SYLLABUS',
        'STUDY_NOTES',
        'PAST_EXAMS',
        'LAB_GUIDE',
        'CC98_LINK',
        'OTHER',
      ])
      .default('STUDY_NOTES'),
    externalUrl: z.string().trim().min(1, '请填写网盘或文档外链地址').max(600),
    accessCode: z.string().trim().max(40).optional(),
    accessNote: z.string().trim().max(300).optional(),
    term: z
      .string()
      .trim()
      .regex(
        /^\d{4}-\d{4}学年(?:秋冬|春夏|秋|冬|春|夏|短)?$/,
        '请选择规范的适用学年及学期（如 2026-2027学年秋冬）',
      )
      .optional(),
    signatureMode: z.enum(['REAL_NAME', 'NICKNAME', 'ANONYMOUS']).default('ANONYMOUS'),
    displayAuthor: z.string().trim().max(60).optional(),
    internalName: z.string().trim().max(60).optional(),
    internalStudentId: z.string().trim().max(32).optional(),
    internalContact: z.string().trim().max(100).optional(),
    rightsConfirmed: z.literal(true, {
      errorMap: () => ({ message: '请先勾选内容授权与外链无隐私确认声明' }),
    }),
  })
  .superRefine((data, ctx) => {
    if (!isSafeHttpUrl(data.externalUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['externalUrl'],
        message: '外链地址必须以 http:// 或 https:// 开头',
      });
    }
    if (data.signatureMode !== 'ANONYMOUS' && !data.displayAuthor?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['displayAuthor'],
        message: '选择实名或昵称署名时，必须填写希望公开显示的署名',
      });
    }
  });

/**
 * POST /api/resources
 * 核心写入接口 2：免登录提交独立学习资料外链（网盘链接 + 提取码 + 说明）进入后台待审队列
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  // 校园网共享出口下应用层仅作宽松兜底，入口硬限流由 Vercel WAF 统一执行
  const rate = checkRateLimit(`resource:${ip}`, 60, 10 * 60 * 1000);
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

  const parsed = createResourceSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue?.message || '资料表单校验未通过',
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: false, error: '请求校验失败' }, { status: 400 });
  }

  const course = await findCourseByAnyCode(data.courseCode);

  if (!course) {
    return NextResponse.json(
      { ok: false, error: `未找到课程号 ${data.courseCode}，请确认课程号拼写` },
      { status: 404 },
    );
  }

  const isAnonymous = data.signatureMode === 'ANONYMOUS';
  const collectRewardIdentity = isRewardIdentityCollectionEnabled();
  const softRate = checkRateLimit(`resource-auto:${ip}`, 5, 10 * 60 * 1000);
  const moderation = evaluateResourceModeration({
    externalUrl: data.externalUrl,
    title: data.title,
    accessNote: data.accessNote,
    displayAuthor: isAnonymous ? null : data.displayAuthor,
    softRateExceeded: !softRate.allowed,
  });
  const publishedAt = moderation.status === 'PUBLISHED' ? new Date() : null;

  const created = await manuscriptTransaction(async (tx) => {
    const manuscriptCode = await allocateManuscriptCode(tx, 'RESOURCE', 2026);
    return tx.courseResource.create({
      data: {
        manuscriptCode,
        courseId: course.id,
        courseCodeSnapshot: course.matchedCode,
        uploaderUserId: null,
        title: data.title,
        category: data.category,
        resourceKind: 'EXTERNAL_LINK',
        externalUrl: data.externalUrl,
        accessCode: data.accessCode?.trim() || null,
        accessNote: data.accessNote?.trim() || null,
        term: data.term?.trim() || null,
        signatureMode: data.signatureMode,
        displayAuthor: isAnonymous ? null : data.displayAuthor?.trim() || null,
        internalName:
          collectRewardIdentity && !isAnonymous ? data.internalName?.trim() || null : null,
        internalStudentId:
          collectRewardIdentity && !isAnonymous ? data.internalStudentId?.trim() || null : null,
        internalContact:
          collectRewardIdentity && !isAnonymous ? data.internalContact?.trim() || null : null,
        rewardEligible: collectRewardIdentity && !isAnonymous,
        rightsConfirmed: true,
        status: moderation.status,
        publishedAt,
      },
    });
  });

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      manuscriptCode: created.manuscriptCode,
      status: created.status,
      rewardEligible: created.rewardEligible,
      moderationReasons: moderation.reasons.length > 0 ? moderation.reasons : undefined,
      message:
        created.status === 'PUBLISHED'
          ? `资料外链分享成功！稿件编号 ${created.manuscriptCode} 已直接发布上线`
          : `资料外链提交成功！稿件编号 ${created.manuscriptCode}，已进入后台待审核队列`,
    },
    { status: 201 },
  );
}
