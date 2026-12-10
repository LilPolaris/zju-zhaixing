/**
 * 第二轮分层审核防线：
 * - MODERATION_MODE=auto（默认）：常规纯文字评价直发上线，仅命中风控规则/含外链/高频投稿时自动转入 PENDING 人工复核；
 *   学习资料外链对可信域名白名单直发，其余网盘/外链进入 PENDING；
 * - MODERATION_MODE=manual：一键切回全量人工先审后发。
 */

export type ModerationMode = 'auto' | 'manual';

export interface ModerationDecision {
  status: 'PUBLISHED' | 'PENDING';
  reasons: string[];
}

const TRUSTED_RESOURCE_DOMAINS = [
  'cc98.org',
  'github.com',
  'gist.github.com',
  'yuque.com',
  'zju.edu.cn',
  'zhihu.com',
];

const URL_LIKE_PATTERN =
  /(?:https?:\/\/|www\.|pan\.baidu\.com|pan\.quark\.cn|aliyundrive\.com|alipan\.com|lanzou[a-z]?\.com|123pan\.com)/i;

const SPAM_OR_CONTACT_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  {
    label: '疑似手机号或联系方式',
    regex: /(?<!\d)1[3-9]\d{9}(?!\d)/,
  },
  {
    label: '疑似引流或广告词',
    regex:
      /(?:加微[信信号]?|加[Vv][：:\s]?[a-zA-Z0-9_-]{4,}|vx[：:\s]?[a-zA-Z0-9_-]{4,}|微信[号：:\s]+[a-zA-Z0-9_-]{5,}|QQ群[：:\s]*\d{5,}|代写|代考|代课|刷课|枪手|保过|办证|兼职日结|博彩|赌博|色情)/i,
  },
  {
    label: '疑似人身攻击或不当用语',
    regex: /(?:傻逼|煞笔|操你|草泥马|妈的|他妈|滚蛋|去死|废物老师|人渣|垃圾人)/i,
  },
];

export function getModerationMode(): ModerationMode {
  const raw = process.env.MODERATION_MODE?.trim().toLowerCase();
  return raw === 'manual' ? 'manual' : 'auto';
}

export function getReportHideThreshold(): number {
  const raw = Number(process.env.REPORT_HIDE_THRESHOLD);
  if (Number.isInteger(raw) && raw >= 1 && raw <= 20) {
    return raw;
  }
  return 3;
}

function isTrustedResourceHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase().replace(/\.$/, '');
  return TRUSTED_RESOURCE_DOMAINS.some(
    (domain) => normalized === domain || normalized.endsWith(`.${domain}`),
  );
}

export function evaluateReviewModeration(input: {
  submissionMode: string;
  contentMarkdown?: string | null;
  recommendedResources?: string | null;
  externalContentUrl?: string | null;
  sourceType?: string | null;
  softRateExceeded?: boolean;
}): ModerationDecision {
  if (getModerationMode() === 'manual') {
    return { status: 'PENDING', reasons: ['当前处于全量人工先审后发模式'] };
  }

  const reasons: string[] = [];

  if (input.submissionMode !== 'INLINE_TEXT') {
    reasons.push('外链型评价需人工核验链接可用性');
  }

  if (input.sourceType && input.sourceType !== 'ORIGINAL') {
    reasons.push('转载稿件需人工核验出处与授权');
  }

  if (input.softRateExceeded) {
    reasons.push('短时间投稿频次较高，转入人工复核');
  }

  const combinedText = [input.contentMarkdown ?? '', input.recommendedResources ?? ''].join('\n');

  if (URL_LIKE_PATTERN.test(combinedText) || Boolean(input.externalContentUrl?.trim())) {
    reasons.push('正文中包含外部链接，需人工核验');
  }

  for (const rule of SPAM_OR_CONTACT_PATTERNS) {
    if (rule.regex.test(combinedText)) {
      reasons.push(`触发风控复核（${rule.label}）`);
      break;
    }
  }

  if (reasons.length > 0) {
    return { status: 'PENDING', reasons };
  }

  return { status: 'PUBLISHED', reasons: [] };
}

export function evaluateResourceModeration(input: {
  externalUrl: string;
  title?: string | null;
  accessNote?: string | null;
  softRateExceeded?: boolean;
}): ModerationDecision {
  if (getModerationMode() === 'manual') {
    return { status: 'PENDING', reasons: ['当前处于全量人工先审后发模式'] };
  }

  const reasons: string[] = [];

  if (input.softRateExceeded) {
    reasons.push('短时间分享频次较高，转入人工复核');
  }

  const combinedText = [input.title ?? '', input.accessNote ?? ''].join('\n');
  for (const rule of SPAM_OR_CONTACT_PATTERNS) {
    if (rule.regex.test(combinedText)) {
      reasons.push(`触发风控复核（${rule.label}）`);
      break;
    }
  }

  try {
    const parsed = new URL(input.externalUrl.trim());
    if (!isTrustedResourceHost(parsed.hostname)) {
      reasons.push('非白名单站点外链需人工核验可用性与无隐私');
    }
  } catch {
    reasons.push('外链格式异常');
  }

  if (reasons.length > 0) {
    return { status: 'PENDING', reasons };
  }

  return { status: 'PUBLISHED', reasons: [] };
}
