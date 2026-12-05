import { NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { getModerationQueue, moderateManuscript, moderationInput } from '@/lib/moderation';
import { manuscriptResponse, readForm } from '@/lib/submission-api';

export async function GET() {
  const access = await requireApiUser('reviewer');
  if (access.response) return access.response;
  return NextResponse.json({ ok: true, items: await getModerationQueue() });
}

export async function POST(request: Request) {
  const access = await requireApiUser('reviewer');
  if (access.response) return access.response;
  return manuscriptResponse(async () => {
    const data = await readForm(request, moderationInput);
    return NextResponse.json({ ok: true, item: await moderateManuscript(access.user, data) });
  });
}
