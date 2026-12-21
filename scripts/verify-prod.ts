import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { parseArgs, parseEnv } from 'node:util';

type Status = 'pass' | 'warn' | 'fail';

type Counts = {
  courses: number;
  curriculumPlans: number;
  reviews: number;
  resources: number;
};

type CheckResult = {
  id: string;
  status: Status;
  message: string;
  details?: { httpStatus: number; counts?: Counts };
};

type ResponseCheck = (body: string) => {
  status: Status;
  message: string;
  counts?: Counts;
};

type Options = {
  url?: URL;
  checkEnv: boolean;
  envFile?: string;
  timeoutMs: number;
  expectRealData: boolean;
};

// The separator keeps Node from preloading the script's --env-file option.
const USAGE = '用法：node --import tsx -- scripts/verify-prod.ts [--url <BASE_URL>] [--check-env] '
  + '[--env-file <path>] [--timeout-ms <int>] [--expect-real-data] [--json]';

function parseBaseUrl(value: string): URL | undefined {
  const address = value.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(address) || /[?#]/.test(address)) return;

  try {
    const url = new URL(address);
    if (!url.username && !url.password && url.pathname === '/') return url;
  } catch {
    // URL 解析错误可能包含输入值，只返回固定的 CLI 诊断。
  }
}

function parseOptions(args: string[]): Options | string {
  try {
    const { values } = parseArgs({
      args,
      options: {
        url: { type: 'string' },
        'check-env': { type: 'boolean' },
        'env-file': { type: 'string' },
        'timeout-ms': { type: 'string', default: '15000' },
        'expect-real-data': { type: 'boolean' },
        json: { type: 'boolean' },
      },
    });

    const url = values.url === undefined ? undefined : parseBaseUrl(values.url);
    if (values.url !== undefined && !url) {
      return '--url 须为不含凭据、路径、查询参数或片段的 http(s):// 站点根地址。';
    }

    const timeout = values['timeout-ms'];
    const timeoutMs = Number(timeout);
    if (!/^\d+$/.test(timeout) || timeoutMs < 1 || timeoutMs > 2_147_483_647) {
      return '--timeout-ms 须为 1 到 2147483647 之间的整数。';
    }

    const envFile = values['env-file'];
    if (envFile === '') return '--env-file 须指定文件路径。';
    const checkEnv = values['check-env'] === true || envFile !== undefined;
    if (!url && !checkEnv) return '请指定 --url、--check-env 或 --env-file。';

    return { url, checkEnv, envFile, timeoutMs, expectRealData: values['expect-real-data'] === true };
  } catch {
    return 'CLI 参数无效。';
  }
}

function isLocalhost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return host === 'localhost' || host.endsWith('.localhost') || host === '[::1]'
    || (isIP(host) === 4 && host.startsWith('127.'));
}

function checkDatabaseUrl(value: string): CheckResult {
  const id = 'env.DATABASE_URL';
  if (!value) return { id, status: 'fail', message: '缺少 DATABASE_URL。' };

  const url = /^postgres(?:ql)?:\/\//i.test(value) && URL.canParse(value) ? new URL(value) : undefined;
  if (!url?.hostname) {
    return { id, status: 'fail', message: 'DATABASE_URL 须为有效的 PostgreSQL 连接地址。' };
  }

  const sslModes = url.searchParams.getAll('sslmode');
  const requiresTls = sslModes.length > 0
    ? sslModes.every((mode) => ['require', 'verify-ca', 'verify-full'].includes(mode))
    : ['true', '1'].includes(url.searchParams.get('ssl') ?? '');
  if (!isLocalhost(url.hostname) && !requiresTls) {
    return { id, status: 'warn', message: 'Neon 生产库建议显式要求 TLS，例如设置 sslmode=require。' };
  }
  return { id, status: 'pass', message: 'DATABASE_URL 格式和 TLS 配置检查通过。' };
}

function checkEnvironment(envFile?: string): CheckResult[] {
  let env: Record<string, string | undefined> = process.env;
  if (envFile !== undefined) {
    try {
      env = parseEnv(readFileSync(envFile, 'utf8'));
    } catch {
      return [{ id: 'env.file', status: 'fail', message: '无法读取或解析指定的环境变量文件。' }];
    }
  }

  const password = env.ADMIN_PASSWORD?.trim() ?? '';
  const passwordValid = password.length >= 12 && password !== 'change-me-in-production';
  const secret = env.ADMIN_SESSION_SECRET?.trim() ?? '';
  const secretValid = secret.length >= 32
    && !['replace-with-random-32-char-secret', 'dev-local-admin-secret-only', 'dev-local-admin-secret-only-not-for-prod'].includes(secret);
  const mockEnabled = env.DEV_AUTH_MOCK?.trim().toLowerCase() === 'true';
  const moderationMode = env.MODERATION_MODE?.trim().toLowerCase() || 'auto';
  const moderationValid = moderationMode === 'auto' || moderationMode === 'manual';

  return [
    checkDatabaseUrl(env.DATABASE_URL?.trim() ?? ''),
    {
      id: 'env.ADMIN_PASSWORD',
      status: passwordValid ? 'pass' : 'fail',
      message: passwordValid ? '管理员口令配置检查通过。' : '管理员口令须至少 12 位，并更换示例占位符。',
    },
    {
      id: 'env.ADMIN_SESSION_SECRET',
      status: secretValid ? 'pass' : 'fail',
      message: secretValid ? '管理员会话签名密钥配置检查通过。' : '管理员会话签名密钥须至少 32 位，并更换示例或开发默认值。',
    },
    {
      id: 'env.DEV_AUTH_MOCK',
      status: mockEnabled ? 'fail' : 'pass',
      message: mockEnabled ? '生产环境必须关闭 DEV_AUTH_MOCK。' : '开发鉴权模拟已关闭。',
    },
    {
      id: 'env.MODERATION_MODE',
      status: moderationValid ? 'pass' : 'fail',
      message: moderationValid
        ? `审核模式配置有效（当前：${moderationMode}）。`
        : `无效的 MODERATION_MODE=${moderationMode}，仅支持 auto 或 manual。`,
    },
  ];
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
}

function parseJsonObject(body: string): Record<string, unknown> | undefined {
  try {
    return asRecord(JSON.parse(body));
  } catch {
    return undefined;
  }
}

const checkHealth: ResponseCheck = (body) => {
  const health = parseJsonObject(body);
  if (health?.authMock === true) {
    return { status: 'fail', message: '线上健康接口报告开发鉴权模拟已开启。' };
  }
  if (health?.ok !== true || health.service !== 'zju-zhaixing' || health.authMock !== false) {
    return { status: 'fail', message: '健康接口 JSON 须报告服务为 zju-zhaixing、ok 为 true、authMock 为 false。' };
  }
  if (health.moderationMode !== 'auto' && health.moderationMode !== 'manual') {
    return { status: 'fail', message: `健康接口报告异常审核模式 moderationMode=${String(health.moderationMode)}。` };
  }
  return { status: 'pass', message: `服务健康，开发鉴权模拟已关闭，当前审核模式为 ${health.moderationMode}。` };
};

const checkAdminPage: ResponseCheck = (html) => {
  const adminMarkers = /\b(?:DEV_AUTH_MOCK|DEV_ADMIN_MOCK|internalName|internalStudentId|internalContact)\b|后台审核与批量导入管理端|当前操作员[：:]/;
  if (adminMarkers.test(html)) {
    return { status: 'fail', message: '未登录的 /admin 响应包含管理台或内部队列字段。' };
  }
  if (!html.includes('需要管理员登录')) {
    return { status: 'fail', message: '未登录的 /admin 响应缺少管理员登录提示。' };
  }
  return { status: 'pass', message: '未登录的 /admin 显示管理员登录提示，隐私边界检查通过。' };
};

async function checkSite(baseUrl: URL, timeoutMs: number, expectRealData: boolean): Promise<CheckResult[]> {
  async function get(id: string, path: string, expectedStatus = 200, checkBody?: ResponseCheck): Promise<CheckResult> {
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      const response = await fetch(new URL(path, baseUrl), {
        redirect: 'manual',
        credentials: 'omit',
        signal,
      });
      const details = { httpStatus: response.status };
      if (response.status !== expectedStatus || !checkBody) {
        await response.body?.cancel();
        return response.status === expectedStatus
          ? { id, status: 'pass', message: `GET ${path} 可访问。`, details }
          : { id, status: 'fail', message: `GET ${path} 应返回 HTTP ${expectedStatus}。`, details };
      }

      const { status, message, counts } = checkBody(await response.text());
      return { id, status, message, details: { ...details, counts } };
    } catch {
      const reason = signal.aborted ? '请求超时' : '请求或响应读取失败';
      return { id, status: 'fail', message: `GET ${path} ${reason}。` };
    }
  }

  const httpsRequired = baseUrl.protocol === 'http:' && !isLocalhost(baseUrl.hostname);
  const results: CheckResult[] = [{
    id: 'http.https',
    status: httpsRequired ? 'warn' : 'pass',
    message: httpsRequired ? '线上站点应开启 HTTPS。' : '站点协议检查通过。',
  }];

  results.push(await get('http.health', '/api/health', 200, checkHealth));
  results.push(await get('http.health.db', '/api/health?db=1', 401, (body) => (
    parseJsonObject(body)?.ok === false
      ? { status: 'pass', message: '未登录的数据库深度健康检查请求已被拒绝（401）。' }
      : { status: 'fail', message: '/api/health?db=1 未登录时应返回 401 且包含 ok: false。' }
  )));
  if (expectRealData) {
    results.push({
      id: 'http.real-data.note',
      status: 'warn',
      message: '已开启 --expect-real-data：公有检查不读取真实库计数，请登录后核对 /api/health?db=1 或 PG 对账 125 门课 / 197 代码 / 7 方案 / 31 模块 / 599 条修读要求（2026 两班 69/63）。',
    });
  }
  results.push(await get('http.reviews.mine', '/api/reviews?mine=1', 401, (body) => (
    parseJsonObject(body)?.ok === false
      ? { status: 'pass', message: '未登录的个人评价请求被拒绝。' }
      : { status: 'fail', message: '评价接口返回 401 时，JSON 须包含 ok: false。' }
  )));
  results.push(await get('http.admin.export-rewards', '/api/admin/export-rewards', 401, (body) => (
    parseJsonObject(body)?.ok === false
      ? { status: 'pass', message: '未登录的发奖名单导出请求被拒绝。' }
      : { status: 'fail', message: '发奖导出接口返回 401 时，JSON 须包含 ok: false。' }
  )));

  for (const path of ['/', '/courses', '/curriculum', '/submit', '/about']) {
    results.push(await get(`http.page.${path.slice(1) || 'home'}`, path));
  }
  results.push(await get('http.admin', '/admin', 200, checkAdminPage));
  return results;
}

function report(checks: CheckResult[], json: boolean): void {
  const ok = !checks.some((check) => check.status === 'fail');
  process.exitCode = ok ? 0 : 1;
  if (json) {
    console.log(JSON.stringify({ ok, checks }, null, 2));
    return;
  }

  for (const { id, status, message, details } of checks) {
    const httpStatus = details ? ` (HTTP ${details.httpStatus})` : '';
    console.log(`[${status.toUpperCase()}] ${id} ${message}${httpStatus}`);
    if (details?.counts) console.log(`  counts ${JSON.stringify(details.counts)}`);
  }
}

const args = process.argv.slice(2);
const json = args.includes('--json');

async function main(): Promise<void> {
  const options = parseOptions(args);
  if (typeof options === 'string') {
    report([{ id: 'cli', status: 'fail', message: `${options}\n${USAGE}` }], json);
    return;
  }

  const checks = options.checkEnv ? checkEnvironment(options.envFile) : [];
  if (options.url) checks.push(...await checkSite(options.url, options.timeoutMs, options.expectRealData));
  report(checks, json);
}

void main().catch(() => {
  // 外部错误可能包含连接串或响应内容，禁止输出原始异常。
  report([{ id: 'runtime', status: 'fail', message: '自检脚本运行失败。' }], json);
});
