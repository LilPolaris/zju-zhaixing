import { hasModerationRisk } from '@/lib/moderation';

/** 某位老师在同一门课的已发布评价中至少出现多少篇后，自动出现在投稿页教师快捷胶囊里 */
export const AUTO_TEACHER_SUGGESTION_MIN_COUNT = 3;

const IGNORED_TEACHER_NAMES = new Set([
  '未知',
  '无',
  '暂无',
  '不详',
  '不确定',
  '忘了',
  '忘掉了',
  '记不清',
  '不记得',
  '待补充',
  '测试',
  'test',
  'none',
  'unknown',
  'n/a',
  'null',
]);

/** 按常见中文/英文分隔符切分多位教师名（不按空格切分，避免拆碎外籍教师英文姓名） */
export function splitTeacherNames(raw: string): string[] {
  return raw
    .split(/[、，,;/；]+/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/**
 * 清洗用户评价中手填的教师名：
 * - 去掉尾部常见职称/称呼后缀（如「张三老师」→「张三」，前提是去后缀后仍至少有 2 个汉字）
 * - 去掉括号备注（如「张三（主讲）」→「张三」，前提是去括号后仍至少有 2 个字符）
 * - 过滤占位词、含数字/链接/风控词以及异常长度的文本
 */
export function normalizeTeacherName(raw: string): string | null {
  let cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;

  const withoutParens = cleaned.replace(/[（(][^）)]*[）)]\s*$/, '').trim();
  if (withoutParens.length >= 2) {
    cleaned = withoutParens;
  }

  const suffixMatch = /^([\u4e00-\u9fa5·]{2,})(?:副教授|研究员|老师|教授|讲师|博士)$/.exec(
    cleaned,
  );
  if (suffixMatch) {
    cleaned = suffixMatch[1];
  }

  if (cleaned.length < 2 || cleaned.length > 24) return null;
  if (IGNORED_TEACHER_NAMES.has(cleaned.toLowerCase())) return null;
  if (/[0-9@:#?&=<>\\|]/.test(cleaned)) return null;
  if (/https?:|www\.|\.com|\.cn|\.org/i.test(cleaned)) return null;
  if (hasModerationRisk(cleaned)) return null;

  return cleaned;
}

function dedupeKey(name: string): string {
  const normalized = normalizeTeacherName(name) ?? name.replace(/\s+/g, ' ').trim();
  return normalized.toLowerCase();
}

/**
 * 按课程统计已发布评价中高频出现的教师名（同一篇评价内重复填写同一老师只计 1 篇），
 * 返回达到阈值的教师名列表（按被提及篇数降序）。
 */
export function collectFrequentReviewTeachers(
  reviews: Array<{ courseId: string; teacherNamesText: string }>,
  minCount = AUTO_TEACHER_SUGGESTION_MIN_COUNT,
): Map<string, string[]> {
  const countsByCourse = new Map<string, Map<string, { name: string; count: number }>>();

  for (const review of reviews) {
    const uniqueInReview = new Map<string, string>();
    for (const part of splitTeacherNames(review.teacherNamesText)) {
      const normalized = normalizeTeacherName(part);
      if (!normalized) continue;
      const key = normalized.toLowerCase();
      if (!uniqueInReview.has(key)) {
        uniqueInReview.set(key, normalized);
      }
    }

    if (uniqueInReview.size === 0) continue;
    let courseCounts = countsByCourse.get(review.courseId);
    if (!courseCounts) {
      courseCounts = new Map();
      countsByCourse.set(review.courseId, courseCounts);
    }
    for (const [key, name] of uniqueInReview) {
      const prev = courseCounts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        courseCounts.set(key, { name, count: 1 });
      }
    }
  }

  const result = new Map<string, string[]>();
  for (const [courseId, courseCounts] of countsByCourse) {
    const qualified = [...courseCounts.values()]
      .filter((entry) => entry.count >= minCount)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
      .map((entry) => entry.name);
    if (qualified.length > 0) {
      result.set(courseId, qualified);
    }
  }
  return result;
}

/**
 * 合并「已发布评价中高频达标的教师」与「教务开课底库教师」，自动去重并让高频评价教师排在前面。
 */
export function mergeCourseTeachers(
  catalogTeachers: string[],
  frequentReviewTeachers: string[] = [],
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const name of [...frequentReviewTeachers, ...catalogTeachers]) {
    const trimmed = name.replace(/\s+/g, ' ').trim();
    if (!trimmed) continue;
    const key = dedupeKey(trimmed);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(trimmed);
  }
  return merged;
}
