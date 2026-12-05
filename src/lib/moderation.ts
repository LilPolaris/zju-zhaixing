import { z } from 'zod';
import { attachmentUrl, citationText, httpUrl } from '@/lib/links';
import { manuscriptTransaction, type ManuscriptKind } from '@/lib/manuscript';
import { prisma } from '@/lib/prisma';
import {
  courseSummary, ManuscriptError, manuscriptCodeInput, manuscriptSummary, missingManuscript,
  revisionInput, staleManuscript,
} from '@/lib/submission-api';
import type { AuthSessionUser } from '@/types/domain';

const checks = {
  handbookAuthorization: true,
  websiteAuthorization: true,
  watermarkChecked: true,
} as const;
const activeStatus = ['PENDING', 'STAGED'];
const orderBy = [{ createdAt: 'asc' as const }, { manuscriptCode: 'asc' as const }];

export async function getModerationQueue() {
  const [reviews, resources] = await Promise.all([
    prisma.review.findMany({
      where: { status: { in: activeStatus } }, orderBy,
      select: {
        ...manuscriptSummary, ...checks, course: courseSummary, term: true, signatureMode: true,
        displayAuthor: true, rewardEligible: true, internalStudentId: true, internalContact: true,
        internalNote: true, submissionMode: true, contentMarkdown: true, documentFileName: true,
        documentFileUrl: true, externalContentUrl: true, sourceUrlOrCitation: true,
        sourceAttributionNote: true, externalAccessNote: true, recommendedResources: true,
      },
    }),
    prisma.courseResource.findMany({
      where: { status: { in: activeStatus }, reviewId: null, manuscriptCode: { not: null } }, orderBy,
      select: {
        ...manuscriptSummary, ...checks, course: courseSummary, title: true, signatureMode: true,
        displayAuthor: true, resourceKind: true, fileName: true, storageKey: true, externalUrl: true,
        accessNote: true, uploader: { select: { zjuId: true, email: true } },
      },
    }),
  ]);

  return [
    ...reviews.map((row) => {
      const { documentFileUrl, externalContentUrl, sourceUrlOrCitation, ...item } = row;
      return {
        ...item, kind: 'REVIEW' as const, title: '课程评价',
        fileUrl: attachmentUrl(documentFileUrl), externalUrl: httpUrl(externalContentUrl),
        sourceText: citationText(sourceUrlOrCitation), sourceHref: httpUrl(sourceUrlOrCitation),
        requiresWatermarkCheck: needsReviewWatermark(row),
      };
    }),
    ...resources.map((row) => {
      const { uploader, storageKey, externalUrl, ...item } = row;
      return {
        ...item, kind: 'RESOURCE' as const,
        internalStudentId: uploader?.zjuId ?? null, internalContact: uploader?.email ?? null,
        documentFileName: row.fileName, fileUrl: attachmentUrl(storageKey),
        externalUrl: httpUrl(externalUrl), requiresWatermarkCheck: row.resourceKind === 'FILE',
      };
    }),
  ];
}

function needsReviewWatermark(item: { submissionMode: string; documentFileUrl: string | null; documentFileName: string | null }) {
  return item.submissionMode === 'DOCUMENT_FILE' || Boolean(item.documentFileUrl || item.documentFileName);
}

const target = {
  kind: z.enum(['REVIEW', 'RESOURCE']),
  manuscriptCode: manuscriptCodeInput,
  revisionCount: revisionInput,
};

export const moderationInput = z.discriminatedUnion('action', [
  z.object({ ...target, action: z.literal('RETURN'), reason: z.string().trim().min(1).max(2000) }),
  z.object({
    ...target, action: z.literal('PUBLISH'),
    handbookAuthorization: z.string().trim().min(1).max(500).optional(),
    websiteAuthorization: z.string().trim().min(1).max(500).optional(),
    watermarkChecked: z.boolean().optional(),
  }),
]);

export async function moderateManuscript(reviewer: AuthSessionUser, data: z.infer<typeof moderationInput>) {
  return manuscriptTransaction(async (tx) => {
    const kind: ManuscriptKind = data.kind;
    const where = { manuscriptCode: data.manuscriptCode };
    const review = kind === 'REVIEW' ? await tx.review.findUnique({ where }) : null;
    const resource = kind === 'RESOURCE' ? await tx.courseResource.findFirst({
      where: { ...where, reviewId: null },
    }) : null;
    const item = review ?? resource;
    if (!item) throw missingManuscript();
    if (!activeStatus.includes(item.status) || item.revisionCount !== data.revisionCount) throw staleManuscript();

    const stamp = { reviewedAt: new Date(), reviewedById: reviewer.id };
    let update;
    if (data.action === 'PUBLISH') {
      const handbookAuthorization = data.handbookAuthorization ?? item.handbookAuthorization;
      const websiteAuthorization = data.websiteAuthorization ?? item.websiteAuthorization;
      const requiresWatermark = review ? needsReviewWatermark(review) : resource?.resourceKind === 'FILE';
      const watermarkChecked = data.watermarkChecked ?? item.watermarkChecked;

      if (!websiteAuthorization?.trim() || (requiresWatermark && !watermarkChecked)) {
        throw new ManuscriptError(409, 'PUBLICATION_EVIDENCE_REQUIRED', '请补齐网站发布授权，并完成适用附件的水印核查');
      }
      const validContent = review ? (
        (review.submissionMode !== 'EXTERNAL_LINK' || httpUrl(review.externalContentUrl)) &&
        (!requiresWatermark || attachmentUrl(review.documentFileUrl)) &&
        (review.submissionMode !== 'INLINE_TEXT' || review.contentMarkdown?.trim()) &&
        (review.sourceType === 'ORIGINAL' || citationText(review.sourceUrlOrCitation))
      ) : resource?.resourceKind === 'FILE' ? attachmentUrl(resource.storageKey) : httpUrl(resource?.externalUrl);
      if (!validContent) throw new ManuscriptError(409, 'INVALID_MANUSCRIPT_CONTENT', '稿件内容或附件入口待修订');

      update = {
        ...stamp, status: 'PUBLISHED', publishedAt: stamp.reviewedAt, reviewComment: null,
        handbookAuthorization, websiteAuthorization, watermarkChecked: Boolean(requiresWatermark && watermarkChecked),
      };
    } else {
      update = { ...stamp, status: 'NEEDS_REVISION', reviewComment: data.reason };
    }

    const current = { id: item.id, status: item.status, revisionCount: data.revisionCount };
    const updated = review
      ? await tx.review.updateManyAndReturn({ where: current, data: update, select: manuscriptSummary })
      : await tx.courseResource.updateManyAndReturn({ where: current, data: update, select: manuscriptSummary });
    if (!updated.length) throw staleManuscript();

    await tx.auditLog.create({
      data: {
        actorUserId: reviewer.id, targetId: item.id, targetType: kind,
        action: data.action === 'PUBLISH' ? 'REVIEW_APPROVED' : 'REVIEW_RETURNED',
        summary: JSON.stringify({ manuscriptCode: data.manuscriptCode, revisionCount: data.revisionCount,
          reason: data.action === 'RETURN' ? data.reason : undefined,
          ...('websiteAuthorization' in update ? {
            handbookAuthorization: update.handbookAuthorization, websiteAuthorization: update.websiteAuthorization,
            watermarkChecked: update.watermarkChecked,
          } : {}) }),
      },
    });
    return updated[0];
  });
}
