import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { allocateManuscriptCode, type ManuscriptKind } from '../src/lib/manuscript';
import {
  CAMPUSES, ENROLLMENT_ROLE_LABELS, RESOURCE_CATEGORY_LABELS, SIGNATURE_MODE_LABELS,
  SOURCE_TYPE_LABELS, SUBMISSION_MODE_LABELS, type ReviewStatus,
} from '../src/types/domain';

type ImportStatus = Extract<ReviewStatus, 'PENDING' | 'STAGED' | 'PUBLISHED'>;
type Options = {
  input: string;
  kind: ManuscriptKind;
  status: ImportStatus;
  batchId: string;
  year: number;
  sheet?: string;
  headerRow: string;
  dryRun: boolean;
  stripRewardIdentity: boolean;
  allowOverwrite: boolean;
  report?: string;
  python?: string;
};

class ImportError extends Error {}

const USAGE = '用法  npx tsx scripts/import-submissions.ts <input.xlsx|input.csv|input.json> '
  + '--kind <review|resource> [--status <PENDING|STAGED|PUBLISHED>] '
  + '[--batch-id <id>] [--year <int>] [--sheet <name>] [--header-row <int|auto>] '
  + '[--strip-reward-identity] [--allow-overwrite] [--dry-run] [--report <path>] [--python <cmd>]';

function readOptions(): Options | null {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      kind: { type: 'string' },
      status: { type: 'string', default: 'STAGED' },
      'batch-id': { type: 'string' },
      year: { type: 'string', default: '2026' },
      sheet: { type: 'string' },
      'header-row': { type: 'string', default: '1' },
      'strip-reward-identity': { type: 'boolean', default: false },
      'allow-overwrite': { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      report: { type: 'string' },
      python: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return null;
  if (positionals.length !== 1 || (values.kind !== 'review' && values.kind !== 'resource')) {
    throw new ImportError(USAGE);
  }
  const { status, year, sheet, report, python } = values;
  if (status !== 'PENDING' && status !== 'STAGED' && status !== 'PUBLISHED') {
    throw new ImportError('--status 必须为 PENDING、STAGED 或 PUBLISHED。');
  }
  if (!/^[1-9]\d{3}$/.test(year)) throw new ImportError('--year 必须为四位年份。');
  const headerRow = values['header-row'];
  if (headerRow !== 'auto' && (!/^[1-9]\d*$/.test(headerRow) || !Number.isSafeInteger(Number(headerRow)))) {
    throw new ImportError('--header-row 必须为正整数或 auto。');
  }
  const input = resolve(positionals[0]);
  const extension = extname(input).toLowerCase();
  if (!['.xlsx', '.csv', '.json'].includes(extension)) throw new ImportError('输入必须为 XLSX、CSV 或 JSON。');
  if (sheet !== undefined && extension !== '.xlsx') throw new ImportError('--sheet 仅适用于 XLSX。');
  if (report !== undefined) {
    const sourceStat = statSync(input, { throwIfNoEntry: false });
    const reportStat = statSync(report, { throwIfNoEntry: false });
    if (resolve(report) === input || (sourceStat && reportStat && sourceStat.dev === reportStat.dev && sourceStat.ino === reportStat.ino)) {
      throw new ImportError('--report 必须指向与输入不同的文件。');
    }
  }
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format().replaceAll('-', '');
  const batchId = values['batch-id'] ?? `batch-${date}-${randomBytes(3).toString('hex')}`;
  if (!batchId.trim() || /[\u0000-\u001f\u007f]/.test(batchId)) throw new ImportError('--batch-id 无效。');
  return {
    input,
    kind: values.kind === 'review' ? 'REVIEW' : 'RESOURCE',
    status,
    batchId,
    year: Number(year),
    sheet,
    headerRow,
    dryRun: values['dry-run'],
    stripRewardIdentity: values['strip-reward-identity'],
    allowOverwrite: values['allow-overwrite'],
    report,
    python,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readWithPython(options: Options): string {
  const args = [resolve(__dirname, 'read-tabular.py'), options.input, '--header-row', options.headerRow, '--emit-json', '-'];
  if (options.sheet !== undefined) args.push('--sheet', options.sheet);
  let foundPython = false;
  for (const command of options.python === undefined ? ['python', 'python3'] : [options.python]) {
    try {
      return execFileSync(command, args, {
        encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
        maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      if (!isRecord(error) || error.code !== 'ENOENT') foundPython = true;
    }
  }
  throw new ImportError(foundPython
    ? 'Python 读取失败。请检查表格编码、表头行、工作表名与 openpyxl。'
    : '找不到 Python。请使用 --python 指定可执行文件。');
}

type Row = { rowNumber: number; cells: Map<string, string[]>; invalidCells: boolean };

function headerKey(value: string): string {
  return value.normalize('NFKC').trim()
    .replace(/^(?:Q\s*)?\d+\s*(?:[、.:)．-]\s*|\s+)/i, '')
    .replace(/#\d+$/, '')
    .replace(/\[(?:填空题|多选题|单选题|上传文件题|矩阵多选题)]/g, '')
    .replace(/\((?:选填|必填)[^)]*\)|[?。*]+$/g, '')
    .replace(/\s+/g, '').toLowerCase();
}

function cellText(value: unknown): string | undefined {
  if (value === null) return '';
  if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return String(value);
  if (Array.isArray(value)) {
    const elements = value.map((item: unknown) => Array.isArray(item) ? undefined : cellText(item));
    return elements.includes(undefined) ? undefined : elements.join('┋');
  }
  if (typeof value !== 'string' || value.includes('\0')) return undefined;
  const text = value.trim();
  return /^[（(](?:跳过|空|未填写)[）)]$/.test(text) ? '' : text;
}

function readRows(options: Options): Row[] {
  const source = extname(options.input).toLowerCase() === '.json'
    ? readFileSync(options.input, 'utf8') : readWithPython(options);
  let parsed: unknown;
  try {
    parsed = JSON.parse(source.replace(/^\uFEFF/, ''));
  } catch {
    throw new ImportError('输入中的 JSON 格式无效。');
  }
  const records: unknown = isRecord(parsed) ? parsed.rows : parsed;
  if (!Array.isArray(records)) throw new ImportError('JSON 须为记录数组或包含 rows 的表格对象。');
  const rows: Row[] = [];
  for (const [index, record] of (records as unknown[]).entries()) {
    if (!isRecord(record)) throw new ImportError(`第 ${index + 1} 条 JSON 记录须为对象。`);
    const wrapped = Object.hasOwn(record, 'cells');
    const raw = wrapped ? record.cells : record;
    const rowNumber = wrapped ? record.rowNumber : index + 1;
    if (!isRecord(raw) || typeof rowNumber !== 'number' || !Number.isSafeInteger(rowNumber) || rowNumber < 1) {
      throw new ImportError(`第 ${index + 1} 条 JSON 表格记录的 rowNumber 或 cells 无效。`);
    }
    const cells: Row['cells'] = new Map();
    let invalidCells = false;
    for (const [header, value] of Object.entries(raw)) {
      const text = cellText(value);
      if (text === undefined) invalidCells = true;
      if (!text) continue;
      const key = headerKey(header);
      const others = cells.get(key) ?? [];
      others.push(text);
      cells.set(key, others);
    }
    if (cells.size || invalidCells) rows.push({ rowNumber, cells, invalidCells });
  }
  return rows;
}

const HEADERS = {
  courseCode: ['关联课程名称或课程号', '关联课程', '课程号', '课程代码', '课程名称或课程号', '课程名称', '课程'],
  term: ['修读学年及学期', '修读学年和学期', '修读学期', '适用学期', '学期'],
  teacherNamesText: ['任课教师', '授课教师', '教师'],
  teachingClass: ['教学班', '教学班号'],
  campuses: ['campusesJson', '上课校区(可多选)', '上课校区', '校区'],
  campusOther: ['其他/线上', '其他·线上', '校区其他说明', '上课校区(其他/线上)', '上课校区(其他·线上)'],
  enrollmentRole: ['修读身份'],
  enrollmentRoleOther: ['其他修读身份', '修读身份(其他)'],
  finalGrade: ['最终成绩', '成绩'],
  signatureMode: ['公开署名方式', '署名方式'],
  displayAuthor: ['希望公开显示的署名', '公开署名', '署名'],
  internalName: ['姓名(仅供内部核对)', '姓名'],
  internalStudentId: ['学号(仅供内部核对)', '学号'],
  internalContact: ['联系方式(仅供内部核对)', '联系方式'],
  authorCollege: ['所在学院', '学院'],
  authorCollegeOther: ['其他学院', '所在学院(其他学院)'],
  sourceType: ['稿件来源', '来源类型'],
  sourceUrlOrCitation: ['原文链接或可核对的出处', '原文链接', '转载出处'],
  sourceAttributionNote: ['原作者、署名要求及转载说明', '原作者署名及转载说明', '转载说明'],
  submissionMode: ['稿件提交方式', '提交形态', '提交方式'],
  contentMarkdown: ['稿件正文', '评价正文', '正文'],
  documentUpload: ['投稿文件', '评价文档', '上传文件'],
  documentFileName: ['文件名', '投稿文件名称', '投稿文件(文件名)'],
  documentFileUrl: ['文件地址', '投稿文件链接', '投稿文件(URL)'],
  externalContentUrl: ['稿件外链', '稿件链接', '转存链接'],
  externalLinkText: ['稿件链接及必要的访问说明', '稿件链接及访问说明', '网盘链接及提取码'],
  externalAccessCode: ['稿件提取码', '提取码', '访问密码'],
  externalAccessNote: ['稿件访问说明', '访问说明'],
  recommendedResources: ['推荐资源、相关链接或补充素材', '推荐资源', '补充素材'],
  questionnaireRights: ['内容使用确认', '内容使用确认(多选)', '内容使用确认(我已确认)'],
  rightsConfirmed: ['内容使用授权确认', '授权确认', '已确认授权'],
  websiteRightsConfirmed: ['网站发布授权', '已确认网站发布授权'],
  internalNote: ['其他补充或沟通需求', '补充沟通需求', '内部备注'],
  manuscriptCode: ['稿号', '原稿号', '稿件编号', '编号'],
  title: ['资料标题', '资料名称', '标题'],
  category: ['资料分类', '资料类别', '资料类型', '分类'],
  externalUrl: ['资料外链', '资料链接', '外链地址', '外链', '链接'],
  accessCode: ['提取码', '访问密码'],
  accessNote: ['访问说明', '链接备注'],
  watermarkChecked: ['已核查水印', '水印核查', '隐私水印核对'],
} as const;

function field(row: Row, key: keyof typeof HEADERS): string | null {
  for (const name of [key, ...HEADERS[key]]) {
    const value = row.cells.get(headerKey(name))?.[0];
    if (value !== undefined) return value;
  }
  return null;
}

function optionKey(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/[。！!]$/, '');
}

type Flag = (reason: string, blocking?: boolean) => void;

function enumValue<T extends string>(value: string | null, labels: Record<T, string>, extra: Record<string, T>,
  fallback: T | null, label: string, flag: Flag): T | null {
  if (!value) return fallback;
  const key = optionKey(value);
  const match = (Object.keys(labels) as T[]).find((code) => optionKey(code) === key || optionKey(labels[code]) === key);
  if (match !== undefined) return match;
  if (Object.hasOwn(extra, key)) return extra[key];
  flag(`${label}无法识别。`);
  return fallback;
}

const TRUE_VALUES = new Set(['是', 'true', '1', '已确认', '确认', '勾选', '已勾选', '已选', '选中', '已选择', '同意', '√', '✓', 'yes']);
const FALSE_VALUES = new Set(['否', 'false', '0', '未确认', '不同意', '未勾选', '未选', '未选中', '未选择', '×', '-', 'no']);

function confirmed(value: string | null): boolean {
  if (!value) return false;
  const key = optionKey(value);
  if (TRUE_VALUES.has(key)) return true;
  return /^(?:(?:我|本人)(?:已)?(?:确认|同意|承诺|知悉|保证)|(?:我|本人)?已阅读|同意(?:授权|收录|将|以上|上述))/.test(key)
    && !/不同意|不授权|拒绝授权|未授权|未确认|未勾选/.test(key);
}

function watermarkChecked(row: Row): boolean {
  const value = field(row, 'watermarkChecked');
  return confirmed(value) || value === '已核查' || value === '已核对';
}

function normalizeTerm(value: string | null): string | null {
  if (!value) return null;
  const term = value.replace(/\s*[—–~～－\-]\s*/g, '-');
  const match = /^(\d{4}-\d{4})\s*(?:学年\s*)?(秋冬|春夏|短)(?:学期)?$/.exec(term);
  return match ? `${match[1]}学年${match[2]}` : term;
}

function trailingOther(value: string): string | null {
  return value.trim().replace(/^[\s:：\[【〖(（]+|[\s\]】〗)）]+$/g, '') || null;
}

function readCampuses(row: Row, flag: Flag): { campusesJson: string; campusOther: string | null } {
  const input = field(row, 'campuses') ?? '';
  let choices: string[];
  if (input.startsWith('[')) {
    let parsed: unknown;
    try { parsed = JSON.parse(input); } catch { /* reported below */ }
    if (!Array.isArray(parsed) || !parsed.every((value: unknown) => typeof value === 'string')) {
      flag('上课校区须为字符串数组或多选文本。');
      parsed = [];
    }
    choices = parsed as string[];
  } else {
    choices = (input.replace(/其他\s*[／/]\s*线上/g, '其他·线上')
      .match(/(?:\([^)]*\)|（[^）]*）|〖[^〗]*〗|【[^】]*】|[^┋┆|、,，;；\n])+/g) ?? [])
      .flatMap((choice) => /^(?:其他|线上)/.test(choice.trim()) ? [choice] : choice.split(/[／/]/));
  }
  const campuses = new Set<string>();
  const otherNotes: string[] = [];
  for (const choice of choices) {
    const text = choice.trim();
    if (!text) continue;
    const campus = CAMPUSES.find((name) => text === name || text === `${name}校区`);
    const other = /^(?:其他\s*[/／·・]\s*线上|其他|线上)(.*)$/s.exec(text);
    if (campus) {
      campuses.add(campus);
    } else if (other) {
      campuses.add('其他/线上');
      const note = trailingOther(other[1]);
      if (note) otherNotes.push(note);
    } else {
      flag('存在无法识别的校区，请用“其他/线上”填写说明。');
    }
  }
  const campusOther = field(row, 'campusOther') ?? (otherNotes.join('、') || null);
  if (campusOther) campuses.add('其他/线上');
  return { campusesJson: JSON.stringify([...campuses]), campusOther };
}

const DIFFICULTY_LEVELS = [
  ['非常简单', '非常容易'], ['较简单', '比较简单', '较容易', '比较容易'], ['适中', '一般'],
  ['较困难', '比较困难', '较难', '比较难'], ['非常困难', '非常难'],
] as const;
const RATINGS = {
  ratingRecommend: { label: '推荐程度', levels: [
    ['非常不推荐'], ['不太推荐', '较不推荐', '比较不推荐', '不推荐'], ['一般', '适中'], ['比较推荐', '较推荐'], ['非常推荐'],
  ] },
  ratingDifficulty: { label: '内容难度', levels: DIFFICULTY_LEVELS },
  ratingWorkload: { label: '工作量', levels: [
    ['非常少', '非常小'], ['较少', '比较少', '较小', '比较小'], ['适中', '一般'], ['较大', '比较大', '较多', '比较多'], ['非常大', '非常多'],
  ] },
  ratingExam: { label: '考核难度', levels: DIFFICULTY_LEVELS },
  ratingGain: { label: '课程收获', levels: [
    ['非常少'], ['较少', '比较少'], ['一般', '适中'], ['较丰富', '比较丰富', '较多', '比较多'], ['非常丰富', '非常多'],
  ] },
} as const;

type RatingField = keyof typeof RATINGS;
type RatingChoice = number | 'skip';

function ratingChoice(value: string, levels: readonly (readonly string[])[]): RatingChoice | undefined {
  const text = optionKey(value).replace(/^[([【〖「]+|[)\]】〗」]+$/g, '');
  if (text === '不评价' || text === 'skip') return 'skip';
  const explicit = /^([0-5](?:\.[05])?)(?:分)?(?:[、.:-])?(.*)$/.exec(text);
  const label = explicit ? explicit[2] : text;
  const index = levels.findIndex((choices) => choices.includes(label));
  if (explicit) {
    const score = Number(explicit[1]);
    if (score < 0.5 || score > 5) return undefined;
    if (!label) return score;
    if (Number.isInteger(score) && index === score - 1) return score;
    return undefined;
  }
  return index === -1 ? undefined : index + 1;
}

function readRating(row: Row, fieldName: RatingField, flag: Flag): number | null {
  const { label, levels } = RATINGS[fieldName];
  const bases = [headerKey(fieldName), headerKey(label)];
  const selected = new Set<RatingChoice>();
  let invalid = false;
  for (const [header, values] of row.cells) {
    const base = bases.find((name) => header.startsWith(name));
    if (base === undefined) continue;
    if (header === base) {
      for (const text of values.flatMap((value) => value.split(/[┋┆|、,，;；/／\n]+/)).map((value) => value.trim()).filter(Boolean)) {
        const choice = ratingChoice(text, levels);
        if (choice === undefined) invalid = true;
        else selected.add(choice);
      }
      continue;
    }

    const option = header.slice(base.length).replace(/^[-_：:—–]+/, '');
    const choice = ratingChoice(option, levels);
    if (choice === undefined) {
      if (/^[(\[【〖]?[0-9]/.test(option) && values.some((value) => !FALSE_VALUES.has(optionKey(value)))) invalid = true;
      continue;
    }
    for (const value of values) {
      const text = optionKey(value);
      if (FALSE_VALUES.has(text)) continue;
      if (TRUE_VALUES.has(text) || ratingChoice(value, levels) === choice) selected.add(choice);
      else invalid = true;
    }
  }
  if (invalid) flag(`${label}存在无法识别的评分。`);
  if (selected.size > 1) flag(`${label}多选冲突，须只选一个分值或“不评价”。`);
  const [score] = selected;
  return !invalid && selected.size === 1 && typeof score === 'number' ? score : null;
}

function isHttpUrl(value: string): boolean {
  if (!/^https?:\/\/[^/?#]/i.test(value) || /[\s\\<>\u0000-\u001f\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function hasUnsafeScheme(value: string): boolean {
  const dangerous = /(?:^|[\s(（[【<:：,，;；"'`])(?:javascript|data|vbscript|file|blob)\s*:/i;
  return dangerous.test(value) || dangerous.test(value.replace(/[\t\n\r]/g, ''))
    || /(?:^|[\s(（[【<:：,，;；"'`])(?!https?:)[a-z][a-z\d+.-]*:\/\//i.test(value)
    || /^\/\//.test(value);
}

function splitFirstLink(value: string): { url: string | null; note: string | null } {
  const match = /\bhttps?:\/\/[^\s<>"'`，。；、：（）【】〖〗]+/i.exec(value);
  if (!match) return { url: null, note: value || null };
  let url = match[0].replace(/[.,;!?]+$/, '');
  for (const [open, close] of [['(', ')'], ['[', ']']]) {
    const balance = (text: string) => text.split(close).length - text.split(open).length;
    while (url.endsWith(close) && balance(url) > 0) url = url.slice(0, -1);
  }
  const before = value.slice(0, match.index).replace(/(?:稿件(?:外)?链接|网盘链接|链接)\s*[:：]\s*$/, '');
  const after = value.slice(match.index + match[0].length);
  const note = [before, after].map((part) => part.trim().replace(/^[\s,，。;；:：([{（【<]+|[\s,，。;；:：)\]}）】>]+$/g, ''))
    .filter(Boolean).join('\n');
  return { url, note: note || null };
}

function safeCitation(value: string): boolean {
  if (hasUnsafeScheme(value)) return false;
  return !/\bhttps?:/i.test(value) || isHttpUrl(value) || isHttpUrl(splitFirstLink(value).url ?? '');
}

function reviewLinks(row: Row, isExternal: boolean, flag: Flag) {
  const explicit = field(row, 'externalContentUrl');
  const combined = field(row, 'externalLinkText');
  const fields = [explicit, combined].flatMap((value) => value === null ? [] : [splitFirstLink(value)]);
  const externalContentUrl = fields.find(({ url }) => url !== null)?.url ?? null;
  if ([explicit, combined].some((value) => value !== null && hasUnsafeScheme(value))
    || fields.some(({ url }) => url !== null && !isHttpUrl(url)) || (explicit !== null && fields[0].url === null)
    || (isExternal && externalContentUrl === null)) {
    flag('稿件外链缺失或无效，须提供 http(s) 链接。');
  }
  const code = field(row, 'externalAccessCode');
  const notes = [...fields.map(({ note }) => note), code ? `提取码：${code}` : null, field(row, 'externalAccessNote')];
  return { externalContentUrl, externalAccessNote: [...new Set(notes.filter(Boolean))].join('\n') || null };
}

function documentFields(row: Row, flag: Flag) {
  const upload = field(row, 'documentUpload') ?? '';
  const { url, note } = splitFirstLink(upload);
  const documentFileUrl = field(row, 'documentFileUrl') ?? url;
  const documentFileName = field(row, 'documentFileName') ?? note;
  if (hasUnsafeScheme(upload) || (documentFileUrl && (hasUnsafeScheme(documentFileUrl)
    || (/^https?:/i.test(documentFileUrl) && !isHttpUrl(documentFileUrl))))) {
    flag('投稿文件地址无效，须为安全链接或存储 Key。');
  }
  return { documentFileName, documentFileUrl };
}

function signatureFields(row: Row, options: Options, flag: Flag) {
  const raw = field(row, 'signatureMode');
  if (!raw && options.kind === 'REVIEW') flag('缺少公开署名方式。');
  const signatureMode = enumValue(raw, SIGNATURE_MODE_LABELS, {
    实名: 'REAL_NAME', 昵称: 'NICKNAME', 匿名: 'ANONYMOUS',
  }, 'ANONYMOUS', '公开署名方式', flag) ?? 'ANONYMOUS';
  const hasPublicAuthor = signatureMode !== 'ANONYMOUS';
  const displayAuthor = hasPublicAuthor ? field(row, 'displayAuthor') : null;
  if (hasPublicAuthor && !displayAuthor) flag('实名或昵称投稿缺少公开署名。');
  const keepIdentity = !options.stripRewardIdentity;
  const rewardEligible = keepIdentity && hasPublicAuthor;
  return {
    signatureMode,
    rewardEligible,
    displayAuthor,
    internalName: keepIdentity ? field(row, 'internalName') : null,
    internalStudentId: keepIdentity
      ? field(row, 'internalStudentId')?.replace(/\s/g, '') || null
      : null,
    internalContact: keepIdentity ? field(row, 'internalContact') : null,
  };
}

function rightsFields(row: Row, options: Options, flag: Flag): boolean {
  const expanded = [...row.cells].find(([header]) => header.startsWith('内容使用确认('));
  const legacy = field(row, 'questionnaireRights')
    ?? (expanded ? expanded[1].find(confirmed) ?? '未确认' : null);
  const standard = field(row, 'rightsConfirmed');
  const rightsConfirmed = confirmed(standard ?? legacy);
  if (!rightsConfirmed) flag('内容使用授权未确认，需人工核对。', options.status === 'PUBLISHED');
  if (legacy !== null && options.kind === 'REVIEW' && options.status === 'PUBLISHED'
    && (!(confirmed(standard) || confirmed(field(row, 'websiteRightsConfirmed'))) || !watermarkChecked(row))) {
    flag('历史问卷稿发布前须另行确认网站发布授权及隐私水印核查。');
  }
  return rightsConfirmed;
}

function reviewData(row: Row, options: Options, flag: Flag) {
  const term = normalizeTerm(field(row, 'term'));
  if (!term) flag('缺少修读学年及学期。');
  const names = (field(row, 'teacherNamesText') ?? '').split(/[、,，/／┋;；\n]+/)
    .map((name) => name.trim()).filter(Boolean);

  const rawRole = field(row, 'enrollmentRole');
  const otherRole = /^(?:其他|OTHER(?=$|[\s:：\[【〖(（]))(.*)$/is.exec(rawRole ?? '');
  const enrollmentRole = enumValue(otherRole ? 'OTHER' : rawRole, ENROLLMENT_ROLE_LABELS, {}, null, '修读身份', flag);
  const enrollmentRoleOther = field(row, 'enrollmentRoleOther') ?? (otherRole && trailingOther(otherRole[1]));
  const college = field(row, 'authorCollege') ?? '';
  const otherCollege = /^其他(?:学院)?(.*)$/s.exec(college);
  const authorCollege = field(row, 'authorCollegeOther') ?? (otherCollege && trailingOther(otherCollege[1])) ?? college;

  const rawSource = field(row, 'sourceType');
  const sourceType = enumValue(rawSource, SOURCE_TYPE_LABELS, {}, 'ORIGINAL', '稿件来源', flag) ?? 'ORIGINAL';
  if (!rawSource) flag('缺少稿件来源。');
  const sourceUrlOrCitation = field(row, 'sourceUrlOrCitation');
  if (sourceType !== 'ORIGINAL' && !sourceUrlOrCitation) flag('转载稿缺少原文链接或可核对的出处。');
  if (sourceUrlOrCitation && !safeCitation(sourceUrlOrCitation)) flag('原文链接无效，须为 http(s) 链接或可核对的出处。');

  const rawMode = field(row, 'submissionMode');
  const externalLabel = rawMode?.replace(/^((?:仅)?提供稿件(?:外链|链接))[（(].*[)）]$/, '$1');
  const submissionMode = enumValue(externalLabel ?? null, SUBMISSION_MODE_LABELS, {
    提供稿件链接: 'EXTERNAL_LINK', 提供稿件外链: 'EXTERNAL_LINK', 仅提供稿件外链: 'EXTERNAL_LINK',
    上传文件: 'DOCUMENT_FILE', 上传文档: 'DOCUMENT_FILE',
  }, 'INLINE_TEXT', '稿件提交方式', flag) ?? 'INLINE_TEXT';
  if (!rawMode) flag('缺少稿件提交方式。');
  const contentMarkdown = field(row, 'contentMarkdown')?.replace(/\r\n?/g, '\n') ?? null;
  if (submissionMode === 'INLINE_TEXT' && !contentMarkdown) flag('直接填写正文的评价缺少稿件正文。');
  const document = documentFields(row, flag);
  const links = reviewLinks(row, submissionMode === 'EXTERNAL_LINK', flag);
  if (submissionMode === 'DOCUMENT_FILE' && !document.documentFileName && !document.documentFileUrl && !links.externalContentUrl) {
    flag('文件型评价缺少投稿文件或转存链接。');
  }

  return {
    term: term ?? '', teacherNamesText: [...new Set(names)].join('、') || '未知',
    teachingClass: field(row, 'teachingClass'), ...readCampuses(row, flag), enrollmentRole, enrollmentRoleOther,
    finalGrade: field(row, 'finalGrade'), ...signatureFields(row, options, flag), authorCollege, sourceType,
    sourceUrlOrCitation, sourceAttributionNote: field(row, 'sourceAttributionNote'),
    ratingRecommend: readRating(row, 'ratingRecommend', flag), ratingDifficulty: readRating(row, 'ratingDifficulty', flag),
    ratingWorkload: readRating(row, 'ratingWorkload', flag), ratingExam: readRating(row, 'ratingExam', flag),
    ratingGain: readRating(row, 'ratingGain', flag), submissionMode, contentMarkdown, ...document, ...links,
    recommendedResources: field(row, 'recommendedResources'), rightsConfirmed: rightsFields(row, options, flag),
    internalNote: field(row, 'internalNote'), importBatchId: options.batchId,
  };
}

function resourceData(row: Row, options: Options, flag: Flag) {
  const title = field(row, 'title') ?? '';
  if ([...title].length < 2) flag('资料标题至少需要两个字符。');
  const externalUrl = field(row, 'externalUrl') ?? '';
  if (!isHttpUrl(externalUrl)) flag('资料外链无效，须提供完整的 http(s) 链接。');
  const category = enumValue(field(row, 'category'), RESOURCE_CATEGORY_LABELS, {
    '课件/大纲': 'SLIDES_SYLLABUS', 课件: 'SLIDES_SYLLABUS', 学习笔记: 'STUDY_NOTES',
    历年试题: 'PAST_EXAMS', 真题: 'PAST_EXAMS', 实验指南: 'LAB_GUIDE', cc98链接: 'CC98_LINK', 其他: 'OTHER',
  }, 'STUDY_NOTES', '资料分类', flag) ?? 'STUDY_NOTES';
  return {
    title, externalUrl, category, resourceKind: 'EXTERNAL_LINK', ...signatureFields(row, options, flag),
    accessCode: field(row, 'accessCode'), accessNote: field(row, 'accessNote'), term: normalizeTerm(field(row, 'term')),
    rightsConfirmed: rightsFields(row, options, flag), watermarkChecked: watermarkChecked(row),
  };
}

type Course = {
  id: string;
  code: string;
  name: string;
  departmentName: string;
  codes: Array<{ code: string }>;
};

type MatchedCourse = {
  course: Course;
  matchedCode: string | null;
};

function courseIndex(courses: Course[], key: (course: Course) => string): Map<string, Course[]> {
  const index = new Map<string, Course[]>();
  for (const course of courses) {
    const entries = index.get(key(course)) ?? [];
    entries.push(course);
    index.set(key(course), entries);
  }
  return index;
}

function courseMatcher(courses: Course[]) {
  const byCode = new Map<string, Array<{ course: Course; rawCode: string }>>();
  const addCode = (rawCode: string, course: Course) => {
    const k = rawCode.trim().toUpperCase();
    if (!k) return;
    const list = byCode.get(k) ?? [];
    if (!list.some((item) => item.course.id === course.id)) {
      list.push({ course, rawCode: rawCode.trim() });
      byCode.set(k, list);
    }
  };
  for (const course of courses) {
    addCode(course.code, course);
    for (const alias of course.codes) {
      addCode(alias.code, course);
    }
  }
  const byName = courseIndex(courses, ({ name }) => name.trim());
  return (value: string | null, flag: Flag): MatchedCourse | undefined => {
    if (!value) {
      flag('缺少关联课程。');
      return undefined;
    }
    const normalized = value.normalize('NFKC').toUpperCase();
    const directHits = byCode.get(normalized);
    if (directHits && directHits.length === 1) {
      return { course: directHits[0].course, matchedCode: directHits[0].rawCode };
    }
    const tokens = normalized.match(/[A-Z0-9]+(?:[._-][A-Z0-9]+)*/g) ?? [];
    const tokenHits = new Map<string, { course: Course; rawCode: string }>();
    for (const token of tokens) {
      for (const hit of byCode.get(token) ?? []) {
        if (!tokenHits.has(hit.course.id)) {
          tokenHits.set(hit.course.id, hit);
        }
      }
    }
    if (tokenHits.size === 1) {
      const only = [...tokenHits.values()][0];
      return { course: only.course, matchedCode: only.rawCode };
    }
    if (tokenHits.size > 1) {
      flag('课程匹配有歧义，需人工绑定。');
      return undefined;
    }
    const nameCandidates = byName.get(value.trim()) ?? [];
    if (!nameCandidates.length) flag('未找到匹配课程，需人工绑定。');
    if (nameCandidates.length > 1) flag('课程匹配有歧义，需人工绑定。');
    return nameCandidates.length === 1
      ? { course: nameCandidates[0], matchedCode: null }
      : undefined;
  };
}

const SEQUENCE_LIMIT = 2_147_483_000;
type Manuscript = { code: string; prefix: string; number: number };

function explicitManuscript(row: Row, kind: ManuscriptKind, flag: Flag): Manuscript | null {
  const code = field(row, 'manuscriptCode');
  if (!code) return null;
  const pattern = kind === 'REVIEW' ? /^(ZX-[1-9]\d{3}-)(\d{4,})$/ : /^(ZX-FILE-[1-9]\d{3}-)(\d{4,})$/;
  const match = pattern.exec(code);
  const number = Number(match?.[2]);
  if (!match || number < 1 || number >= SEQUENCE_LIMIT) {
    flag('稿号格式或序号无效，须使用对应稿件类型的编号。');
    return null;
  }
  return { code, prefix: match[1], number };
}

type Prepared = {
  rowNumber: number;
  course: Course;
  matchedCode: string | null;
  manuscript: Manuscript | null;
} & (
  | { kind: 'REVIEW'; data: ReturnType<typeof reviewData> }
  | { kind: 'RESOURCE'; data: ReturnType<typeof resourceData> }
);
type FlaggedRow = { rowNumber: number; reasons: string[]; blocking: boolean };
type Entry = {
  rowNumber: number;
  courseCode: string;
  manuscriptCode: string | null;
  revisionCount: number;
  status: ImportStatus;
  rewardEligible: boolean;
  preview?: ReturnType<typeof preview>;
};

function prepareRows(rows: Row[], courses: Course[], options: Options) {
  const matchCourse = courseMatcher(courses);
  const prepared: Prepared[] = [];
  const flaggedForReview: FlaggedRow[] = [];
  for (const row of rows) {
    const issue: FlaggedRow = { rowNumber: row.rowNumber, reasons: [], blocking: false };
    const flag: Flag = (reason, blocking = true) => {
      issue.reasons.push(reason);
      issue.blocking ||= blocking;
    };
    if (row.invalidCells) flag('有单元格包含无效数据类型或空字符。');
    const matched = matchCourse(field(row, 'courseCode'), flag);
    const manuscript = explicitManuscript(row, options.kind, flag);
    const record = options.kind === 'REVIEW'
      ? { kind: options.kind, data: reviewData(row, options, flag) }
      : { kind: options.kind, data: resourceData(row, options, flag) };
    if (issue.reasons.length) flaggedForReview.push(issue);
    if (!issue.blocking && matched) {
      prepared.push({
        rowNumber: row.rowNumber,
        course: matched.course,
        matchedCode: matched.matchedCode,
        manuscript,
        ...record,
      });
    }
  }
  return { prepared, flaggedForReview };
}

function preview(row: Prepared) {
  const { signatureMode, displayAuthor, rightsConfirmed } = row.data;
  const common = { signatureMode, hasDisplayAuthor: displayAuthor !== null, rightsConfirmed };
  if (row.kind === 'RESOURCE') {
    return { ...common, category: row.data.category, watermarkChecked: row.data.watermarkChecked, hasExternalLink: true };
  }
  const { term, campusesJson, enrollmentRole, sourceType, submissionMode, contentMarkdown, externalContentUrl,
    ratingRecommend, ratingDifficulty, ratingWorkload, ratingExam, ratingGain } = row.data;
  const academicTerm = /^\d{4}-\d{4}学年(?:秋冬|春夏|短)$/.test(term) ? term : null;
  return { ...common, term: academicTerm, campusesJson, enrollmentRole, sourceType, submissionMode, hasContent: contentMarkdown !== null,
    hasExternalLink: externalContentUrl !== null, ratingRecommend, ratingDifficulty, ratingWorkload, ratingExam, ratingGain };
}

function byManuscriptCode(tx: Prisma.TransactionClient, kind: ManuscriptKind, manuscriptCode: string) {
  const query = { where: { manuscriptCode }, select: { revisionCount: true } } as const;
  return kind === 'REVIEW' ? tx.review.findUnique(query) : tx.courseResource.findUnique(query);
}

async function reserveExplicitNumbers(tx: Prisma.TransactionClient, kind: ManuscriptKind, rows: Prepared[]) {
  const prefixes = new Map<string, number>();
  for (const { manuscript } of rows) {
    if (manuscript) prefixes.set(manuscript.prefix, Math.max(prefixes.get(manuscript.prefix) ?? 0, manuscript.number));
  }
  for (const prefix of [...prefixes.keys()].sort()) {
    const suppliedMaximum = prefixes.get(prefix) ?? 0;
    // Lock the same prefix as the web allocator before inspecting or writing any supplied code.
    const [sequence] = await tx.$queryRaw<{ number: number }[]>`
      INSERT INTO "ManuscriptSequence" (prefix, number) VALUES (${prefix}, ${suppliedMaximum})
      ON CONFLICT (prefix) DO UPDATE SET number = CASE
        WHEN excluded.number > "ManuscriptSequence".number THEN excluded.number ELSE "ManuscriptSequence".number END
      RETURNING number
    `;
    const query = { where: { manuscriptCode: { startsWith: prefix } }, select: { manuscriptCode: true } } as const;
    const existing = kind === 'REVIEW' ? await tx.review.findMany(query) : await tx.courseResource.findMany(query);
    const highest = existing.reduce((max, item) => {
      const suffix = item.manuscriptCode?.slice(prefix.length) ?? '';
      return /^\d+$/.test(suffix) && Number(suffix) < SEQUENCE_LIMIT ? Math.max(max, Number(suffix)) : max;
    }, sequence.number);
    if (highest > sequence.number) await tx.manuscriptSequence.update({ where: { prefix }, data: { number: highest } });
  }
}

async function linkTeachers(tx: Prisma.TransactionClient, course: Course, data: ReturnType<typeof reviewData>) {
  const names = data.teacherNamesText.split('、').filter((name) => name !== '未知');
  if (!names.length) return;
  const teachers = await tx.teacher.findMany({
    where: { name: { in: names } },
    select: { id: true, name: true, departmentName: true, courses: { where: { courseId: course.id }, select: { id: true } } },
  });
  for (const name of names) {
    const matches = teachers.filter((teacher) => teacher.name === name);
    if (matches.some((teacher) => teacher.courses.length)) continue;
    const sameDepartment = matches.filter((teacher) => teacher.departmentName === course.departmentName);
    const candidates = sameDepartment.length ? sameDepartment : matches;
    let teacherId: string;
    if (candidates.length === 1) {
      teacherId = candidates[0].id;
    } else if (candidates.length === 0) {
      const dept = course.departmentName || null;
      const existing = await tx.teacher.findFirst({
        where: { name, departmentName: dept },
        select: { id: true },
      });
      const created = existing ?? await tx.teacher.create({
        data: { name, departmentName: dept },
        select: { id: true },
      });
      teacherId = created.id;
      teachers.push({ id: teacherId, name, departmentName: dept, courses: [{ id: 'linked' }] });
    } else {
      continue;
    }
    const link = { courseId: course.id, teacherId };
    await tx.courseTeacher.upsert({
      where: { courseId_teacherId: link }, create: { ...link, recentTerm: data.term }, update: {},
    });
  }
}

async function saveRow(tx: Prisma.TransactionClient, row: Prepared, manuscriptCode: string,
  options: Options, publishedAt: Date | null, update: boolean) {
  const where = { manuscriptCode };
  const common = {
    courseId: row.course.id,
    courseCodeSnapshot: row.matchedCode,
    status: options.status,
    publishedAt,
  };
  const select = { revisionCount: true } as const;
  const revisionCount = { increment: 1 };
  if (row.kind === 'REVIEW') {
    const data = { ...row.data, ...common };
    const saved = update
      ? await tx.review.update({ where, data: { ...data, revisionCount }, select })
      : await tx.review.create({ data: { ...data, manuscriptCode }, select });
    await linkTeachers(tx, row.course, row.data);
    return saved;
  }
  const data = { ...row.data, ...common };
  return update
    ? tx.courseResource.update({ where, data: { ...data, revisionCount }, select })
    : tx.courseResource.create({ data: { ...data, manuscriptCode }, select });
}

async function runBatch(tx: Prisma.TransactionClient, rows: Row[], options: Options) {
  const courses = await tx.course.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      departmentName: true,
      codes: { select: { code: true } },
    },
  });
  const { prepared, flaggedForReview } = prepareRows(rows, courses, options);
  const imported: Entry[] = [];
  const updated: Entry[] = [];
  const skipped: Entry[] = [];
  const missingStudentIdForReward: Array<{ rowNumber: number; manuscriptCode: string | null; reason: string }> = [];
  const missingExplicitCodeRows = prepared.filter((row) => !row.manuscript).length;
  const revisions = new Map<string, number>();
  const publishedAt = options.status === 'PUBLISHED' ? new Date() : null;
  if (!options.dryRun) await reserveExplicitNumbers(tx, options.kind, prepared);
  for (const row of prepared) {
    let manuscriptCode = row.manuscript?.code ?? null;
    const priorRevision = manuscriptCode === null ? undefined
      : revisions.get(manuscriptCode) ?? (await byManuscriptCode(tx, options.kind, manuscriptCode))?.revisionCount;
    const existsInDb = priorRevision !== undefined;
    // 默认幂等模式：已有稿号的重跑直接跳过（零新增、零状态回退、不把已发布稿打回 STAGED）；
    // 仅显式传入 --allow-overwrite 时才执行原号覆盖返修。
    if (existsInDb && !options.allowOverwrite) {
      const entry: Entry = {
        rowNumber: row.rowNumber,
        courseCode: row.course.code,
        manuscriptCode,
        revisionCount: priorRevision,
        status: options.status,
        rewardEligible: row.data.rewardEligible,
      };
      if (options.dryRun) entry.preview = preview(row);
      skipped.push(entry);
      continue;
    }
    const isUpdate = existsInDb;
    let revisionCount = isUpdate ? priorRevision + 1 : 0;
    if (!options.dryRun) {
      manuscriptCode ??= await allocateManuscriptCode(tx, options.kind, options.year);
      ({ revisionCount } = await saveRow(tx, row, manuscriptCode, options, publishedAt, isUpdate));
    }
    if (manuscriptCode !== null) revisions.set(manuscriptCode, revisionCount);
    const entry: Entry = { rowNumber: row.rowNumber, courseCode: row.course.code, manuscriptCode, revisionCount,
      status: options.status, rewardEligible: row.data.rewardEligible };
    if (options.dryRun) entry.preview = preview(row);
    (isUpdate ? updated : imported).push(entry);
    if (row.data.rewardEligible && !row.data.internalStudentId) {
      missingStudentIdForReward.push({ rowNumber: row.rowNumber, manuscriptCode, reason: '缺失学号，需联络组核对' });
    }
  }
  const counts = {
    totalRows: rows.length, imported: imported.length, updated: updated.length, skipped: skipped.length,
    missingExplicitCodeRows,
    flaggedForReview: flaggedForReview.length, blocked: flaggedForReview.filter(({ blocking }) => blocking).length,
    missingStudentIdForReward: missingStudentIdForReward.length,
  };
  if (!options.dryRun && (imported.length > 0 || updated.length > 0)) {
    await tx.auditLog.create({ data: {
      action: 'BATCH_IMPORTED', targetType: options.kind, targetId: options.batchId, summary: JSON.stringify(counts),
    } });
  }
  const summary = {
    batchId: options.batchId,
    kind: options.kind,
    status: options.status,
    dryRun: options.dryRun,
    allowOverwrite: options.allowOverwrite,
    ...counts,
  };
  return { summary, imported, updated, skipped, flaggedForReview, missingStudentIdForReward };
}

async function executeBatch(rows: Row[], options: Options): Promise<Awaited<ReturnType<typeof runBatch>>> {
  const client = new PrismaClient();
  try {
    const url = process.env.DATABASE_URL ?? '';
    const schema = /^postgres(?:ql)?:\/\//i.test(url)
      ? new URL(url).searchParams.get('schema') ?? 'public' : undefined;
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await client.$transaction(async (tx) => {
          if (schema !== undefined) await tx.$queryRaw`SELECT set_config('search_path', quote_ident(${schema}), true)`;
          return runBatch(tx, rows, options);
        }, { maxWait: 15_000, timeout: 120_000 });
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError)
          || !['P2002', 'P2034', 'P1008', 'P2028'].includes(error.code) || attempt >= 3) throw error;
        await setTimeout(25 * 2 ** attempt + Math.random() * 25);
      }
    }
  } catch (error) {
    const code = isRecord(error) ? error.code ?? error.errorCode : undefined;
    const detail = typeof code === 'string' && /^P\d{4}$/.test(code) ? `（${code}）` : '';
    throw new ImportError(`数据库处理失败${detail}。请检查 DATABASE_URL、Prisma Client 的 provider 和目标 schema。`);
  } finally {
    await client.$disconnect();
  }
}

async function main(): Promise<void> {
  const options = readOptions();
  if (options === null) {
    console.log(USAGE);
    return;
  }
  const report = await executeBatch(readRows(options), options);
  const json = JSON.stringify(report, null, 2);
  console.log(options.dryRun || options.report === undefined ? json : JSON.stringify(report.summary));
  if (options.report !== undefined) {
    try {
      writeFileSync(options.report, `${json}\n`, 'utf8');
    } catch {
      if (!options.dryRun) console.log(json);
      throw new ImportError('报告文件写入失败，报告已输出至控制台。');
    }
  }
}

main().catch((error: unknown) => {
  const message = error instanceof ImportError ? error.message : '导入失败。请检查命令参数、输入文件与数据库配置。';
  console.error(message);
  process.exitCode = 1;
});
