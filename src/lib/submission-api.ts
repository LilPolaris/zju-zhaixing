import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export class ManuscriptError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export async function readForm<T extends z.ZodTypeAny>(request: Request, schema: T): Promise<z.output<T>> {
  const body: unknown = await request.json().catch(() => {
    throw new ManuscriptError(400, 'INVALID_JSON', '请求体必须为合法 JSON');
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ManuscriptError(400, 'INVALID_FIELDS', parsed.error.issues[0].message, { issues: parsed.error.issues });
  }
  return parsed.data;
}

export function isManuscriptWriteConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    ['P2002', 'P2034', 'P1008', 'P2028'].includes(error.code);
}

export async function manuscriptResponse(action: () => Promise<Response>) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof ManuscriptError) {
      return NextResponse.json({ ok: false, code: error.code, error: error.message, ...error.details }, { status: error.status });
    }
    if (isManuscriptWriteConflict(error)) {
      return NextResponse.json({ ok: false, code: 'RETRY', error: '提交冲突，请刷新后重试' }, { status: 409 });
    }
    throw error;
  }
}

export const courseSummary = { select: { code: true, name: true } } as const;
export const manuscriptSummary = { id: true, manuscriptCode: true, status: true, revisionCount: true } as const;
export const manuscriptCodeInput = z.string().trim().min(3).max(40);
export const revisionInput = z.number().int().nonnegative().max(2_147_483_646);
export const signatureInput = z.enum(['REAL_NAME', 'NICKNAME', 'ANONYMOUS']);
export const websiteAttestation = '网页投稿人确认网站发布授权';
export const handbookAttestation = '网页投稿人确认手册收录授权';

export function staleManuscript() {
  return new ManuscriptError(409, 'STALE_MANUSCRIPT', '稿件状态或修订次数已变更，请刷新后重试');
}

export function missingManuscript() {
  return new ManuscriptError(404, 'MANUSCRIPT_NOT_FOUND', '未找到可访问的稿件');
}
