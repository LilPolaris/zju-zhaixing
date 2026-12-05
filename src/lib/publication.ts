import type { Prisma } from '@prisma/client';

export const historicalReview: Prisma.ReviewWhereInput = {
  OR: [{ importBatchId: { not: null } }, { authorUserId: null }],
};

export const historicalArticle: Prisma.ArticleWhereInput = {
  OR: [{ importBatchId: { not: null } }, { authorUserId: null }],
};

const hasPublicationEvidence = {
  websiteAuthorization: { notIn: [''] },
  OR: [{ documentFileUrl: null, documentFileName: null, NOT: { submissionMode: 'DOCUMENT_FILE' } },
    { watermarkChecked: true }],
};

export const publishedReview: Prisma.ReviewWhereInput = {
  status: 'PUBLISHED',
  OR: [{ NOT: historicalReview }, hasPublicationEvidence],
};

export const publishedArticle: Prisma.ArticleWhereInput = {
  status: 'PUBLISHED',
  OR: [{ NOT: historicalArticle }, hasPublicationEvidence],
};
