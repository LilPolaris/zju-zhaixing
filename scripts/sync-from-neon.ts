import { PrismaClient } from '@prisma/client';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

/**
 * Zero-PII reverse sync from website PostgreSQL/SQLite database into `data/`.
 *
 * Security boundary:
 * - Strictly uses explicit Prisma `select` whitelists.
 * - NEVER queries `internalName`, `internalStudentId`, `internalContact`,
 *   `internalNote`, `authorUserId`, `uploaderUserId`, `reviewedById`, or `reviewComment`.
 * - Only pulls records with `status === 'PUBLISHED'`.
 *
 * Editorial workflow:
 * - By default only adds NEW `PUBLISHED` reviews & resources not yet in `data/`
 *   so manual editorial fixes in Git are never overwritten silently.
 * - Pass `--update-existing` only when intentionally overwriting from DB edits.
 */

type Options = {
  updateExisting: boolean;
  addMissingCourses: boolean;
  dryRun: boolean;
  report?: string;
  jsonReport?: string;
};

type CourseCodeEntry = {
  code: string;
  codeSystem: string;
  credits: number;
  isPrimary: boolean;
};

type CourseRecord = {
  code: string;
  name: string;
  englishName: string | null;
  credits: number;
  departmentName: string;
  campuses: string[];
  sourceOrigin: string;
  handbookPart: string | null;
  handbookGroup: string | null;
  handbookSlug: string | null;
  codes: CourseCodeEntry[];
  displayCode: string;
  recommendedTerm: string | null;
  courseCategory: string | null;
  prerequisitesText: string | null;
  examFormat: string | null;
};

type CoursesFile = {
  $schemaVersion: string;
  stats: Record<string, number>;
  courses: CourseRecord[];
};

type ResourceRecord = {
  manuscriptCode: string;
  legacyRefId: string | null;
  courseCode: string | null;
  courseName: string;
  title: string;
  category: string;
  externalUrl: string;
  accessCode: string | null;
  accessNote: string | null;
  term: string | null;
  signatureMode: string;
  displayAuthor: string | null;
  sourceType: string;
  rightsConfirmed: boolean;
  handbookSection: string;
};

type ExistingReviewMeta = {
  filePath: string;
  feishuId: string | null;
  originFile: string | null;
};

const REPO_DIR = resolve(__dirname, '..');
const DATA_DIR = join(REPO_DIR, 'data');
const REVIEWS_DIR = join(DATA_DIR, 'reviews');
const COURSES_PATH = join(DATA_DIR, 'courses.json');
const RESOURCES_PATH = join(DATA_DIR, 'resources.json');

const VALID_SIG = new Set(['REAL_NAME', 'NICKNAME', 'ANONYMOUS']);
const VALID_SRC = new Set(['ORIGINAL', 'CC98_REPOST', 'AUTHORIZED_REPOST']);
const VALID_ROLE = new Set([
  'MAJOR_REQUIRED',
  'MAJOR_ELECTIVE',
  'CROSS_MAJOR_ELECTIVE',
  'MINOR',
  'GENERAL_ELECTIVE',
  'OTHER',
]);
const VALID_CAMPUS = new Set([
  '紫金港', '玉泉', '西溪', '华家池', '之江', '舟山', '海宁', '其他/线上', '其他·线上',
]);
const VALID_TAGS = new Set([
  '闭卷', '开卷', '半开卷', '大作业', '实验重', '小组汇报', '考勤点名', '不点名', '给分好', '论文考核',
]);
const VALID_RES_CAT = new Set([
  'SLIDES_SYLLABUS', 'STUDY_NOTES', 'PAST_EXAMS', 'LAB_GUIDE', 'CC98_LINK', 'OTHER',
]);

const REVIEW_CODE_RE = /^ZX-\d{4}-\d{4}$/;
const RESOURCE_CODE_RE = /^ZX-FILE-\d{4}-\d{4}$/;
const TERM_RE = /^\d{4}-\d{4}学年(?:秋冬|春夏|秋|冬|春|夏|短学期)$/;
const GPA_RE = /^(?:[0-4]\.\d|5\.0)(?:–(?:[0-4]\.\d|5\.0))?$|^通过$|^不通过$/;
const URL_RE = /^https?:\/\/[^\s<>"'，。；、]+$/i;
const PHONE_RE = /(?<!\d)1[3-9]\d{9}(?!\d)/;

const USAGE = [
  '用法: npx tsx scripts/sync-from-neon.ts [选项]',
  '  --update-existing      覆盖更新 data/ 中已存在的同稿号条目（默认仅新增）',
  '  --no-add-courses       遇到 data/courses.json 尚未收录的课程时跳过而非自动补充',
  '  --dry-run              预演统计，不写入任何文件',
  '  --report <path>        输出 Markdown 同步报告（适合用作 GitHub PR 正文）',
  '  --json-report <path>   输出 JSON 同步统计',
  '  -h, --help             显示帮助',
].join('\n');

function readOptions(): Options | null {
  const { values } = parseArgs({
    allowPositionals: false,
    options: {
      'update-existing': { type: 'boolean', default: false },
      'no-add-courses': { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      report: { type: 'string' },
      'json-report': { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(USAGE);
    return null;
  }
  return {
    updateExisting: values['update-existing'],
    addMissingCourses: !values['no-add-courses'],
    dryRun: values['dry-run'],
    report: values.report,
    jsonReport: values['json-report'],
  };
}

function parseJsonStringArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string').map((s) => s.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function normalizeTerm(raw: string | null | undefined): { term: string | null; termNote: string | null } {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === '未知' || trimmed === '不详') {
    return { term: null, termNote: null };
  }
  const unified = trimmed.replace(/\s*[—–~～－\-]\s*/g, '-');
  const m = /^(\d{4}-\d{4})\s*(?:学年\s*)?(秋冬|春夏|秋|冬|春|夏|短)(?:学期)?$/.exec(unified);
  if (m) {
    const suffix = m[2] === '短' ? '短学期' : m[2];
    const candidate = `${m[1]}学年${suffix}`;
    if (TERM_RE.test(candidate)) {
      return { term: candidate, termNote: null };
    }
  }
  if (TERM_RE.test(unified)) {
    return { term: unified, termNote: null };
  }
  return { term: null, termNote: trimmed };
}

function score100ToGpa(score: number): string | null {
  if (!Number.isFinite(score) || score < 0 || score > 100) return null;
  if (score >= 95) return '5.0';
  if (score >= 92) return '4.8';
  if (score >= 89) return '4.5';
  if (score >= 86) return '4.2';
  if (score >= 83) return '3.9';
  if (score >= 80) return '3.6';
  if (score >= 77) return '3.3';
  if (score >= 74) return '3.0';
  if (score >= 71) return '2.7';
  if (score >= 68) return '2.4';
  if (score >= 65) return '2.1';
  if (score >= 62) return '1.8';
  if (score >= 60) return '1.5';
  return '0.0';
}

function singleGradeToGpa(token: string): string | null {
  const clean = token.trim().replace(/\/5(?:\.0)?$/, '').replace(/分$/, '').trim();
  if (!clean) return null;
  if (clean === '满绩') return '5.0';
  const letterMap: Record<string, string> = {
    '优': '4.5', '优秀': '4.5',
    '良': '3.5', '良好': '3.5',
    '中': '2.5', '中等': '2.5',
    '及格': '1.5', '不及格': '0.0',
    'A+': '5.0', 'A': '4.5', 'A-': '4.2',
  };
  if (Object.hasOwn(letterMap, clean.toUpperCase())) return letterMap[clean.toUpperCase()];
  if (Object.hasOwn(letterMap, clean)) return letterMap[clean];

  if (/^(?:[0-4](?:\.\d)?|5(?:\.0)?)$/.test(clean)) {
    const val = Number(clean);
    if (val >= 0 && val <= 5) return val.toFixed(1);
  }
  if (/^\d{2,3}(?:\.\d+)?$/.test(clean)) {
    return score100ToGpa(Number(clean));
  }
  return null;
}

function normalizeFinalGrade(raw: string | null | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || /^(?:不公开|保密|未知|无|暂无|-|—)$/.test(trimmed)) return null;
  if (/^(?:通过|合格|P|PASS)$/i.test(trimmed)) return '通过';
  if (/^(?:不通过|不合格|NP|FAIL)$/i.test(trimmed)) return '不通过';

  const normalizedRange = trimmed.replace(/\s*[—–~～－\-]\s*/g, '–').replace(/\/5(?:\.0)?/g, '');
  if (GPA_RE.test(normalizedRange)) return normalizedRange;

  if (normalizedRange.includes('–')) {
    const parts = normalizedRange.split('–');
    if (parts.length === 2) {
      const lo = singleGradeToGpa(parts[0]);
      const hi = singleGradeToGpa(parts[1]);
      if (lo && hi) {
        const pair = lo === hi ? lo : (Number(lo) <= Number(hi) ? `${lo}–${hi}` : `${hi}–${lo}`);
        return GPA_RE.test(pair) ? pair : null;
      }
    }
    return null;
  }

  const single = singleGradeToGpa(normalizedRange);
  return single && GPA_RE.test(single) ? single : null;
}

function normalizeRating(val: number | null | undefined): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  const rounded = Math.round(val * 2) / 2;
  if (rounded < 0.5 || rounded > 5.0) return null;
  return rounded;
}

function normalizeSignature(
  rawMode: string | null | undefined,
  rawAuthor: string | null | undefined,
  warnings: string[],
  code: string,
): { signatureMode: string; displayAuthor: string | null } {
  const mode = rawMode && VALID_SIG.has(rawMode) ? rawMode : 'ANONYMOUS';
  if (mode === 'ANONYMOUS') {
    return { signatureMode: 'ANONYMOUS', displayAuthor: null };
  }
  const author = (rawAuthor ?? '').trim();
  if (!author) {
    return { signatureMode: 'ANONYMOUS', displayAuthor: null };
  }
  if (PHONE_RE.test(author) || author.toLowerCase().includes('cc98账号')) {
    warnings.push(`${code}: displayAuthor 疑似含手机号或账号后缀，已安全降级为匿名，请人工复核。`);
    return { signatureMode: 'ANONYMOUS', displayAuthor: null };
  }
  return { signatureMode: mode, displayAuthor: author };
}

function yamlScalar(value: string | number | boolean | null, forceSingleQuote = false): string {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  if (value === '') return "''";
  if (forceSingleQuote && !value.includes('\n')) {
    return `'${value.replaceAll("'", "''")}'`;
  }
  const needsQuote =
    value.includes('\n') ||
    value.includes('\r') ||
    /^\s|\s$/.test(value) ||
    /^(?:null|~|true|false|yes|no|on|off)$/i.test(value) ||
    /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value) ||
    /^[-?:,[\]{}#&*!|>'"%@`]/.test(value) ||
    /:\s|\s#/.test(value) ||
    value.endsWith(':');
  if (!needsQuote) return value;
  if (!value.includes('\n') && !value.includes('\r')) {
    return `'${value.replaceAll("'", "''")}'`;
  }
  return JSON.stringify(value);
}

function yamlList(items: string[]): string {
  if (items.length === 0) return '[]';
  return '\n' + items.map((item) => `  - ${yamlScalar(item)}`).join('\n');
}

function scanExistingReviews(dir: string): Map<string, ExistingReviewMeta> {
  const map = new Map<string, ExistingReviewMeta>();
  if (!existsSync(dir)) return map;

  const walk = (current: string) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        const text = readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
        if (!text.startsWith('---\n')) continue;
        const end = text.indexOf('\n---\n', 4);
        if (end === -1) continue;
        const fm = text.slice(4, end);
        const mcMatch = /^manuscriptCode:\s*['"]?([^\s'"]+)['"]?\s*$/m.exec(fm);
        if (!mcMatch) continue;
        const feishuMatch = /^feishuId:\s*(.+?)\s*$/m.exec(fm);
        const originMatch = /^originFile:\s*(.+?)\s*$/m.exec(fm);
        const unquote = (raw?: string): string | null => {
          if (!raw || raw === 'null' || raw === "''" || raw === '""') return null;
          return raw.replace(/^['"]|['"]$/g, '');
        };
        map.set(mcMatch[1], {
          filePath: fullPath,
          feishuId: unquote(feishuMatch?.[1]),
          originFile: unquote(originMatch?.[1]),
        });
      }
    }
  };

  walk(dir);
  return map;
}

function normalizeUrlForDedup(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function formatReviewMarkdown(input: {
  manuscriptCode: string;
  feishuId: string | null;
  courseCode: string;
  courseName: string;
  term: string | null;
  termNote: string | null;
  teacherNamesText: string | null;
  teachingClass: string | null;
  campuses: string[];
  enrollmentRole: string | null;
  finalGrade: string | null;
  signatureMode: string;
  displayAuthor: string | null;
  authorCollege: string;
  sourceType: string;
  sourceUrlOrCitation: string | null;
  sourceAttributionNote: string | null;
  ratings: {
    recommend: number | null;
    difficulty: number | null;
    workload: number | null;
    exam: number | null;
    gain: number | null;
  };
  tags: string[];
  recommendedResources: string | null;
  rightsConfirmed: boolean;
  originFile: string | null;
  body: string;
}): string {
  const lines = [
    '---',
    `manuscriptCode: ${yamlScalar(input.manuscriptCode)}`,
    `feishuId: ${yamlScalar(input.feishuId)}`,
    `courseCode: ${yamlScalar(input.courseCode)}`,
    `courseName: ${yamlScalar(input.courseName)}`,
    `term: ${yamlScalar(input.term)}`,
    `termNote: ${yamlScalar(input.termNote)}`,
    `teacherNamesText: ${yamlScalar(input.teacherNamesText)}`,
    `teachingClass: ${yamlScalar(input.teachingClass)}`,
    `campuses:${input.campuses.length ? yamlList(input.campuses) : ' []'}`,
    `enrollmentRole: ${yamlScalar(input.enrollmentRole)}`,
    `finalGrade: ${input.finalGrade ? yamlScalar(input.finalGrade, true) : 'null'}`,
    `signatureMode: ${yamlScalar(input.signatureMode)}`,
    `displayAuthor: ${yamlScalar(input.displayAuthor)}`,
    `authorCollege: ${yamlScalar(input.authorCollege)}`,
    `sourceType: ${yamlScalar(input.sourceType)}`,
    `sourceUrlOrCitation: ${yamlScalar(input.sourceUrlOrCitation)}`,
    `sourceAttributionNote: ${yamlScalar(input.sourceAttributionNote)}`,
    'ratings:',
    `  recommend: ${yamlScalar(input.ratings.recommend)}`,
    `  difficulty: ${yamlScalar(input.ratings.difficulty)}`,
    `  workload: ${yamlScalar(input.ratings.workload)}`,
    `  exam: ${yamlScalar(input.ratings.exam)}`,
    `  gain: ${yamlScalar(input.ratings.gain)}`,
    `tags:${input.tags.length ? yamlList(input.tags) : ' []'}`,
    `recommendedResources: ${yamlScalar(input.recommendedResources)}`,
    `rightsConfirmed: ${yamlScalar(input.rightsConfirmed)}`,
    `originFile: ${yamlScalar(input.originFile)}`,
    '---',
    '',
    input.body,
    '',
  ];
  return lines.join('\n');
}

function readDatabaseUrlFromFile(filePath: string): string {
  if (!existsSync(filePath)) return '';
  for (const rawLine of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = /^DATABASE_URL\s*=\s*(.+)$/.exec(trimmed);
    if (match) {
      return match[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return '';
}

function loadPostgresDatabaseUrl(): string {
  const candidates = [
    process.env.DATABASE_URL?.trim() ?? '',
    readDatabaseUrlFromFile(join(REPO_DIR, '.env.production')),
    readDatabaseUrlFromFile(join(REPO_DIR, '.env')),
  ];
  const url = candidates.find((candidate) => /^postgres(?:ql)?:\/\//i.test(candidate)) ?? '';
  if (!url) {
    throw new Error('未检测到有效的 postgresql:// DATABASE_URL。请通过环境变量或 .env.production 指定线上 PostgreSQL 连接串。');
  }
  return url;
}

async function main() {
  const options = readOptions();
  if (!options) return;

  const databaseUrl = loadPostgresDatabaseUrl();
  process.env.DATABASE_URL = databaseUrl;

  const coursesData = JSON.parse(readFileSync(COURSES_PATH, 'utf8')) as CoursesFile;
  const courseByCode = new Map<string, CourseRecord>();
  const primaryByAlias = new Map<string, string>();
  for (const c of coursesData.courses) {
    courseByCode.set(c.code.toUpperCase(), c);
    primaryByAlias.set(c.code.toUpperCase(), c.code);
    for (const cc of c.codes ?? []) {
      primaryByAlias.set(cc.code.toUpperCase(), c.code);
    }
  }

  const existingReviews = scanExistingReviews(REVIEWS_DIR);
  const resourcesList = JSON.parse(readFileSync(RESOURCES_PATH, 'utf8')) as ResourceRecord[];
  const resourceIndexByCode = new Map<string, number>();
  const existingResUrls = new Set<string>();
  resourcesList.forEach((r, idx) => {
    resourceIndexByCode.set(r.manuscriptCode, idx);
    if (r.courseCode && r.externalUrl) {
      existingResUrls.add(`${r.courseCode}::${normalizeUrlForDedup(r.externalUrl)}`);
    }
  });

  const addedCourses: string[] = [];
  const addedReviews: Array<{ code: string; courseCode: string; courseName: string; author: string }> = [];
  const updatedReviews: Array<{ code: string; courseCode: string; courseName: string }> = [];
  const addedResources: Array<{ code: string; courseCode: string; courseName: string; title: string }> = [];
  const updatedResources: Array<{ code: string; courseCode: string; title: string }> = [];
  const skippedItems: string[] = [];
  const warnings: string[] = [];
  const privacyWarnings: string[] = [];

  let coursesDirty = false;
  let resourcesDirty = false;

  const resolveOrAddCourse = (
    dbCourse: {
      code: string;
      name: string;
      englishName: string | null;
      credits: number;
      departmentName: string;
      campusesJson: string;
      description: string | null;
      codes: Array<{ code: string; codeSystem: string; credits: number; isPrimary: boolean }>;
    },
    snapshotCode: string | null,
    itemCode: string,
  ): CourseRecord | null => {
    const candidates = [
      dbCourse.code.trim().toUpperCase(),
      ...(snapshotCode ? [snapshotCode.trim().toUpperCase()] : []),
      ...dbCourse.codes.map((cc) => cc.code.trim().toUpperCase()),
    ];
    for (const cand of candidates) {
      const primary = primaryByAlias.get(cand);
      if (primary) {
        return courseByCode.get(primary.toUpperCase()) ?? null;
      }
    }
    if (!options.addMissingCourses) {
      skippedItems.push(`${itemCode}: 课程 ${dbCourse.code}（${dbCourse.name}）未在 data/courses.json 中登记，已跳过。`);
      return null;
    }

    const codeEntries: CourseCodeEntry[] =
      dbCourse.codes.length > 0
        ? dbCourse.codes.map((cc) => ({
            code: cc.code.trim().toUpperCase(),
            codeSystem: cc.codeSystem || 'NEW',
            credits: Number(cc.credits),
            isPrimary: Boolean(cc.isPrimary),
          }))
        : [
            {
              code: dbCourse.code.trim().toUpperCase(),
              codeSystem: 'NEW',
              credits: Number(dbCourse.credits),
              isPrimary: true,
            },
          ];

    const primaryCode = dbCourse.code.trim().toUpperCase();
    const altCodes = codeEntries.filter((cc) => cc.code !== primaryCode).map((cc) => cc.code);
    const newCourse: CourseRecord = {
      code: primaryCode,
      name: dbCourse.name.trim(),
      englishName: dbCourse.englishName,
      credits: Number(dbCourse.credits),
      departmentName: dbCourse.departmentName.trim() || '其他院系',
      campuses: parseJsonStringArray(dbCourse.campusesJson),
      sourceOrigin: 'WEBSITE_SYNC',
      handbookPart: null,
      handbookGroup: null,
      handbookSlug: null,
      codes: codeEntries,
      displayCode: altCodes.length > 0 ? `${primaryCode}（${altCodes.join(' / ')}）` : primaryCode,
      recommendedTerm: null,
      courseCategory: dbCourse.description,
      prerequisitesText: null,
      examFormat: null,
    };

    coursesData.courses.push(newCourse);
    courseByCode.set(primaryCode, newCourse);
    for (const cc of codeEntries) {
      primaryByAlias.set(cc.code, primaryCode);
    }
    coursesData.stats.totalCourses = coursesData.courses.length;
    coursesData.stats.totalCourseCodes = coursesData.courses.reduce(
      (sum, item) => sum + (item.codes?.length ?? 1),
      0,
    );
    coursesDirty = true;
    addedCourses.push(`${primaryCode} ${newCourse.name}`);
    return newCourse;
  };

  const prisma = new PrismaClient();
  try {
    // 1. Pull PUBLISHED reviews (strict zero-PII select)
    const dbReviews = await prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ manuscriptCode: 'asc' }],
      select: {
        manuscriptCode: true,
        courseCodeSnapshot: true,
        term: true,
        teacherNamesText: true,
        teachingClass: true,
        campusesJson: true,
        enrollmentRole: true,
        finalGrade: true,
        signatureMode: true,
        displayAuthor: true,
        authorCollege: true,
        sourceType: true,
        sourceUrlOrCitation: true,
        sourceAttributionNote: true,
        ratingRecommend: true,
        ratingDifficulty: true,
        ratingWorkload: true,
        ratingExam: true,
        ratingGain: true,
        submissionMode: true,
        contentMarkdown: true,
        externalContentUrl: true,
        externalAccessNote: true,
        recommendedResources: true,
        tagsJson: true,
        rightsConfirmed: true,
        course: {
          select: {
            code: true,
            name: true,
            englishName: true,
            credits: true,
            departmentName: true,
            campusesJson: true,
            description: true,
            codes: {
              select: { code: true, codeSystem: true, credits: true, isPrimary: true },
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });

    for (const rev of dbReviews) {
      const code = rev.manuscriptCode.trim();
      if (!REVIEW_CODE_RE.test(code)) {
        skippedItems.push(`${code}: 非标准评价稿号，已跳过。`);
        continue;
      }

      const existing = existingReviews.get(code);
      if (existing && !options.updateExisting) {
        continue;
      }

      const course = resolveOrAddCourse(rev.course, rev.courseCodeSnapshot, code);
      if (!course) continue;

      let body = (rev.contentMarkdown ?? '').replace(/\r\n/g, '\n').trim();
      if (!body && rev.externalContentUrl && URL_RE.test(rev.externalContentUrl.trim())) {
        const note = rev.externalAccessNote?.trim() ? `（${rev.externalAccessNote.trim()}）` : '';
        body = `详见评价原文外链：[查看原文](${rev.externalContentUrl.trim()})${note}`;
      }
      if (!body) {
        skippedItems.push(`${code}: 正文为空（submissionMode=${rev.submissionMode}），已跳过。`);
        continue;
      }

      if (PHONE_RE.test(body)) {
        privacyWarnings.push(`${code}（${course.code} ${course.name}）: 正文检测到疑似 11 位手机号，合并 PR 前请务必人工核查脱敏！`);
      }

      const { term, termNote } = normalizeTerm(rev.term);
      const teacherRaw = (rev.teacherNamesText ?? '').trim();
      const teacherNamesText = !teacherRaw || teacherRaw === '未知' ? null : teacherRaw;
      const teachingClass = rev.teachingClass?.trim() || null;
      const campuses = parseJsonStringArray(rev.campusesJson)
        .map((cp) => (cp === '其他/线上' ? '其他·线上' : cp))
        .filter((cp) => VALID_CAMPUS.has(cp));
      const tags = parseJsonStringArray(rev.tagsJson).filter((tg) => VALID_TAGS.has(tg));
      const enrollmentRole = rev.enrollmentRole && VALID_ROLE.has(rev.enrollmentRole)
        ? rev.enrollmentRole
        : null;

      const finalGrade = normalizeFinalGrade(rev.finalGrade);
      if (rev.finalGrade?.trim() && !finalGrade && !/^(?:不公开|保密|未知|无|暂无|-|—)$/.test(rev.finalGrade.trim())) {
        warnings.push(`${code}: 原始成绩 "${rev.finalGrade.trim()}" 无法自动换算为五分制，已暂留 null。`);
      }

      const { signatureMode, displayAuthor } = normalizeSignature(
        rev.signatureMode,
        rev.displayAuthor,
        warnings,
        code,
      );

      const sourceType = VALID_SRC.has(rev.sourceType) ? rev.sourceType : 'ORIGINAL';
      let sourceUrlOrCitation: string | null = null;
      let sourceAttributionNote = rev.sourceAttributionNote?.trim() || null;
      const rawUrl = rev.sourceUrlOrCitation?.trim() || null;
      if (rawUrl) {
        if (URL_RE.test(rawUrl) && !rawUrl.includes('复制本链接')) {
          sourceUrlOrCitation = rawUrl;
        } else if (!sourceAttributionNote) {
          sourceAttributionNote = rawUrl;
        }
      }

      const targetPath = existing?.filePath ?? join(REVIEWS_DIR, course.code, `${code}.md`);
      const markdown = formatReviewMarkdown({
        manuscriptCode: code,
        feishuId: existing?.feishuId ?? null,
        courseCode: course.code,
        courseName: course.name,
        term,
        termNote,
        teacherNamesText,
        teachingClass,
        campuses,
        enrollmentRole,
        finalGrade,
        signatureMode,
        displayAuthor,
        authorCollege: (rev.authorCollege ?? '').trim(),
        sourceType,
        sourceUrlOrCitation,
        sourceAttributionNote,
        ratings: {
          recommend: normalizeRating(rev.ratingRecommend),
          difficulty: normalizeRating(rev.ratingDifficulty),
          workload: normalizeRating(rev.ratingWorkload),
          exam: normalizeRating(rev.ratingExam),
          gain: normalizeRating(rev.ratingGain),
        },
        tags,
        recommendedResources: rev.recommendedResources?.trim() || null,
        rightsConfirmed: Boolean(rev.rightsConfirmed),
        originFile: existing?.originFile ?? 'website:neon',
        body,
      });

      if (!options.dryRun) {
        mkdirSync(dirname(targetPath), { recursive: true });
        writeFileSync(targetPath, markdown, 'utf8');
      }

      if (existing) {
        updatedReviews.push({ code, courseCode: course.code, courseName: course.name });
      } else {
        addedReviews.push({
          code,
          courseCode: course.code,
          courseName: course.name,
          author: displayAuthor ?? '匿名',
        });
      }
    }

    // 2. Pull PUBLISHED resources (strict zero-PII select)
    const dbResources = await prisma.courseResource.findMany({
      where: { status: 'PUBLISHED', manuscriptCode: { not: null } },
      orderBy: [{ manuscriptCode: 'asc' }],
      select: {
        manuscriptCode: true,
        courseCodeSnapshot: true,
        title: true,
        category: true,
        externalUrl: true,
        accessCode: true,
        accessNote: true,
        term: true,
        signatureMode: true,
        displayAuthor: true,
        rightsConfirmed: true,
        course: {
          select: {
            code: true,
            name: true,
            englishName: true,
            credits: true,
            departmentName: true,
            campusesJson: true,
            description: true,
            codes: {
              select: { code: true, codeSystem: true, credits: true, isPrimary: true },
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });

    for (const res of dbResources) {
      const code = (res.manuscriptCode ?? '').trim();
      if (!RESOURCE_CODE_RE.test(code)) {
        continue;
      }

      const existingIdx = resourceIndexByCode.get(code);
      if (existingIdx !== undefined && !options.updateExisting) {
        continue;
      }

      const url = (res.externalUrl ?? '').trim();
      if (!url || !URL_RE.test(url)) {
        skippedItems.push(`${code}: 缺少合法 externalUrl，已跳过。`);
        continue;
      }

      const course = resolveOrAddCourse(res.course, res.courseCodeSnapshot, code);
      if (!course) continue;

      const dedupKey = `${course.code}::${normalizeUrlForDedup(url)}`;
      if (existingIdx === undefined && existingResUrls.has(dedupKey)) {
        warnings.push(`${code}（${course.code} ${res.title}）: 同课程下已存在相同外链 URL，已跳过以防重复。`);
        continue;
      }

      const { signatureMode, displayAuthor } = normalizeSignature(
        res.signatureMode,
        res.displayAuthor,
        warnings,
        code,
      );
      const category = VALID_RES_CAT.has(res.category) ? res.category : 'OTHER';
      const prev = existingIdx !== undefined ? resourcesList[existingIdx] : undefined;

      const nextRecord: ResourceRecord = {
        manuscriptCode: code,
        legacyRefId: prev?.legacyRefId ?? null,
        courseCode: course.code,
        courseName: course.name,
        title: res.title.trim(),
        category,
        externalUrl: url,
        accessCode: res.accessCode?.trim() || null,
        accessNote: res.accessNote?.trim() || null,
        term: res.term?.trim() || null,
        signatureMode,
        displayAuthor,
        sourceType: prev?.sourceType ?? (url.includes('cc98.org') ? 'CC98_REPOST' : 'ORIGINAL'),
        rightsConfirmed: Boolean(res.rightsConfirmed),
        handbookSection: prev?.handbookSection ?? '课程资料索引',
      };

      if (existingIdx !== undefined) {
        resourcesList[existingIdx] = nextRecord;
        updatedResources.push({ code, courseCode: course.code, title: nextRecord.title });
      } else {
        resourcesList.push(nextRecord);
        resourceIndexByCode.set(code, resourcesList.length - 1);
        existingResUrls.add(dedupKey);
        addedResources.push({
          code,
          courseCode: course.code,
          courseName: course.name,
          title: nextRecord.title,
        });
      }
      resourcesDirty = true;
    }

    if (!options.dryRun) {
      if (coursesDirty) {
        writeFileSync(COURSES_PATH, JSON.stringify(coursesData, null, 2) + '\n', 'utf8');
      }
      if (resourcesDirty) {
        writeFileSync(RESOURCES_PATH, JSON.stringify(resourcesList, null, 2) + '\n', 'utf8');
      }
    }

    const summary = {
      dryRun: options.dryRun,
      updateExisting: options.updateExisting,
      scannedPublishedReviews: dbReviews.length,
      scannedPublishedResources: dbResources.length,
      addedCoursesCount: addedCourses.length,
      addedReviewsCount: addedReviews.length,
      updatedReviewsCount: updatedReviews.length,
      addedResourcesCount: addedResources.length,
      updatedResourcesCount: updatedResources.length,
      skippedCount: skippedItems.length,
      warningsCount: warnings.length,
      privacyWarningsCount: privacyWarnings.length,
      addedCourses,
      addedReviews,
      updatedReviews,
      addedResources,
      updatedResources,
      skippedItems,
      warnings,
      privacyWarnings,
    };

    if (options.jsonReport) {
      mkdirSync(dirname(resolve(options.jsonReport)), { recursive: true });
      writeFileSync(resolve(options.jsonReport), JSON.stringify(summary, null, 2) + '\n', 'utf8');
    }

    if (options.report) {
      const md: string[] = [
        '## 网站新发布投稿同步报告（零 PII 导出）',
        '',
        `- 扫描线上 \`PUBLISHED\` 评价：**${dbReviews.length}** 篇 → 新增 **${addedReviews.length}** 篇${updatedReviews.length ? `，更新 **${updatedReviews.length}** 篇` : ''}`,
        `- 扫描线上 \`PUBLISHED\` 资料：**${dbResources.length}** 条 → 新增 **${addedResources.length}** 条${updatedResources.length ? `，更新 **${updatedResources.length}** 条` : ''}`,
        ...(addedCourses.length ? [`- 自动补充课程字典：**${addedCourses.length}** 门（${addedCourses.join('、')}）`] : []),
        '',
      ];

      if (privacyWarnings.length > 0) {
        md.push('### ⚠️ 隐私高危提醒（合并前必查）', '');
        for (const w of privacyWarnings) md.push(`- ${w}`);
        md.push('');
      }

      if (addedReviews.length > 0) {
        md.push('### 新增课程评价', '', '| 稿号 | 课程代码 | 课程名称 | 公开署名 |', '| :--- | :--- | :--- | :--- |');
        for (const r of addedReviews) {
          md.push(`| \`${r.code}\` | \`${r.courseCode}\` | ${r.courseName} | ${r.author} |`);
        }
        md.push('');
      }

      if (addedResources.length > 0) {
        md.push('### 新增学习资料外链', '', '| 稿号 | 课程代码 | 课程名称 | 资料标题 |', '| :--- | :--- | :--- | :--- |');
        for (const r of addedResources) {
          md.push(`| \`${r.code}\` | \`${r.courseCode}\` | ${r.courseName} | ${r.title} |`);
        }
        md.push('');
      }

      if (warnings.length > 0) {
        md.push('### 归一化提醒', '');
        for (const w of warnings) md.push(`- ${w}`);
        md.push('');
      }

      if (skippedItems.length > 0) {
        md.push('### 跳过条目', '');
        for (const s of skippedItems) md.push(`- ${s}`);
        md.push('');
      }

      md.push(
        '### 编委会合并前核查清单',
        '- [ ] 已核对新增评价正文无不当言论、手机号、微信号或第三方侵权内容',
        '- [ ] GitHub Actions `handbook-lint`（`lint.py` + Typst 试编译）已全部通过',
        '- [ ] 本 PR 仅同步公开展示字段（不含任何 `internal*` 后台核对信息）',
        '',
      );

      mkdirSync(dirname(resolve(options.report)), { recursive: true });
      writeFileSync(resolve(options.report), md.join('\n'), 'utf8');
    }

    console.log(JSON.stringify({
      dryRun: summary.dryRun,
      scannedPublishedReviews: summary.scannedPublishedReviews,
      scannedPublishedResources: summary.scannedPublishedResources,
      addedCourses: summary.addedCoursesCount,
      addedReviews: summary.addedReviewsCount,
      updatedReviews: summary.updatedReviewsCount,
      addedResources: summary.addedResourcesCount,
      updatedResources: summary.updatedResourcesCount,
      skipped: summary.skippedCount,
      warnings: summary.warningsCount,
      privacyWarnings: summary.privacyWarningsCount,
    }, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
