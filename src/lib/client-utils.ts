/**
 * 浏览器端公共工具函数（不依赖 next/headers 等服务端模块，供 Client Components 复用）
 */

/**
 * 严格校验外链协议白名单，仅放行 http:// 与 https://
 */
export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * 兼容历史文档链接校验：仅放行 http(s) 外链或站内单斜杠相对路径（拦截 // 协议相对路径）
 */
export function isSafeDocumentUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

/**
 * 复制文本到剪贴板（兼容非 HTTPS 本地开发环境的 execCommand 回退）
 */
export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }
  return false;
}

/**
 * 按东八区（Asia/Shanghai）格式化 ISO 日期，避免北京时间凌晨日期偏移一天
 */
export function formatDateShanghai(
  value: string | null | undefined,
  separator: '-' | '/' = '-',
): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  if (!year || !month || !day) return '';
  return `${year}${separator}${month}${separator}${day}`;
}

/**
 * 校验课程评价正文是否包含除 8 段引导参考模板外的有效内容
 */
export function hasMeaningfulReviewContent(
  markdown: string | null | undefined,
  templateMarkdown: string,
): boolean {
  if (!markdown) return false;
  const templateLines = new Set(
    templateMarkdown
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  );
  const userLines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !templateLines.has(line));
  return userLines.join('').length > 0;
}

export interface TermQuickPreset {
  year: string;
  semester: string;
  label: string;
}

/**
 * 按东八区当前时间自动推算浙大学年列表与最近 4 个常用学期（跨年自动滚进新学年，无需人工维护）
 */
export function getZjuTermOptions(now: Date = new Date()): {
  academicYears: string[];
  quickPresets: TermQuickPreset[];
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(now);
  const currentYear = Number(parts.find((p) => p.type === 'year')?.value ?? now.getFullYear());
  const currentMonth = Number(parts.find((p) => p.type === 'month')?.value ?? now.getMonth() + 1);

  // 浙大校历：9 月起进入新学年秋冬；2-6 月为上一起始年的春夏；7-8 月为短学期（8 月起也可预选新学年）
  const activeStartYear = currentMonth >= 9 ? currentYear : currentYear - 1;
  const maxStartYear = currentMonth >= 8 ? currentYear : activeStartYear;
  const minStartYear = Math.min(2019, activeStartYear - 7);

  const academicYears: string[] = [];
  for (let y = maxStartYear; y >= minStartYear; y -= 1) {
    academicYears.push(`${y}-${y + 1}学年`);
  }

  const fmt = (y: number, sem: string): TermQuickPreset => ({
    year: `${y}-${y + 1}学年`,
    semester: sem,
    label: `${y}-${y + 1}学年${sem}`,
  });

  let quickPresets: TermQuickPreset[];
  if (currentMonth >= 9 || currentMonth === 1) {
    quickPresets = [
      fmt(activeStartYear, '秋冬'),
      fmt(activeStartYear - 1, '春夏'),
      fmt(activeStartYear - 1, '秋冬'),
      fmt(activeStartYear - 1, '短'),
    ];
  } else if (currentMonth >= 2 && currentMonth <= 6) {
    quickPresets = [
      fmt(activeStartYear, '春夏'),
      fmt(activeStartYear, '秋冬'),
      fmt(activeStartYear - 1, '春夏'),
      fmt(activeStartYear - 1, '短'),
    ];
  } else {
    quickPresets = [
      fmt(activeStartYear, '短'),
      fmt(activeStartYear, '春夏'),
      fmt(activeStartYear, '秋冬'),
      fmt(activeStartYear - 1, '春夏'),
    ];
  }

  return { academicYears, quickPresets };
}
