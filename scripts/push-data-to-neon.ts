import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

/**
 * Cross-platform chunked importer from `data/exports/site/*.json` into PostgreSQL (Neon).
 * Mirrors `data/import_to_neon.ps1` so both GitHub Actions (Linux) and local Windows/macOS
 * can safely sync GitHub-side `data/` edits back into Neon without hitting WAN transaction timeouts.
 */

type Options = {
  status: 'PUBLISHED' | 'STAGED';
  chunkSize: number;
  skipCourses: boolean;
  skipResources: boolean;
  allowOverwrite: boolean;
  dryRun: boolean;
};

const REPO_DIR = resolve(__dirname, '..');
const EXPORT_DIR = join(REPO_DIR, 'data', 'exports', 'site');

const USAGE = [
  '用法: npx tsx scripts/push-data-to-neon.ts [选项]',
  '  --status <PUBLISHED|STAGED>  导入目标状态（默认 PUBLISHED）',
  '  --chunk-size <int>           每批导入条数（默认 40）',
  '  --skip-courses               跳过 extra-courses.json 课程字典同步',
  '  --skip-resources             跳过 resources.json 资料外链导入',
  '  --allow-overwrite            允许按 manuscriptCode 覆盖已有记录',
  '  --dry-run                    预演模式（不写库）',
  '  -h, --help                   显示帮助',
].join('\n');

function readOptions(): Options | null {
  const { values } = parseArgs({
    allowPositionals: false,
    options: {
      status: { type: 'string', default: 'PUBLISHED' },
      'chunk-size': { type: 'string', default: '40' },
      'skip-courses': { type: 'boolean', default: false },
      'skip-resources': { type: 'boolean', default: false },
      'allow-overwrite': { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(USAGE);
    return null;
  }
  const status = values.status;
  if (status !== 'PUBLISHED' && status !== 'STAGED') {
    throw new Error('--status 必须为 PUBLISHED 或 STAGED。');
  }
  const chunkSize = Number(values['chunk-size']);
  if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 200) {
    throw new Error('--chunk-size 必须为 1–200 的整数。');
  }
  return {
    status,
    chunkSize,
    skipCourses: values['skip-courses'],
    skipResources: values['skip-resources'],
    allowOverwrite: values['allow-overwrite'],
    dryRun: values['dry-run'],
  };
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

function loadDatabaseUrl(): string {
  const candidates = [
    process.env.DATABASE_URL?.trim() ?? '',
    readDatabaseUrlFromFile(join(REPO_DIR, '.env.production')),
    readDatabaseUrlFromFile(join(REPO_DIR, '.env')),
  ];
  const url = candidates.find((candidate) => /^postgres(?:ql)?:\/\//i.test(candidate)) ?? '';
  if (!url) {
    throw new Error('未检测到有效的 postgresql:// DATABASE_URL。请通过环境变量或 .env.production 提供。');
  }
  return url;
}

function runTsx(scriptArgs: string[], env: NodeJS.ProcessEnv): void {
  const tsxCli = join(REPO_DIR, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  if (existsSync(tsxCli)) {
    execFileSync(process.execPath, [tsxCli, ...scriptArgs], {
      cwd: REPO_DIR,
      env,
      stdio: 'inherit',
      shell: false,
    });
    return;
  }
  const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  execFileSync(cmd, ['tsx', ...scriptArgs], {
    cwd: REPO_DIR,
    env,
    stdio: 'inherit',
    shell: false,
  });
}

function runChunkedImport(
  jsonPath: string,
  kind: 'review' | 'resource',
  options: Options,
  env: NodeJS.ProcessEnv,
): void {
  if (!existsSync(jsonPath)) {
    throw new Error(`找不到导出文件：${jsonPath}。请先运行 python data/export_site.py`);
  }
  const rows = JSON.parse(readFileSync(jsonPath, 'utf8')) as unknown[];
  if (!Array.isArray(rows) || rows.length === 0) {
    console.log(`[${kind}] 无待导入记录，跳过。`);
    return;
  }

  const total = rows.length;
  const chunks = Math.ceil(total / options.chunkSize);
  const tmpDir = join(EXPORT_DIR, `_tmp_chunks_${kind}`);
  mkdirSync(tmpDir, { recursive: true });

  const agg = { imported: 0, updated: 0, skipped: 0, blocked: 0, flagged: 0 };
  try {
    for (let c = 0; c < chunks; c += 1) {
      const start = c * options.chunkSize;
      const slice = rows.slice(start, start + options.chunkSize);
      const chunkFile = join(tmpDir, `chunk_${String(c + 1).padStart(2, '0')}.json`);
      const reportFile = join(tmpDir, `report_${String(c + 1).padStart(2, '0')}.json`);
      writeFileSync(chunkFile, JSON.stringify(slice), 'utf8');

      console.log(`[${kind} 批次 ${c + 1}/${chunks}] 第 ${start + 1}–${start + slice.length} 条（共 ${slice.length} 条）`);
      const args = [
        'scripts/import-submissions.ts',
        chunkFile,
        '--kind', kind,
        '--status', options.status,
        '--report', reportFile,
      ];
      if (options.dryRun) args.push('--dry-run');
      if (options.allowOverwrite) args.push('--allow-overwrite');

      runTsx(args, env);

      if (existsSync(reportFile)) {
        const rep = JSON.parse(readFileSync(reportFile, 'utf8')) as {
          summary?: {
            imported?: number;
            updated?: number;
            skipped?: number;
            blocked?: number;
            flaggedForReview?: number;
          };
        };
        const s = rep.summary;
        if (s) {
          agg.imported += Number(s.imported ?? 0);
          agg.updated += Number(s.updated ?? 0);
          agg.skipped += Number(s.skipped ?? 0);
          agg.blocked += Number(s.blocked ?? 0);
          agg.flagged += Number(s.flaggedForReview ?? 0);
        }
      }
    }
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(
    `>>> ${kind} 汇总: total=${total}, imported=${agg.imported}, updated=${agg.updated}, skipped=${agg.skipped}, blocked=${agg.blocked}, flagged=${agg.flagged}`,
  );
}

function main() {
  const options = readOptions();
  if (!options) return;

  const databaseUrl = loadDatabaseUrl();
  const masked = databaseUrl.replace(/:\/\/[^@]+@/, '://***@');
  console.log(`>>> 目标数据库: ${masked}`);
  console.log(
    `>>> 状态=${options.status} | 分块=${options.chunkSize} | AllowOverwrite=${options.allowOverwrite} | DryRun=${options.dryRun}`,
  );

  const env: NodeJS.ProcessEnv = { ...process.env, DATABASE_URL: databaseUrl };

  if (!options.skipCourses) {
    console.log('\n[1/3] 同步标准课程与新旧课号映射（幂等）...');
    const extraArgs = ['scripts/import-extra-courses.ts', join(EXPORT_DIR, 'extra-courses.json')];
    if (options.dryRun) extraArgs.push('--dry-run');
    runTsx(extraArgs, env);
  } else {
    console.log('\n[1/3] 已跳过课程字典同步 (--skip-courses)');
  }

  console.log('\n[2/3] 分批导入课程评价...');
  runChunkedImport(join(EXPORT_DIR, 'reviews.json'), 'review', options, env);

  if (!options.skipResources) {
    console.log('\n[3/3] 分批导入课程学习资料外链...');
    runChunkedImport(join(EXPORT_DIR, 'resources.json'), 'resource', options, env);
  } else {
    console.log('\n[3/3] 已跳过资料外链导入 (--skip-resources)');
  }
}

main();
