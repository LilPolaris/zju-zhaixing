<#
.SYNOPSIS
  一键将 data/exports/site/ 正式分批幂等导入线上 Neon PostgreSQL（直接 PUBLISHED 上线）并核验行数。
  默认按每批 40 条自动分块调用 scripts/import-submissions.ts，避免跨区 WAN 长事务触发 Prisma 120s P2028 超时。
#>

param(
  [ValidateSet("PUBLISHED", "STAGED")]
  [string]$Status = "PUBLISHED",
  [int]$ChunkSize = 40,
  [switch]$SkipCourses,
  [switch]$SkipResources,
  [switch]$AllowOverwrite,
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$DataDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SiteDir = Split-Path -Parent $DataDir
$ExportDir = Join-Path $DataDir "exports\site"

if (-not $env:DATABASE_URL) {
  $ProdEnv = Join-Path $SiteDir ".env.production"
  if (Test-Path $ProdEnv) {
    foreach ($line in Get-Content $ProdEnv -Encoding UTF8) {
      $trimmed = $line.Trim()
      if ($trimmed -match '^DATABASE_URL\s*=\s*(.+)$') {
        $env:DATABASE_URL = $Matches[1].Trim().Trim('"').Trim("'")
        break
      }
    }
  }
}

if (-not $env:DATABASE_URL -or $env:DATABASE_URL -notmatch '^postgres(ql)?://') {
  Write-Error "未检测到有效的 postgresql:// DATABASE_URL。"
  exit 1
}

$MaskedUrl = $env:DATABASE_URL -replace '://[^@]+@', '://***@'
Write-Host ">>> 目标数据库: $MaskedUrl" -ForegroundColor Cyan
Write-Host ">>> 导入状态: $Status | 每批: $ChunkSize 条 | DryRun=$DryRun" -ForegroundColor Cyan

function Invoke-ChunkedImport {
  param(
    [string]$JsonPath,
    [string]$Kind,
    [int]$Size,
    [string]$TargetStatus,
    [bool]$IsDryRun
  )
  $raw = Get-Content $JsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $total = $raw.Count
  $chunks = [Math]::Ceiling($total / $Size)
  $tmpDir = Join-Path $ExportDir "_tmp_chunks_$Kind"
  New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

  $aggImported = 0; $aggUpdated = 0; $aggSkipped = 0; $aggBlocked = 0; $aggFlagged = 0
  try {
    for ($c = 0; $c -lt $chunks; $c++) {
      $start = $c * $Size
      $end = [Math]::Min($start + $Size - 1, $total - 1)
      $slice = @($raw[$start..$end])
      $chunkFile = Join-Path $tmpDir ("chunk_{0:D2}.json" -f ($c + 1))
      $reportFile = Join-Path $tmpDir ("report_{0:D2}.json" -f ($c + 1))
      [System.IO.File]::WriteAllText($chunkFile, (ConvertTo-Json -InputObject $slice -Depth 10), (New-Object System.Text.UTF8Encoding($false)))

      $argsList = @(
        "tsx", "scripts/import-submissions.ts",
        $chunkFile,
        "--kind", $Kind,
        "--status", $TargetStatus,
        "--report", $reportFile
      )
      if ($IsDryRun) { $argsList += "--dry-run" }
      if ($AllowOverwrite) { $argsList += "--allow-overwrite" }

      Write-Host ("  [{0} 批次 {1}/{2}] 第 {3}–{4} 条 ({5} 条)..." -f $Kind, ($c + 1), $chunks, ($start + 1), ($end + 1), $slice.Count)
      $out = & npx @argsList 2>&1
      if ($LASTEXITCODE -ne 0) {
        Write-Host $out -ForegroundColor Red
        throw "$Kind 批次 $($c + 1) 导入失败 (exit=$LASTEXITCODE)"
      }
      if (Test-Path $reportFile) {
        $rep = Get-Content $reportFile -Raw -Encoding UTF8 | ConvertFrom-Json
        $s = $rep.summary
        $aggImported += [int]$s.imported
        $aggUpdated += [int]$s.updated
        $aggSkipped += [int]$s.skipped
        $aggBlocked += [int]$s.blocked
        $aggFlagged += [int]$s.flaggedForReview
        Write-Host ("    -> imported={0}, skipped={1}, blocked={2}, flagged={3}" -f $s.imported, $s.skipped, $s.blocked, $s.flaggedForReview) -ForegroundColor DarkGray
      }
    }
  } finally {
    Remove-Item -Recurse -Force $tmpDir -ErrorAction SilentlyContinue
  }
  Write-Host ("  >>> {0} 汇总: total={1}, imported={2}, updated={3}, skipped={4}, blocked={5}, flagged={6}" -f $Kind, $total, $aggImported, $aggUpdated, $aggSkipped, $aggBlocked, $aggFlagged) -ForegroundColor Green
}

Push-Location $SiteDir
try {
  Write-Host "`n[1/4] 生成 PostgreSQL Prisma Client..." -ForegroundColor Yellow
  npx prisma generate | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "prisma generate 失败" }

  if (-not $SkipCourses) {
    Write-Host "`n[2/4] 同步全部 210 门标准课程与新旧课号映射（幂等）..." -ForegroundColor Yellow
    $extraArgs = @("tsx", "scripts/import-extra-courses.ts", (Join-Path $ExportDir "extra-courses.json"))
    if ($DryRun) { $extraArgs += "--dry-run" }
    & npx @extraArgs
    if ($LASTEXITCODE -ne 0) { throw "import-extra-courses.ts 失败" }
  } else {
    Write-Host "`n[2/4] 跳过课程同步 (-SkipCourses)" -ForegroundColor DarkGray
  }

  Write-Host "`n[3/4] 分批导入 201 篇课程评价 (--status $Status)..." -ForegroundColor Yellow
  Invoke-ChunkedImport -JsonPath (Join-Path $ExportDir "reviews.json") -Kind "review" -Size $ChunkSize -TargetStatus $Status -IsDryRun ([bool]$DryRun)

  if (-not $SkipResources) {
    Write-Host "`n[4/4] 分批导入 462 条课程外链资料 (--status $Status)..." -ForegroundColor Yellow
    Invoke-ChunkedImport -JsonPath (Join-Path $ExportDir "resources.json") -Kind "resource" -Size $ChunkSize -TargetStatus $Status -IsDryRun ([bool]$DryRun)
  } else {
    Write-Host "`n[4/4] 跳过资料同步 (-SkipResources)" -ForegroundColor DarkGray
  }

  if (-not $DryRun) {
    Write-Host "`n[序列同步] 对齐 ManuscriptSequence 防后续网页投稿撞号..." -ForegroundColor Yellow
    @'
import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main() {
  const curRev = await p.manuscriptSequence.findUnique({ where: { prefix: 'ZX-2026-' } });
  if (!curRev || curRev.number < 201) {
    await p.manuscriptSequence.upsert({
      where: { prefix: 'ZX-2026-' },
      create: { prefix: 'ZX-2026-', number: 201 },
      update: { number: 201 },
    });
  }
  const curRes = await p.manuscriptSequence.findUnique({ where: { prefix: 'ZX-FILE-2026-' } });
  if (!curRes || curRes.number < 473) {
    await p.manuscriptSequence.upsert({
      where: { prefix: 'ZX-FILE-2026-' },
      create: { prefix: 'ZX-FILE-2026-', number: 473 },
      update: { number: 473 },
    });
  }
  const counts = {
    courses: await p.course.count(),
    courseCodes: await p.courseCode.count(),
    curriculumPlans: await p.curriculumPlan.count(),
    curriculumCourses: await p.curriculumCourse.count(),
    reviewsTotal: await p.review.count(),
    reviewsPublished: await p.review.count({ where: { status: 'PUBLISHED' } }),
    resourcesTotal: await p.courseResource.count(),
    resourcesPublished: await p.courseResource.count({ where: { status: 'PUBLISHED' } }),
    sequences: await p.manuscriptSequence.findMany(),
  };
  console.log(JSON.stringify(counts, null, 2));
  await p.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
'@ | npx tsx -
    if ($LASTEXITCODE -ne 0) { throw "最终核验失败" }
  }

  Write-Host "`n>>> 全部完成！" -ForegroundColor Green
} finally {
  Pop-Location
}
