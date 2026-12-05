import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth';
import { attachmentUrl, citationText, httpUrl } from '@/lib/links';
import { allocateManuscriptCodes, manuscriptTransaction } from '@/lib/manuscript';
import { parseJsonArray } from '@/lib/metrics';
import { prisma } from '@/lib/prisma';
import { publishedReview } from '@/lib/publication';
import { ratingFields } from '@/lib/rating-fields';
import {
  courseSummary, handbookAttestation, ManuscriptError, manuscriptCodeInput, manuscriptResponse,
  manuscriptSummary, missingManuscript, readForm, revisionInput, signatureInput,
  staleManuscript, websiteAttestation,
} from '@/lib/submission-api';
import { normalizeCourseCode, normalizeTerm } from '@/lib/terms';

const nullableScore = z.number().int().min(1).max(5).nullable().optional();

const createReviewSchema = z
  .object({
    manuscriptCode: manuscriptCodeInput.optional(),
    revisionCount: revisionInput.optional(),
    supplementTo: manuscriptCodeInput.nullish(),
    courseCode: z.string().trim().min(1, '请关联课程号').max(40),
    term: z.string().max(60).transform((value, ctx) => {
      const term = normalizeTerm(value);
      if (term) return term;
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: '请填写 YYYY-YYYY学年秋冬、春夏或短' });
      return z.NEVER;
    }),
    teacherNamesText: z.string().trim().min(1, '请填写任课教师（未知可填“未知”）').max(120),
    teachingClass: z.string().trim().max(80).nullish(),
    campuses: z.array(z.string().trim().max(30)).max(12).optional(),
    campusOther: z.string().trim().max(80).nullish(),
    enrollmentRole: z
      .enum([
        'MAJOR_REQUIRED',
        'MAJOR_ELECTIVE',
        'CROSS_MAJOR_ELECTIVE',
        'MINOR',
        'GENERAL_ELECTIVE',
        'OTHER',
      ])
      .nullish(),
    enrollmentRoleOther: z.string().trim().max(80).nullish(),
    finalGrade: z.string().trim().max(40).nullish(),
    signatureMode: signatureInput,
    displayAuthor: z.string().trim().max(60).nullish(),
    authorCollege: z.string().trim().max(80).nullish(),
    sourceType: z.enum(['ORIGINAL', 'CC98_REPOST', 'AUTHORIZED_REPOST']).default('ORIGINAL'),
    sourceUrlOrCitation: z.string().trim().max(500).nullish(),
    sourceAttributionNote: z.string().trim().max(300).nullish(),
    ratingRecommend: nullableScore,
    ratingDifficulty: nullableScore,
    ratingWorkload: nullableScore,
    ratingExam: nullableScore,
    ratingGain: nullableScore,
    submissionMode: z.enum(['INLINE_TEXT', 'DOCUMENT_FILE', 'EXTERNAL_LINK']),
    contentMarkdown: z.string().max(40000).nullish(),
    documentFileName: z.string().trim().max(200).nullish(),
    documentFileUrl: z.string().trim().max(500).nullish(),
    externalContentUrl: z.string().trim().max(500).nullish(),
    externalAccessNote: z.string().trim().max(300).nullish(),
    recommendedResources: z.string().max(5000).nullish(),
    rightsConfirmed: z.literal(true, {
      errorMap: () => ({ message: '请先勾选内容使用授权与隐私水印确认声明' }),
    }),
    internalNote: z.string().max(2000).nullish(),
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

const mineSelect = {
  ...manuscriptSummary,
  term: true,
  teacherNamesText: true,
  signatureMode: true,
  displayAuthor: true,
  submissionMode: true,
  supplementTo: true,
  reviewComment: true,
  rewardEligible: true,
  createdAt: true,
  updatedAt: true,
  course: courseSummary,
} as const;

const formSelect = {
  teachingClass: true, campusesJson: true, campusOther: true, enrollmentRole: true,
  enrollmentRoleOther: true, finalGrade: true, authorCollege: true, sourceType: true,
  sourceUrlOrCitation: true, sourceAttributionNote: true, ...ratingFields, contentMarkdown: true,
  documentFileName: true, documentFileUrl: true, externalContentUrl: true, externalAccessNote: true,
  recommendedResources: true, rightsConfirmed: true,
} as const;

export async function GET(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { searchParams } = new URL(request.url);
  return manuscriptResponse(async () => {
    if (searchParams.get('mine') !== '1') {
      throw new ManuscriptError(400, 'MINE_REQUIRED', '公开评价请通过服务端只读查询封装读取');
    }
    const where = { authorUserId: access.user.id };
    const manuscriptCode = searchParams.get('manuscriptCode');
    if (manuscriptCode) {
      const row = await prisma.review.findFirst({
        where: { ...where, manuscriptCode },
        select: { ...mineSelect, ...formSelect },
      });
      if (!row) throw missingManuscript();
      const { campusesJson, ...item } = row;
      return NextResponse.json({
        ok: true,
        item: {
          ...item, courseCode: item.course.code, campuses: parseJsonArray(campusesJson),
          sourceUrlOrCitation: citationText(item.sourceUrlOrCitation),
          externalContentUrl: httpUrl(item.externalContentUrl),
          documentFileUrl: attachmentUrl(item.documentFileUrl),
        },
      });
    }
    const items = await prisma.review.findMany({ where, orderBy: { updatedAt: 'desc' }, select: mineSelect });
    return NextResponse.json({ ok: true, items });
  });
}

export async function POST(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { user } = access;

  return manuscriptResponse(async () => {
    const data = await readForm(request, createReviewSchema);
    const course = await prisma.course.findUnique({
      where: { code: normalizeCourseCode(data.courseCode) },
      select: { id: true },
    });
    if (!course) throw new ManuscriptError(404, 'COURSE_NOT_FOUND', '未找到课程号');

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
      internalNote: data.internalNote === undefined ? undefined : data.internalNote || null,
      rewardEligible: !isAnonymous,
      status: 'PENDING',
      websiteAuthorization: websiteAttestation,
      watermarkChecked: false,
    };

    const where = { authorUserId: user.id, courseId: course.id };
    const existing = data.manuscriptCode ? await prisma.review.findFirst({
      where: { authorUserId: user.id, manuscriptCode: data.manuscriptCode },
    }) : null;
    if (data.manuscriptCode && !existing) throw missingManuscript();
    if (existing && (existing.status !== 'NEEDS_REVISION' || existing.revisionCount !== data.revisionCount)) {
      throw staleManuscript();
    }
    if (existing && (existing.courseId !== course.id || normalizeTerm(existing.term) !== data.term)) {
      throw new ManuscriptError(409, 'FIXED_REVIEW_SCOPE', '原编号返修须保留原课程与修读学期');
    }
    const supplementTo = existing ? existing.supplementTo : data.supplementTo ?? null;
    if (existing && data.supplementTo && data.supplementTo !== supplementTo) {
      throw new ManuscriptError(400, 'FIXED_SUPPLEMENT_TARGET', '不能更改原稿关联');
    }
    if (supplementTo) {
      if (Object.keys(ratingFields).some((key) => data[key as keyof typeof ratingFields] != null)) {
        throw new ManuscriptError(400, 'SUPPLEMENT_CANNOT_RATE', '补充稿不填写评分');
      }
      const original = await prisma.review.findFirst({
        where: { ...where, ...publishedReview, manuscriptCode: supplementTo, supplementTo: null },
        select: { term: true },
      });
      if (!original || normalizeTerm(original.term) !== data.term) throw missingManuscript();
    }

    const select = { ...manuscriptSummary, rewardEligible: true };
    if (existing) {
      const updated = await manuscriptTransaction((tx) => tx.review.updateManyAndReturn({
        where: { id: existing.id, authorUserId: user.id, status: 'NEEDS_REVISION', revisionCount: data.revisionCount },
        data: {
          ...commonFields,
          // 已有重复稿保留迁移结果，补充稿沿用原关联。
          reviewComment: null,
          reviewedAt: null,
          reviewedById: null,
          revisionCount: { increment: 1 },
          handbookAuthorization: existing.handbookAuthorization ?? handbookAttestation,
        },
        select,
      }));
      if (!updated.length) throw staleManuscript();
      return NextResponse.json({ ok: true, ...updated[0], message: '已沿用原稿件编号重新提交审核' });
    }

    const created = await manuscriptTransaction(async (tx) => {
      const [manuscriptCode] = await allocateManuscriptCodes(tx, 'REVIEW', 1);
      if (!supplementTo) {
        const candidates = await tx.review.findMany({
          where: { ...where, supplementTo: null, ratingExcluded: false },
          select: { ...manuscriptSummary, term: true, ratingTerm: true },
          orderBy: [{ createdAt: 'asc' }, { manuscriptCode: 'asc' }],
        });
        const duplicate = candidates.find((item) => item.ratingTerm === data.term) ??
          candidates.find((item) => normalizeTerm(item.term) === data.term);
        if (duplicate) {
          const { id, manuscriptCode, status, revisionCount } = duplicate;
          throw new ManuscriptError(409, 'DUPLICATE_REVIEW', '该课程在此修读学期已有评价', {
            existing: { id, manuscriptCode, status, revisionCount },
          });
        }
      }
      return tx.review.create({
        data: {
          ...commonFields, manuscriptCode, authorUserId: user.id, supplementTo,
          handbookAuthorization: handbookAttestation,
          ratingTerm: supplementTo ? null : data.term,
        },
        select,
      });
    });

    return NextResponse.json({ ok: true, ...created, message: '投稿成功，已进入待审核队列' }, { status: 201 });
  });
}
