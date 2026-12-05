import {
  RATING_MIN_SAMPLE_SIZE,
  type CourseMetricsSummary,
  type DimensionKey,
  type DimensionStat,
  type SignatureMode,
} from '@/types/domain';
import { normalizeTerm } from '@/lib/terms';

interface RatingSample {
  ratingRecommend: number | null;
  ratingDifficulty: number | null;
  ratingWorkload: number | null;
  ratingExam: number | null;
  ratingGain: number | null;
  authorUserId: string | null;
  term: string;
  ratingTerm: string | null;
  ratingExcluded: boolean;
  supplementTo: string | null;
  manuscriptCode: string;
  createdAt: Date;
}

const DIMENSION_META: Array<{
  key: DimensionKey;
  field: keyof RatingSample;
  label: string;
  kind: 'value' | 'pressure';
}> = [
  { key: 'recommend', field: 'ratingRecommend', label: '推荐程度', kind: 'value' },
  { key: 'difficulty', field: 'ratingDifficulty', label: '内容难度', kind: 'pressure' },
  { key: 'workload', field: 'ratingWorkload', label: '工作量', kind: 'pressure' },
  { key: 'exam', field: 'ratingExam', label: '考核难度', kind: 'pressure' },
  { key: 'gain', field: 'ratingGain', label: '课程收获', kind: 'value' },
];

/**
 * 按单个维度独立统计已发布评价中的有效打分（排除 null / "不评价"）：
 * 某维度有效打分 < 4 份时，仅隐藏该维度的均值、柱长与分布，不影响其余达标维度。
 */
export function computeCourseMetrics(samples: RatingSample[]): CourseMetricsSummary {
  const ordered = [...samples].sort((a, b) =>
    Number(Boolean(b.ratingTerm)) - Number(Boolean(a.ratingTerm)) ||
    a.createdAt.getTime() - b.createdAt.getTime() || a.manuscriptCode.localeCompare(b.manuscriptCode));
  const seen = new Set<string>();
  const eligible = ordered.filter((sample) => {
    if (sample.ratingExcluded || sample.supplementTo) return false;
    if (!sample.authorUserId) return true;
    const term = sample.ratingTerm ?? normalizeTerm(sample.term);
    if (!term) return false;
    const key = JSON.stringify([sample.authorUserId, term]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const dimensions: DimensionStat[] = DIMENSION_META.map((meta) => {
    const dist: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    let sum = 0;
    let validCount = 0;

    for (const s of eligible) {
      const val = s[meta.field];
      if (typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= 5) {
        validCount += 1;
        sum += val;
        dist[val - 1] += 1;
      }
    }

    const hidden = validCount < RATING_MIN_SAMPLE_SIZE;
    return {
      key: meta.key,
      label: meta.label,
      kind: meta.kind,
      validCount,
      hidden,
      average: hidden ? null : Number((sum / validCount).toFixed(1)),
      distribution: hidden ? null : dist,
    };
  });

  const recommend = dimensions[0];
  return {
    dimensions,
    recommendAverage: recommend.average,
    recommendValidCount: recommend.validCount,
  };
}

/** 前台公开署名脱敏：匿名发布物理剥离作者标识 */
export function sanitizePublicAuthor(
  signatureMode: string,
  displayAuthor: string | null | undefined,
): string {
  if (signatureMode === 'ANONYMOUS') {
    return '匿名同学';
  }
  const trimmed = displayAuthor?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : '浙大同学';
}

export function normalizeSignatureMode(value: string): SignatureMode {
  if (value === 'REAL_NAME' || value === 'NICKNAME' || value === 'ANONYMOUS') {
    return value;
  }
  return 'ANONYMOUS';
}

export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
