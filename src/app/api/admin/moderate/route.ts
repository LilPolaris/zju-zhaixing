import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/auth';
import { manuscriptTransaction } from '@/lib/manuscript';
import { isSafeHttpUrl } from '@/lib/security';

const moderateSchema = z
  .object({
    kind: z.enum(['REVIEW', 'RESOURCE']),
    id: z.string().min(1),
    revisionCount: z.number().int().min(0),
    action: z.enum(['PUBLISH', 'RETURN', 'REJECT', 'UPDATE', 'REVISE_AND_PUBLISH']),
    reason: z.string().trim().max(2000).optional(),
    // 审核员行内微调/原编号返修字段
    contentMarkdown: z.string().max(40000).optional(),
    title: z.string().trim().max(120).optional(),
    externalUrl: z.string().trim().max(600).optional(),
    accessCode: z.string().trim().max(40).optional(),
    accessNote: z.string().trim().max(300).optional(),
    // 复核时仅关闭管理员本次实际审阅过的举报 ID，防止并发新举报被误删
    ackReportIds: z.array(z.string().min(1)).max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.action === 'RETURN' || data.action === 'REJECT') && !data.reason?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reason'],
        message: '退回或拒绝时必须填写说明原因',
      });
    }
    if (data.externalUrl && data.externalUrl.trim() && !isSafeHttpUrl(data.externalUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['externalUrl'],
        message: '外链地址必须以 http:// 或 https:// 开头',
      });
    }
  });

/**
 * POST /api/admin/moderate
 * 后台审核统一写入接口：支持课程评价与资料外链的发布、退回修改、拒绝及沿原稿号修订
 */
export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ ok: false, error: '请先登录管理员账号' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: '请求体必须为合法 JSON' }, { status: 400 });
  }

  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || '审核参数不合法' },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    const result = await manuscriptTransaction(async (tx) => {
      const now = new Date();

      if (data.kind === 'REVIEW') {
        const existing = await tx.review.findUnique({ where: { id: data.id } });
        if (!existing) {
          throw new Error('NOT_FOUND');
        }
        if (existing.revisionCount !== data.revisionCount) {
          throw new Error('STALE');
        }

        const nextContent =
          data.contentMarkdown !== undefined ? data.contentMarkdown : existing.contentMarkdown;
        const nextUrl =
          data.externalUrl !== undefined ? data.externalUrl || null : existing.externalContentUrl;
        const nextNote =
          data.accessNote !== undefined ? data.accessNote || null : existing.externalAccessNote;

        const willPublish =
          data.action === 'PUBLISH' || data.action === 'REVISE_AND_PUBLISH';
        if (willPublish) {
          if (existing.submissionMode === 'INLINE_TEXT' && !nextContent?.trim()) {
            throw new Error('EMPTY_CONTENT');
          }
          if (
            existing.submissionMode === 'EXTERNAL_LINK' &&
            (!nextUrl || !isSafeHttpUrl(nextUrl))
          ) {
            throw new Error('INVALID_URL');
          }
        }

        const nextStatus =
          data.action === 'PUBLISH' || data.action === 'REVISE_AND_PUBLISH'
            ? 'PUBLISHED'
            : data.action === 'RETURN'
              ? 'NEEDS_REVISION'
              : data.action === 'REJECT'
                ? 'REJECTED'
                : existing.status === 'NEEDS_REVISION'
                  ? 'PENDING'
                  : existing.status;

        const ackIds = data.ackReportIds ?? [];
        if (willPublish && ackIds.length > 0) {
          await tx.contentReport.deleteMany({
            where: { targetType: 'REVIEW', targetId: existing.id, id: { in: ackIds } },
          });
        }
        const remainingReports = willPublish
          ? await tx.contentReport.count({
              where: { targetType: 'REVIEW', targetId: existing.id },
            })
          : existing.reportCount;

        const nextRevision = existing.revisionCount + 1;
        const casResult = await tx.review.updateMany({
          where: { id: existing.id, revisionCount: data.revisionCount },
          data: {
            contentMarkdown: nextContent,
            externalContentUrl: nextUrl,
            externalAccessNote: nextNote,
            status: nextStatus,
            reviewComment:
              data.action === 'RETURN' || data.action === 'REJECT'
                ? data.reason || null
                : null,
            reviewedAt: now,
            publishedAt: willPublish ? existing.publishedAt ?? now : existing.publishedAt,
            revisionCount: nextRevision,
            ...(willPublish ? { reportCount: remainingReports } : {}),
          },
        });
        if (casResult.count === 0) {
          throw new Error('STALE');
        }

        const updated = {
          id: existing.id,
          manuscriptCode: existing.manuscriptCode,
          status: nextStatus,
          revisionCount: nextRevision,
        };

        await tx.auditLog.create({
          data: {
            actorUserId: null,
            action: willPublish ? 'REVIEW_APPROVED' : `REVIEW_${data.action}`,
            targetType: 'REVIEW',
            targetId: updated.id,
            summary: JSON.stringify({
              actor: admin.name,
              manuscriptCode: updated.manuscriptCode,
              action: data.action,
              status: updated.status,
              revisionCount: updated.revisionCount,
              reason: data.reason,
            }),
          },
        });

        return updated;
      }

      // RESOURCE 分支
      const existing = await tx.courseResource.findUnique({ where: { id: data.id } });
      if (!existing) {
        throw new Error('NOT_FOUND');
      }
      if (existing.revisionCount !== data.revisionCount) {
        throw new Error('STALE');
      }

      const nextTitle = data.title !== undefined ? data.title || existing.title : existing.title;
      const nextUrl =
        data.externalUrl !== undefined ? data.externalUrl || null : existing.externalUrl;
      const nextCode =
        data.accessCode !== undefined ? data.accessCode || null : existing.accessCode;
      const nextNote =
        data.accessNote !== undefined ? data.accessNote || null : existing.accessNote;

      const willPublish =
        data.action === 'PUBLISH' || data.action === 'REVISE_AND_PUBLISH';
      if (willPublish && (!nextUrl || !isSafeHttpUrl(nextUrl))) {
        throw new Error('INVALID_URL');
      }

      const nextStatus =
        data.action === 'PUBLISH' || data.action === 'REVISE_AND_PUBLISH'
          ? 'PUBLISHED'
          : data.action === 'RETURN'
            ? 'NEEDS_REVISION'
            : data.action === 'REJECT'
              ? 'REJECTED'
              : existing.status === 'NEEDS_REVISION'
                ? 'PENDING'
                : existing.status;

      const ackIds = data.ackReportIds ?? [];
      if (willPublish && ackIds.length > 0) {
        await tx.contentReport.deleteMany({
          where: { targetType: 'RESOURCE', targetId: existing.id, id: { in: ackIds } },
        });
      }
      const remainingReports = willPublish
        ? await tx.contentReport.count({
            where: { targetType: 'RESOURCE', targetId: existing.id },
          })
        : existing.reportCount;

      const nextRevision = existing.revisionCount + 1;
      const casResult = await tx.courseResource.updateMany({
        where: { id: existing.id, revisionCount: data.revisionCount },
        data: {
          title: nextTitle,
          externalUrl: nextUrl,
          accessCode: nextCode,
          accessNote: nextNote,
          status: nextStatus,
          reviewComment:
            data.action === 'RETURN' || data.action === 'REJECT'
              ? data.reason || null
              : null,
          publishedAt: willPublish ? existing.publishedAt ?? now : existing.publishedAt,
          revisionCount: nextRevision,
          ...(willPublish ? { reportCount: remainingReports } : {}),
        },
      });
      if (casResult.count === 0) {
        throw new Error('STALE');
      }

      const updated = {
        id: existing.id,
        manuscriptCode: existing.manuscriptCode,
        status: nextStatus,
        revisionCount: nextRevision,
      };

      await tx.auditLog.create({
        data: {
          actorUserId: null,
          action: willPublish ? 'RESOURCE_APPROVED' : `RESOURCE_${data.action}`,
          targetType: 'RESOURCE',
          targetId: updated.id,
          summary: JSON.stringify({
            actor: admin.name,
            manuscriptCode: updated.manuscriptCode,
            action: data.action,
            status: updated.status,
            revisionCount: updated.revisionCount,
            reason: data.reason,
          }),
        },
      });

      return updated;
    });

    return NextResponse.json({
      ok: true,
      ...result,
      message: `稿件 ${result.manuscriptCode || result.id} 已更新为 ${result.status}`,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'NOT_FOUND') {
      return NextResponse.json({ ok: false, error: '未找到目标稿件' }, { status: 404 });
    }
    if (code === 'STALE') {
      return NextResponse.json(
        { ok: false, error: '该稿件已被其他人更新，请刷新页面后重试' },
        { status: 409 },
      );
    }
    if (code === 'EMPTY_CONTENT') {
      return NextResponse.json({ ok: false, error: '正文型评价内容不能为空' }, { status: 400 });
    }
    if (code === 'INVALID_URL') {
      return NextResponse.json(
        { ok: false, error: '外链地址为空或不合法（必须以 http:// 或 https:// 开头）' },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: false, error: '审核操作失败，请稍后重试' }, { status: 500 });
  }
}
