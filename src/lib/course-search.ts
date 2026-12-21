import Fuse from 'fuse.js';
import { pinyin } from 'pinyin-pro';
import aliasConfig from '@/data/course-aliases.json';
import {
  COURSE_FEATURE_TAGS,
  RATING_MIN_SAMPLE_SIZE,
  type CourseCardItem,
} from '@/types/domain';

interface AliasEntry {
  code?: string;
  nameContains?: string;
  aliases: string[];
}

const ALIAS_ENTRIES: AliasEntry[] = Array.isArray(aliasConfig.entries)
  ? (aliasConfig.entries as AliasEntry[])
  : [];

const ALLOWED_TAG_SET = new Set<string>(COURSE_FEATURE_TAGS);
const pinyinCache = new Map<string, { full: string; initials: string }>();

function getPinyinForms(text: string): { full: string; initials: string } {
  const key = text.trim();
  if (!key) return { full: '', initials: '' };
  const cached = pinyinCache.get(key);
  if (cached) return cached;

  const full = pinyin(key, { toneType: 'none', type: 'array' })
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const initials = pinyin(key, { pattern: 'first', toneType: 'none', type: 'array' })
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  const forms = { full, initials };
  if (pinyinCache.size < 5000) {
    pinyinCache.set(key, forms);
  }
  return forms;
}

export function resolveCourseAliases(code: string, name: string): string[] {
  const normalizedCode = code.trim().toLowerCase();
  const normalizedName = name.trim().toLowerCase();
  const result = new Set<string>();

  for (const entry of ALIAS_ENTRIES) {
    const byCode =
      entry.code && entry.code.trim().toLowerCase() === normalizedCode;
    const byName =
      entry.nameContains &&
      normalizedName.includes(entry.nameContains.trim().toLowerCase());
    if (byCode || byName) {
      for (const alias of entry.aliases) {
        const trimmed = alias.trim();
        if (trimmed) result.add(trimmed);
      }
    }
  }
  return Array.from(result);
}

export interface SearchableCourseRecord {
  card: CourseCardItem;
  tagList: string[];
}

interface IndexedCourse {
  record: SearchableCourseRecord;
  aliases: string[];
  namePinyinFull: string;
  namePinyinInitials: string;
  aliasPinyinFull: string[];
  aliasPinyinInitials: string[];
  teacherNames: string;
}

/**
 * 轻量搜课模糊匹配引擎（严禁扫描评价正文，正文检索留待后续建索引再开放）：
 * L0 课程号/名称直配 → L1 俗称别名词典 → L2 拼音全拼/首字母 → L3 特征标签 → L4 Fuse.js 错别字模糊容错
 */
export function searchCourseItems(
  records: SearchableCourseRecord[],
  rawQuery: string,
): Array<{ card: CourseCardItem; score: number }> {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return records.map((r) => ({ card: r.card, score: 0 }));
  }

  const qAlpha = q.replace(/[^a-z0-9]/g, '');
  const isLatinQuery = qAlpha.length >= 2 && /^[a-z0-9\s-]+$/.test(q);

  const indexed: IndexedCourse[] = records.map((record) => {
    const aliases = resolveCourseAliases(record.card.code, record.card.name);
    const namePy = getPinyinForms(record.card.name);
    const aliasPys = aliases.map((a) => getPinyinForms(a));
    return {
      record,
      aliases,
      namePinyinFull: namePy.full,
      namePinyinInitials: namePy.initials,
      aliasPinyinFull: aliasPys.map((p) => p.full),
      aliasPinyinInitials: aliasPys.map((p) => p.initials),
      teacherNames: record.card.teachers.map((t) => t.name).join(' '),
    };
  });

  const matched = new Map<string, { card: CourseCardItem; score: number }>();

  const upsertMatch = (card: CourseCardItem, score: number, reason: string | null) => {
    const existing = matched.get(card.id);
    if (!existing || score > existing.score) {
      matched.set(card.id, {
        card: { ...card, matchReason: reason },
        score,
      });
    }
  };

  for (const item of indexed) {
    const { card, tagList } = item.record;
    const codeLower = card.code.toLowerCase();
    const nameLower = card.name.toLowerCase();
    const deptLower = card.departmentName.toLowerCase();
    const teacherLower = item.teacherNames.toLowerCase();

    const formerCodes = card.formerCodes ?? [];

    // L0: 主课程号 / 课程名直接命中
    if (codeLower === q || nameLower === q) {
      upsertMatch(card, 100, null);
      continue;
    }
    const exactFormer = formerCodes.find((item) => item.code.toLowerCase() === q);
    if (exactFormer) {
      upsertMatch(card, 99, `曾用代码：${exactFormer.code}`);
      continue;
    }
    if (codeLower.startsWith(q) || nameLower.startsWith(q)) {
      upsertMatch(card, 92, null);
      continue;
    }
    const prefixFormer = formerCodes.find((item) => item.code.toLowerCase().startsWith(q));
    if (prefixFormer) {
      upsertMatch(card, 91, `曾用代码：${prefixFormer.code}`);
      continue;
    }
    if (codeLower.includes(q) || nameLower.includes(q)) {
      upsertMatch(card, 84, null);
      continue;
    }
    const includesFormer = formerCodes.find((item) => item.code.toLowerCase().includes(q));
    if (includesFormer) {
      upsertMatch(card, 83, `曾用代码：${includesFormer.code}`);
      continue;
    }

    // L1: 俗称 / 简称别名词典命中（精确命中高于包含命中，避免理论课压过实验课）
    const exactAlias = item.aliases.find((alias) => alias.toLowerCase() === q);
    if (exactAlias) {
      upsertMatch(card, 90, `别名命中：${exactAlias}`);
      continue;
    }
    const containsAlias = item.aliases.find((alias) =>
      alias.toLowerCase().includes(q),
    );
    if (containsAlias) {
      upsertMatch(card, 86, `别名命中：${containsAlias}`);
      continue;
    }
    const containedAlias = item.aliases.find((alias) =>
      q.includes(alias.toLowerCase()),
    );
    if (containedAlias) {
      upsertMatch(card, 82, `别名命中：${containedAlias}`);
      continue;
    }

    // L0.5: 任课教师或开课院系命中
    if (teacherLower.includes(q)) {
      upsertMatch(card, 76, '教师命中');
      continue;
    }
    if (deptLower.includes(q)) {
      upsertMatch(card, 70, '院系命中');
      continue;
    }

    // L2: 拼音全拼 / 首字母命中
    if (isLatinQuery) {
      const pyHit =
        item.namePinyinInitials.startsWith(qAlpha) ||
        item.namePinyinFull.startsWith(qAlpha) ||
        item.aliasPinyinInitials.some((p) => p && p.startsWith(qAlpha)) ||
        item.aliasPinyinFull.some((p) => p && p.startsWith(qAlpha));
      if (pyHit) {
        upsertMatch(card, 80, '拼音命中');
        continue;
      }
      const pyContains =
        item.namePinyinFull.includes(qAlpha) ||
        item.namePinyinInitials.includes(qAlpha) ||
        item.aliasPinyinFull.some((p) => p && p.includes(qAlpha));
      if (pyContains) {
        upsertMatch(card, 72, '拼音命中');
        continue;
      }
    }

    // L3: 特征标签命中（如 开卷 / 不点名 / 大作业）
    const hitTag = tagList.find((t) => t.toLowerCase().includes(q));
    if (hitTag) {
      upsertMatch(card, 74, `特征标签：${hitTag}`);
    }
  }

  // L4: Fuse.js 错别字 / 漏字容错
  if (q.length >= 2) {
    const fuse = new Fuse(indexed, {
      includeScore: true,
      threshold: 0.36,
      ignoreLocation: true,
      minMatchCharLength: 2,
      keys: [
        { name: 'record.card.name', weight: 0.45 },
        { name: 'aliases', weight: 0.3 },
        { name: 'record.card.code', weight: 0.15 },
        { name: 'teacherNames', weight: 0.1 },
      ],
    });

    for (const hit of fuse.search(q)) {
      const fuseScore = hit.score ?? 1;
      if (fuseScore > 0.36) continue;
      const rankScore = Math.round((1 - fuseScore) * 60);
      upsertMatch(hit.item.record.card, rankScore, '模糊匹配');
    }
  }

  return Array.from(matched.values()).sort(
    (a, b) =>
      b.score - a.score ||
      b.card.reviewCount - a.card.reviewCount ||
      a.card.code.localeCompare(b.card.code),
  );
}

export function sanitizeCourseTags(raw: string[] | null | undefined): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    const trimmed = String(item).trim();
    if (ALLOWED_TAG_SET.has(trimmed)) {
      unique.add(trimmed);
    }
  }
  return Array.from(unique).slice(0, 6);
}

export function aggregateTopTags(
  tagArrays: string[][],
  limit = 6,
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const list of tagArrays) {
    for (const tag of list) {
      if (!ALLOWED_TAG_SET.has(tag)) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'))
    .slice(0, limit);
}

const GRADE_BUCKETS = [
  '4.8–5.0 / 95+',
  '4.2–4.7 / 90–94',
  '3.6–4.1 / 80–89',
  '3.0–3.5 / 70–79',
  '<3.0 / <70',
  '通过 / 合格 / 其他',
] as const;

function classifyGradeBucket(raw: string | null | undefined): string | null {
  const text = raw?.trim();
  if (!text) return null;
  if (/不公开|保密|未知|未出|暂未|无|null|n\/a/i.test(text)) return null;

  // 提取数值（支持百分制 0-100 或 5 分制绩点 0-5.0）
  const numMatch = text.match(/(\d+(?:\.\d+)?)/);
  if (numMatch) {
    const val = Number(numMatch[1]);
    if (Number.isFinite(val)) {
      if (val > 5 && val <= 100) {
        if (val >= 95) return GRADE_BUCKETS[0];
        if (val >= 90) return GRADE_BUCKETS[1];
        if (val >= 80) return GRADE_BUCKETS[2];
        if (val >= 70) return GRADE_BUCKETS[3];
        return GRADE_BUCKETS[4];
      }
      if (val >= 0 && val <= 5) {
        if (val >= 4.8) return GRADE_BUCKETS[0];
        if (val >= 4.2) return GRADE_BUCKETS[1];
        if (val >= 3.6) return GRADE_BUCKETS[2];
        if (val >= 3.0) return GRADE_BUCKETS[3];
        return GRADE_BUCKETS[4];
      }
    }
  }

  if (/优秀|A\+?|满绩/i.test(text)) return GRADE_BUCKETS[0];
  if (/良好|B\+?/i.test(text)) return GRADE_BUCKETS[2];
  if (/中等|C/i.test(text)) return GRADE_BUCKETS[3];
  if (/及格|通过|合格|P/i.test(text)) return GRADE_BUCKETS[5];
  return GRADE_BUCKETS[5];
}

/**
 * 汇总课程修读成绩分布（严格遵守与五维打分一致的 < 4 份隐藏口径）
 */
export function computeGradeDistribution(grades: Array<string | null | undefined>): {
  validCount: number;
  hidden: boolean;
  items: Array<{ label: string; count: number; ratio: number }>;
} {
  const bucketCounts = new Map<string, number>();
  let validCount = 0;

  for (const grade of grades) {
    const bucket = classifyGradeBucket(grade);
    if (!bucket) continue;
    validCount += 1;
    bucketCounts.set(bucket, (bucketCounts.get(bucket) ?? 0) + 1);
  }

  const hidden = validCount < RATING_MIN_SAMPLE_SIZE;
  if (hidden) {
    return { validCount, hidden: true, items: [] };
  }

  const items = GRADE_BUCKETS.map((label) => {
    const count = bucketCounts.get(label) ?? 0;
    return {
      label,
      count,
      ratio: validCount > 0 ? Math.round((count / validCount) * 100) : 0,
    };
  }).filter((item) => item.count > 0);

  return { validCount, hidden: false, items };
}
