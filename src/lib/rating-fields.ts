export const ratingFields = {
  ratingRecommend: true,
  ratingDifficulty: true,
  ratingWorkload: true,
  ratingExam: true,
  ratingGain: true,
} as const;

export const ratingSampleSelect = {
  ...ratingFields,
  authorUserId: true,
  term: true,
  ratingTerm: true,
  ratingExcluded: true,
  supplementTo: true,
  manuscriptCode: true,
  createdAt: true,
} as const;
