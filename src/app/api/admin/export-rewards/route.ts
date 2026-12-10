import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  REVIEW_STATUS_LABELS,
  SIGNATURE_MODE_LABELS,
  type ReviewStatus,
  type SignatureMode,
} from '@/types/domain';

function formatShanghaiDateTime(date: Date | null): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(/\//g, '-');
}

/** 防止 Excel / WPS 打开 CSV 时把公式前缀当作可执行公式 */
function escapeCsvCell(raw: string | null | undefined): string {
  const value = (raw ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function buildRewardAlert(
  rewardEligible: boolean,
  internalStudentId: string | null,
  internalContact: string | null,
): string {
  if (!rewardEligible) return '匿名免发奖';
  const missing: string[] = [];
  if (!internalStudentId?.trim()) missing.push('缺学号');
  if (!internalContact?.trim()) missing.push('缺联系方式');
  return missing.length > 0 ? `${missing.join('/')}待补核` : '信息完整';
}

/**
 * GET /api/admin/export-rewards
 * 仅后台管理员可访问：只导出已发布且参与核奖的记录，并记录导出审计日志
 */
export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: '请先登录管理员账号' },
      { status: 401 },
    );
  }

  const [reviews, resources] = await Promise.all([
    prisma.review.findMany({
      where: { status: 'PUBLISHED', rewardEligible: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        manuscriptCode: true,
        status: true,
        term: true,
        signatureMode: true,
        displayAuthor: true,
        rewardEligible: true,
        internalName: true,
        internalStudentId: true,
        internalContact: true,
        createdAt: true,
        publishedAt: true,
        course: { select: { code: true, name: true } },
      },
    }),
    prisma.courseResource.findMany({
      where: { status: 'PUBLISHED', rewardEligible: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        manuscriptCode: true,
        title: true,
        status: true,
        term: true,
        signatureMode: true,
        displayAuthor: true,
        rewardEligible: true,
        internalName: true,
        internalStudentId: true,
        internalContact: true,
        createdAt: true,
        publishedAt: true,
        course: { select: { code: true, name: true } },
      },
    }),
  ]);

  const header = [
    '稿件编号',
    '类型',
    '状态',
    '课程号',
    '课程名称',
    '标题/学期',
    '署名方式',
    '公开署名',
    '是否可发奖',
    '内部姓名',
    '内部学号',
    '内部联系方式',
    '核奖提醒',
    '提交时间',
    '发布时间',
  ];

  const rows: Array<{ sortTime: number; cells: string[] }> = [];

  for (const r of reviews) {
    rows.push({
      sortTime: (r.publishedAt ?? r.createdAt).getTime(),
      cells: [
        r.manuscriptCode,
        '课程评价',
        REVIEW_STATUS_LABELS[r.status as ReviewStatus] ?? r.status,
        r.course.code,
        r.course.name,
        r.term,
        SIGNATURE_MODE_LABELS[r.signatureMode as SignatureMode] ?? r.signatureMode,
        r.displayAuthor ?? (r.signatureMode === 'ANONYMOUS' ? '匿名同学' : ''),
        r.rewardEligible ? '是' : '否',
        r.internalName ?? '',
        r.internalStudentId ?? '',
        r.internalContact ?? '',
        buildRewardAlert(r.rewardEligible, r.internalStudentId, r.internalContact),
        formatShanghaiDateTime(r.createdAt),
        formatShanghaiDateTime(r.publishedAt),
      ],
    });
  }

  for (const res of resources) {
    rows.push({
      sortTime: (res.publishedAt ?? res.createdAt).getTime(),
      cells: [
        res.manuscriptCode ?? res.id,
        '学习资料',
        REVIEW_STATUS_LABELS[res.status as ReviewStatus] ?? res.status,
        res.course.code,
        res.course.name,
        res.term ? `${res.title}（${res.term}）` : res.title,
        SIGNATURE_MODE_LABELS[res.signatureMode as SignatureMode] ?? res.signatureMode,
        res.displayAuthor ?? (res.signatureMode === 'ANONYMOUS' ? '匿名同学' : ''),
        res.rewardEligible ? '是' : '否',
        res.internalName ?? '',
        res.internalStudentId ?? '',
        res.internalContact ?? '',
        buildRewardAlert(res.rewardEligible, res.internalStudentId, res.internalContact),
        formatShanghaiDateTime(res.createdAt),
        formatShanghaiDateTime(res.publishedAt),
      ],
    });
  }

  rows.sort((a, b) => b.sortTime - a.sortTime);

  const csvBody = [
    header.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.cells.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  await prisma.auditLog.create({
    data: {
      actorUserId: null,
      action: 'REWARDS_EXPORTED',
      targetType: 'REWARD_EXPORT',
      targetId: admin.name,
      summary: JSON.stringify({
        actor: admin.name,
        scope: 'published_eligible',
        reviewCount: reviews.length,
        resourceCount: resources.length,
      }),
    },
  });

  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
  })
    .format(new Date())
    .replace(/-/g, '');
  const filename = `zhaixing-rewards-published-${today}.csv`;

  return new NextResponse(`\uFEFF${csvBody}`, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
