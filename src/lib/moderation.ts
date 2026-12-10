/**
 * 审核与合规开关：
 * - MODERATION_MODE 默认 auto（分层先发后审：常规纯文字原创评价直发上线，命中敏感词/含外链/转载/高频投稿自动转 PENDING；
 *   所有外链资料统一进入 PENDING 人工核验落点与版权；可随时设 MODERATION_MODE=manual 一键切回全量先审后发）；
 * - ENABLE_REWARD_IDENTITY_COLLECTION 默认 false（fail-closed：仅显式设置为 true 时才开启
 *   网页端姓名/学号/联系方式选填收集，防止环境变量缺失或拼写错误误收个人身份信息）；
 * - 匿名举报仅做记录、标红与排队，不自动下架或暂隐已发布内容。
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

export function isRewardIdentityCollectionEnabled(): boolean {
  return process.env.ENABLE_REWARD_IDENTITY_COLLECTION?.trim().toLowerCase() === 'true';
}

export function isTrustedResourceHost(hostname: string): boolean {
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
  externalAccessNote?: string | null;
  displayAuthor?: string | null;
  teacherNamesText?: string | null;
  sourceUrlOrCitation?: string | null;
  sourceAttributionNote?: string | null;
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

  const combinedText = [
    input.contentMarkdown ?? '',
    input.recommendedResources ?? '',
    input.externalAccessNote ?? '',
    input.displayAuthor ?? '',
    input.teacherNamesText ?? '',
    input.sourceUrlOrCitation ?? '',
    input.sourceAttributionNote ?? '',
  ].join('\n');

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
  displayAuthor?: string | null;
  softRateExceeded?: boolean;
}): ModerationDecision {
  // 所有外链资料统一进入人工复核队列，核验最终落点、提取码与版权授权（白名单仅作审核参考，不再绕过审核直发）
  const reasons: string[] = [];

  if (getModerationMode() === 'manual') {
    reasons.push('当前处于全量人工先审后发模式');
  }

  if (input.softRateExceeded) {
    reasons.push('短时间分享频次较高，转入人工复核');
  }

  const combinedText = [
    input.title ?? '',
    input.accessNote ?? '',
    input.displayAuthor ?? '',
  ].join('\n');
  for (const rule of SPAM_OR_CONTACT_PATTERNS) {
    if (rule.regex.test(combinedText)) {
      reasons.push(`触发风控复核（${rule.label}）`);
      break;
    }
  }

  try {
    const parsed = new URL(input.externalUrl.trim());
    reasons.push(
      isTrustedResourceHost(parsed.hostname)
        ? '常用站外链资料，需人工核验最终落点与授权'
        : '网盘/外链资料需人工核验可用性、提取码与授权',
    );
  } catch {
    reasons.push('外链格式异常');
  }

  return { status: 'PENDING', reasons };
}
