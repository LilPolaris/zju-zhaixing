import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth';
import { attachmentUrl, httpUrl } from '@/lib/links';
import { allocateManuscriptCodes, manuscriptTransaction } from '@/lib/manuscript';
import { prisma } from '@/lib/prisma';
import {
  courseSummary, handbookAttestation, ManuscriptError, manuscriptCodeInput, manuscriptResponse,
  manuscriptSummary, missingManuscript, readForm, revisionInput, signatureInput,
  staleManuscript, websiteAttestation,
} from '@/lib/submission-api';
import { normalizeCourseCode, normalizeTerm } from '@/lib/terms';

const entrySchema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.enum(['SLIDES_SYLLABUS', 'STUDY_NOTES', 'PAST_EXAMS', 'LAB_GUIDE', 'CC98_LINK', 'OTHER']),
  resourceKind: z.enum(['FILE', 'EXTERNAL_LINK']),
  fileName: z.string().trim().max(200).nullish(),
  fileSizeBytes: z.number().int().min(0).max(2_147_483_647).nullish(),
  mimeType: z.string().trim().max(100).nullish(),
  fileUrl: z.string().trim().max(500).nullish(),
  externalUrl: z.string().trim().max(500).nullish(),
  accessNote: z.string().trim().max(300).nullish(),
  term: z.string().trim().max(60).nullish(),
  signatureMode: signatureInput,
  displayAuthor: z.string().trim().max(60).nullish(),
  rightsConfirmed: z.literal(true),
}).superRefine((entry, ctx) => {
  if (entry.signatureMode !== 'ANONYMOUS' && !entry.displayAuthor) {
    ctx.addIssue({ code: 'custom', path: ['displayAuthor'], message: '请填写公开署名' });
  }
  if (entry.resourceKind === 'FILE' && (!entry.fileName || !attachmentUrl(entry.fileUrl))) {
    ctx.addIssue({ code: 'custom', path: ['fileUrl'], message: '请提供文件名和模拟附件或有效的 HTTP(S) 地址' });
  }
  if (entry.resourceKind === 'EXTERNAL_LINK' && !httpUrl(entry.externalUrl)) {
    ctx.addIssue({ code: 'custom', path: ['externalUrl'], message: '请提供有效的 HTTP(S) 地址' });
  }
  if (entry.term && !normalizeTerm(entry.term)) {
    ctx.addIssue({ code: 'custom', path: ['term'], message: '请填写 YYYY-YYYY学年秋冬、春夏或短' });
  }
});

const submitSchema = z.union([
  z.object({
    courseCode: z.string().trim().min(1).max(40),
    items: z.array(entrySchema).min(1).max(20),
    manuscriptCode: z.never().optional(),
  }),
  z.object({ manuscriptCode: manuscriptCodeInput, revisionCount: revisionInput, item: entrySchema }),
]);

const mineSelect = {
  ...manuscriptSummary,
  title: true,
  category: true,
  resourceKind: true,
  course: courseSummary,
  signatureMode: true,
  displayAuthor: true,
  reviewComment: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function GET(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { searchParams } = new URL(request.url);

  return manuscriptResponse(async () => {
    if (searchParams.get('mine') !== '1') {
      throw new ManuscriptError(400, 'MINE_REQUIRED', '公开资料请通过服务端只读查询封装读取');
    }
    const where = { uploaderUserId: access.user.id, reviewId: null, manuscriptCode: { not: null } };
    const manuscriptCode = searchParams.get('manuscriptCode');
    if (manuscriptCode) {
      const row = await prisma.courseResource.findFirst({
        where: { ...where, manuscriptCode },
        select: {
          ...mineSelect, fileName: true, fileSizeBytes: true, mimeType: true, storageKey: true,
          externalUrl: true, accessNote: true, term: true, rightsConfirmed: true,
        },
      });
      if (!row) throw missingManuscript();
      const { storageKey, ...item } = row;
      return NextResponse.json({
        ok: true,
        item: { ...item, courseCode: item.course.code, fileUrl: attachmentUrl(storageKey), externalUrl: httpUrl(item.externalUrl) },
      });
    }
    const items = await prisma.courseResource.findMany({ where, orderBy: { updatedAt: 'desc' }, select: mineSelect });
    return NextResponse.json({ ok: true, items });
  });
}

function resourceFields(entry: z.infer<typeof entrySchema>) {
  const withFile = entry.resourceKind === 'FILE';
  return {
    title: entry.title,
    category: entry.category,
    resourceKind: entry.resourceKind,
    fileName: withFile ? entry.fileName : null,
    fileSizeBytes: withFile ? entry.fileSizeBytes ?? null : null,
    mimeType: withFile ? entry.mimeType ?? null : null,
    storageKey: withFile ? attachmentUrl(entry.fileUrl) : null,
    externalUrl: withFile ? null : httpUrl(entry.externalUrl),
    accessNote: entry.accessNote ?? null,
    term: entry.term ? normalizeTerm(entry.term) : null,
    signatureMode: entry.signatureMode,
    displayAuthor: entry.signatureMode === 'ANONYMOUS' ? null : entry.displayAuthor,
    rightsConfirmed: true,
    websiteAuthorization: websiteAttestation,
    watermarkChecked: false,
    status: 'PENDING',
  };
}

export async function POST(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  const { user } = access;

  return manuscriptResponse(async () => {
    const data = await readForm(request, submitSchema);
    if ('item' in data) {
      const where = { manuscriptCode: data.manuscriptCode, uploaderUserId: user.id, reviewId: null };
      const original = await prisma.courseResource.findFirst({
        where, select: { status: true, revisionCount: true, handbookAuthorization: true },
      });
      if (!original) throw missingManuscript();
      if (original.status !== 'NEEDS_REVISION' || original.revisionCount !== data.revisionCount) throw staleManuscript();

      const updated = await manuscriptTransaction((tx) => tx.courseResource.updateManyAndReturn({
        where: { ...where, status: 'NEEDS_REVISION', revisionCount: data.revisionCount },
        data: {
          ...resourceFields(data.item),
          handbookAuthorization: original.handbookAuthorization ?? handbookAttestation,
          reviewComment: null,
          reviewedAt: null,
          reviewedById: null,
          revisionCount: { increment: 1 },
        },
        select: manuscriptSummary,
      }));
      if (!updated.length) throw staleManuscript();
      return NextResponse.json({ ok: true, item: updated[0] });
    }

    const course = await prisma.course.findUnique({
      where: { code: normalizeCourseCode(data.courseCode) },
      select: { id: true },
    });
    if (!course) throw new ManuscriptError(404, 'COURSE_NOT_FOUND', '未找到课程号');

    const items = await manuscriptTransaction(async (tx) => {
      const codes = await allocateManuscriptCodes(tx, 'RESOURCE', data.items.length);
      const items = [];
      for (const [index, entry] of data.items.entries()) {
        items.push(await tx.courseResource.create({
          data: {
            ...resourceFields(entry),
            manuscriptCode: codes[index],
            courseId: course.id,
            uploaderUserId: user.id,
            handbookAuthorization: handbookAttestation,
          },
          select: manuscriptSummary,
        }));
      }
      return items;
    });
    return NextResponse.json({ ok: true, items }, { status: 201 });
  });
}
